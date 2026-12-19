import http from "node:http";
import { createHash } from "node:crypto";
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { networkInterfaces } from "node:os";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import {
  addChat,
  addPlayer,
  createLobby,
  endTurn,
  GameError,
  movePlayer,
  performAction,
  reconnectPlayer,
  resetToLobby,
  resolvePending,
  selectHero,
  setConnected,
  startGame,
  toPublicRoom,
} from "./engine.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(here, "..", "..");
const WS_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
const ROOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
};

function roomCode() {
  let code = "";
  for (let index = 0; index < 4; index += 1) {
    code += ROOM_ALPHABET[Math.floor(Math.random() * ROOM_ALPHABET.length)];
  }
  return code;
}

function networkUrls(port) {
  const addresses = [];
  for (const entries of Object.values(networkInterfaces())) {
    for (const entry of entries || []) {
      if (entry.family === "IPv4" && !entry.internal && !entry.address.startsWith("169.254.")) {
        addresses.push(entry.address);
      }
    }
  }
  return [...new Set(addresses)].map((address) => `http://${address}:${port}/`);
}

export function createGameServer(options = {}) {
  const port = Number(options.port ?? 4178);
  const host = options.host ?? "0.0.0.0";
  const persist = options.persist !== false;
  const runtimeDir = resolve(options.runtimeDir || resolve(projectRoot, ".runtime"));
  const dataFile = join(runtimeDir, "rooms.json");
  const rooms = new Map();
  const clients = new Set();
  let saveTimer = null;

  if (persist && existsSync(dataFile)) {
    try {
      const saved = JSON.parse(readFileSync(dataFile, "utf8"));
      for (const room of saved.rooms || []) {
        if (!room?.code || !Array.isArray(room.players)) continue;
        for (const player of room.players) player.connected = false;
        rooms.set(room.code, room);
      }
    } catch (error) {
      console.warn("无法读取上次房间存档，将使用空房间列表：", error.message);
    }
  }

  function saveNow() {
    if (!persist) return;
    try {
      mkdirSync(runtimeDir, { recursive: true });
      const payload = {
        savedAt: Date.now(),
        rooms: [...rooms.values()].filter((room) => Date.now() - room.updatedAt < 12 * 60 * 60 * 1000),
      };
      writeFileSync(dataFile, JSON.stringify(payload), "utf8");
    } catch (error) {
      console.warn("房间存档写入失败：", error.message);
    }
  }

  function saveSoon() {
    if (!persist) return;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 120);
  }

  function sendJson(socket, payload) {
    sendFrame(socket, 0x1, Buffer.from(JSON.stringify(payload), "utf8"));
  }

  function sendError(socket, message) {
    sendJson(socket, { type: "error", message });
  }

  function broadcast(room) {
    for (const client of clients) {
      if (client.roomCode !== room.code || !client.playerId || client.socket.destroyed) continue;
      sendJson(client.socket, {
        type: "state",
        room: toPublicRoom(room, client.playerId),
      });
    }
  }

  function commit(room) {
    rooms.set(room.code, room);
    broadcast(room);
    saveSoon();
  }

  function mutate(room, handler) {
    const draft = structuredClone(room);
    handler(draft);
    commit(draft);
    return draft;
  }

  function attach(client, room, player) {
    client.roomCode = room.code;
    client.playerId = player.id;
    sendJson(client.socket, {
      type: "session",
      roomCode: room.code,
      playerId: player.id,
      token: player.token,
    });
  }

  function handleMessage(client, message) {
    if (!message || typeof message !== "object") return;
    const socket = client.socket;
    try {
      if (message.type === "ping") {
        sendJson(socket, { type: "pong", at: Date.now() });
        return;
      }
      if (message.type === "create") {
        if (client.roomCode) throw new GameError("你已经在一个房间里。");
        let code;
        do code = roomCode();
        while (rooms.has(code));
        const room = createLobby(code, message.name, Date.now() ^ Math.floor(Math.random() * 0xffffffff));
        rooms.set(code, room);
        attach(client, room, room.players[0]);
        broadcast(room);
        saveSoon();
        return;
      }
      if (message.type === "join") {
        if (client.roomCode) throw new GameError("你已经在一个房间里。");
        const code = String(message.code || "").trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) throw new GameError("没有找到这个房间码，请检查后重试。");
        let player;
        if (message.playerId && message.token) {
          player = reconnectPlayer(room, String(message.playerId), String(message.token));
          attach(client, room, player);
          broadcast(room);
          saveSoon();
        } else {
          const draft = structuredClone(room);
          player = addPlayer(draft, message.name);
          attach(client, draft, player);
          commit(draft);
        }
        return;
      }

      if (!client.roomCode || !client.playerId) throw new GameError("请先创建或加入房间。");
      const room = rooms.get(client.roomCode);
      if (!room) throw new GameError("房间已失效。");
      const playerId = client.playerId;
      let changed = false;

      if (message.type === "selectHero") {
        mutate(room, (draft) => selectHero(draft, playerId, String(message.heroId || "")));
        changed = true;
      } else if (message.type === "start") {
        mutate(room, (draft) => startGame(draft, playerId));
        changed = true;
      } else if (message.type === "move") {
        mutate(room, (draft) => movePlayer(draft, playerId, String(message.direction || "")));
        changed = true;
      } else if (message.type === "resolve") {
        mutate(room, (draft) => resolvePending(draft, playerId, String(message.choiceId || "")));
        changed = true;
      } else if (message.type === "action") {
        mutate(room, (draft) =>
          performAction(draft, playerId, {
            action: String(message.action || ""),
            itemIndex: message.itemIndex,
            targetId: message.targetId,
          }),
        );
        changed = true;
      } else if (message.type === "endTurn") {
        mutate(room, (draft) => endTurn(draft, playerId));
        changed = true;
      } else if (message.type === "reset") {
        mutate(room, (draft) => resetToLobby(draft, playerId));
        changed = true;
      } else if (message.type === "chat") {
        mutate(room, (draft) => addChat(draft, playerId, message.text));
        changed = true;
      } else {
        throw new GameError("无法识别的请求。");
      }
      if (changed) saveSoon();
    } catch (error) {
      if (error instanceof GameError) sendError(socket, error.message);
      else {
        console.error("[server] 请求处理失败：", error);
        sendError(socket, "服务器处理请求时出了点问题，请重试。");
      }
    }
  }

  function handleUpgrade(request, socket) {
    let pathname = "/";
    try {
      pathname = new URL(request.url, "http://localhost").pathname;
    } catch {
      socket.destroy();
      return;
    }
    if (pathname !== "/ws" || request.headers.upgrade?.toLowerCase() !== "websocket") {
      socket.write("HTTP/1.1 426 Upgrade Required\r\nConnection: close\r\n\r\n");
      socket.destroy();
      return;
    }
    const key = request.headers["sec-websocket-key"];
    if (!key) {
      socket.destroy();
      return;
    }
    const accept = createHash("sha1").update(key + WS_GUID).digest("base64");
    socket.write(
      "HTTP/1.1 101 Switching Protocols\r\n" +
        "Upgrade: websocket\r\n" +
        "Connection: Upgrade\r\n" +
        `Sec-WebSocket-Accept: ${accept}\r\n\r\n`,
    );
    socket.setNoDelay(true);

    const client = {
      socket,
      roomCode: null,
      playerId: null,
      buffer: Buffer.alloc(0),
      fragments: [],
      closed: false,
    };
    clients.add(client);

    socket.on("data", (chunk) => {
      client.buffer = Buffer.concat([client.buffer, chunk]);
      if (client.buffer.length > 1024 * 1024) {
        socket.destroy();
        return;
      }
      try {
        parseFrames(client, handleMessage);
      } catch (error) {
        console.warn("[ws] 帧解析失败：", error.message);
        socket.destroy();
      }
    });
    socket.on("error", () => {});
    socket.on("close", () => cleanupClient(client));
  }

  function cleanupClient(client) {
    if (client.closed) return;
    client.closed = true;
    clients.delete(client);
    if (!client.roomCode || !client.playerId) return;
    const stillHere = [...clients].some(
      (other) => other.roomCode === client.roomCode && other.playerId === client.playerId,
    );
    if (stillHere) return;
    const room = rooms.get(client.roomCode);
    if (!room) return;
    try {
      const draft = structuredClone(room);
      if (setConnected(draft, client.playerId, false)) commit(draft);
    } catch {
      // A room may have been removed during shutdown.
    }
  }

  const server = http.createServer((request, response) => {
    if (request.method !== "GET" && request.method !== "HEAD") {
      response.writeHead(405, { Allow: "GET, HEAD" });
      response.end("Method not allowed");
      return;
    }
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    } catch {
      response.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Bad request");
      return;
    }
    if (pathname === "/api/health") {
      const body = JSON.stringify({
        ok: true,
        name: "shanwu-jinghun",
        rooms: rooms.size,
        now: Date.now(),
      });
      response.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      });
      response.end(request.method === "HEAD" ? undefined : body);
      return;
    }
    const file = safeStaticPath(pathname);
    if (!file) {
      response.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Forbidden");
      return;
    }
    let actual = file;
    try {
      if (statSync(actual).isDirectory()) actual = join(actual, "index.html");
      if (!statSync(actual).isFile()) throw new Error("not file");
    } catch {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }
    const type = MIME[extname(actual).toLowerCase()] || "application/octet-stream";
    response.writeHead(200, {
      "Content-Type": type,
      "Content-Length": statSync(actual).size,
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    });
    if (request.method === "HEAD") {
      response.end();
      return;
    }
    createReadStream(actual).pipe(response);
  });

  server.on("upgrade", handleUpgrade);

  return {
    server,
    rooms,
    listen() {
      return new Promise((resolveListen, rejectListen) => {
        server.once("error", rejectListen);
        server.listen(port, host, () => {
          server.off("error", rejectListen);
          resolveListen({ port, host, urls: networkUrls(port) });
        });
      });
    },
    async close() {
      if (saveTimer) clearTimeout(saveTimer);
      saveNow();
      for (const client of clients) {
        try {
          sendFrame(client.socket, 0x8, Buffer.alloc(0));
          client.socket.end();
        } catch {
          client.socket.destroy();
        }
      }
      await new Promise((resolveClose) => server.close(() => resolveClose()));
    },
  };
}

function safeStaticPath(pathname) {
  const relative = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  if (!relative || relative.split("/").some((part) => !part || part.startsWith(".") || part.includes("\\"))) {
    return null;
  }
  const candidate = resolve(here, normalize(relative));
  if (candidate !== here && !candidate.startsWith(here + sep)) return null;
  if (!Object.hasOwn(MIME, extname(candidate).toLowerCase())) return null;
  return candidate;
}

function sendFrame(socket, opcode, payload) {
  if (socket.destroyed || !socket.writable) return;
  const length = payload.length;
  let header;
  if (length < 126) {
    header = Buffer.alloc(2);
    header[1] = length;
  } else if (length < 65536) {
    header = Buffer.alloc(4);
    header[1] = 126;
    header.writeUInt16BE(length, 2);
  } else {
    header = Buffer.alloc(10);
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(length), 2);
  }
  header[0] = 0x80 | opcode;
  socket.write(Buffer.concat([header, payload]));
}

function parseFrames(client, onMessage) {
  while (client.buffer.length >= 2) {
    const first = client.buffer[0];
    const second = client.buffer[1];
    const fin = Boolean(first & 0x80);
    const opcode = first & 0x0f;
    const masked = Boolean(second & 0x80);
    let length = second & 0x7f;
    let offset = 2;
    if (length === 126) {
      if (client.buffer.length < 4) return;
      length = client.buffer.readUInt16BE(2);
      offset = 4;
    } else if (length === 127) {
      if (client.buffer.length < 10) return;
      const big = client.buffer.readBigUInt64BE(2);
      if (big > 1048576n) throw new Error("frame too large");
      length = Number(big);
      offset = 10;
    }
    const maskOffset = offset;
    if (masked) offset += 4;
    if (client.buffer.length < offset + length) return;
    const payload = Buffer.from(client.buffer.subarray(offset, offset + length));
    if (masked) {
      for (let index = 0; index < payload.length; index += 1) {
        payload[index] ^= client.buffer[maskOffset + (index % 4)];
      }
    }
    client.buffer = client.buffer.subarray(offset + length);

    if (opcode === 0x8) {
      sendFrame(client.socket, 0x8, Buffer.alloc(0));
      client.socket.end();
      return;
    }
    if (opcode === 0x9) {
      sendFrame(client.socket, 0xa, payload);
      continue;
    }
    if (opcode === 0xa) continue;
    if (opcode === 0x0) client.fragments.push(payload);
    else if (opcode === 0x1) {
      client.fragments = [payload];
      client.fragmentOpcode = 1;
    } else continue;

    if (!fin) continue;
    const complete = Buffer.concat(client.fragments);
    const wasText = client.fragmentOpcode === 1 || opcode === 0x1;
    client.fragments = [];
    client.fragmentOpcode = 0;
    if (!wasText) continue;
    let message;
    try {
      message = JSON.parse(complete.toString("utf8"));
    } catch {
      sendError(client.socket, "消息格式无效。");
      continue;
    }
    onMessage(client, message);
  }
}

function parseArg(name, fallback) {
  const prefix = `--${name}=`;
  const found = process.argv.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length) : fallback;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(parseArg("port", process.env.PORT || 4178));
  const host = parseArg("host", process.env.HOST || "0.0.0.0");
  const runtimeDir = parseArg("data", process.env.SHANWU_DATA_DIR || resolve(projectRoot, ".runtime"));
  const game = createGameServer({ port, host, runtimeDir });
  const info = await game.listen();
  console.log("");
  console.log("  山屋惊魂 · 雾宅回声 已启动");
  console.log(`  本机打开：http://127.0.0.1:${info.port}/`);
  if (host === "0.0.0.0" || host === "::") {
    if (info.urls.length) {
      console.log("  同一 Wi-Fi 下的朋友打开：");
      for (const url of info.urls) console.log(`    ${url}`);
      console.log("  首次启动如弹窗询问，请允许 Node.js 通过“专用网络”。");
    } else {
      console.log("  未检测到可用的局域网 IPv4 地址，请确认电脑已连接 Wi-Fi 或网线。");
    }
  }
  console.log("  按 Ctrl+C 停止服务器。");
  console.log("");
  let stopping = false;
  const stop = async () => {
    if (stopping) return;
    stopping = true;
    await game.close();
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}
