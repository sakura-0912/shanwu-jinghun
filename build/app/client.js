import { DIRS, DIR_ORDER, HEROES, TRAITS } from "./content.mjs";

const SESSION_KEY = "shanwu-foghouse-session-v1";
const ICONS = {
  door: '<path d="M5 21h14M7 21V4h10v17M14 12h.01"/><path d="M9 7h6v5H9z"/>',
  arrow: '<path d="M5 12h14M14 7l5 5-5 5"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v17H6.5A2.5 2.5 0 0 0 4 22V5.5Zm16 0A2.5 2.5 0 0 0 17.5 3H13v17h4.5A2.5 2.5 0 0 1 20 22V5.5Z"/>',
  copy: '<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/>',
  sound: '<path d="M4 10v4h4l5 4V6L8 10H4Z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 10v4h4l5 4V6L8 10H4Z"/><path d="m17 10 4 4m0-4-4 4"/>',
  scroll: '<path d="M7 4h11a2 2 0 0 1 2 2v12a2 2 0 0 0 2 2H8a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2Z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  chat: '<path d="M4 5h16v12H9l-5 4V5Z"/><path d="M8 9h8M8 13h5"/>',
  event: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m18.5 15 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"/>',
  item: '<path d="m4 8 8-4 8 4-8 4-8-4Z"/><path d="m4 8 8 4 8-4v8l-8 4-8-4V8Z"/><path d="M12 12v8"/>',
  omen: '<path d="M2.5 12s3.5-5 9.5-5 9.5 5 9.5 5-3.5 5-9.5 5-9.5-5-9.5-5Z"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v2M4.5 4.5 6 6"/>',
  ritual: '<path d="M6 17h12l-1-8H7l-1 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3M5 21h14M12 17v4"/><path d="M12 3v2"/>',
  start: '<path d="M5 21h14M7 21V4h10v17"/><path d="M9 7h6v6H9zM14 13h1"/>',
  sword: '<path d="m14 5 5-2-2 5-9 9-2 2-3-3 2-2 9-9Z"/><path d="m5 13 6 6M3 21l4-4"/>',
  wing: '<path d="M3 17c4 1 7-1 9-4 2-3 5-5 9-6-2 5-5 9-11 11"/><path d="M5 20c3-2 6-3 10-3"/><path d="M8 13c-2 0-4-1-5-3"/>',
  eye: '<path d="M2.5 12s3.5-5 9.5-5 9.5 5 9.5 5-3.5 5-9.5 5-9.5-5-9.5-5Z"/><circle cx="12" cy="12" r="2.5"/>',
  spark: '<path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/><circle cx="12" cy="12" r="3"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>',
  foot: '<path d="M8 13c-1-3 1-8 4-8 2 0 3 2 3 5 0 2-1 3-3 4-2 1-3 1-4-1Z"/><path d="M7 15c2-1 6 0 7 2 1 2 0 4-2 4-2 1-5 0-6-2"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M8 10.5h5M10.5 8v5"/>',
  rest: '<path d="M4 18c3-1 5-3 6-6 2 2 4 3 7 3v3H4Z"/><path d="M14 5c1.5 2 2 3.5 1.5 5.5M17 3c2 2.5 2.8 5 2 8"/>',
  target: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  reset: '<path d="M4 11a8 8 0 1 1 2 6M4 5v6h6"/>',
  crown: '<path d="m3 7 4 4 5-7 5 7 4-4-2 11H5L3 7Z"/><path d="M6 21h12"/>',
  skull: '<path d="M6 13a6 6 0 1 1 12 0c0 2-1 3-2 4v3H8v-3c-1-1-2-2-2-4Z"/><circle cx="9.5" cy="12.5" r="1"/><circle cx="14.5" cy="12.5" r="1"/><path d="M10 18v2M14 18v2"/>',
  drink: '<path d="M5 5h14l-2 15H7L5 5Z"/><path d="M7 9h10"/>',
  cube: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 7 9 5 9-5v10l-9 5-9-5V7Z"/><path d="M12 12v10"/>',
};

const SYMBOLS = {
  start: { label: "门厅", icon: "start" },
  event: { label: "事件", icon: "event" },
  item: { label: "物品", icon: "item" },
  omen: { label: "预兆", icon: "omen" },
  ritual: { label: "仪式", icon: "ritual" },
};

const ITEM_ICONS = {
  crowbar: "sword",
  lantern: "ritual",
  book: "book",
  watch: "target",
  charm: "spark",
  candle: "ritual",
  coin: "target",
  compass: "target",
  vial: "drink",
  bandage: "rest",
  cup: "drink",
  flask: "drink",
};

const state = {
  ws: null,
  connecting: null,
  connected: false,
  session: null,
  room: null,
  rejoining: false,
  resuming: false,
  reconnectTimer: null,
  reconnectAttempts: 0,
  pendingName: "",
  modalKey: null,
  lastResultSeq: 0,
  dockTab: "log",
  audio: {
    enabled: false,
    ctx: null,
    master: null,
    droneStarted: false,
  },
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function icon(name, extraClass = "") {
  const body = ICONS[name] || ICONS.spark;
  return `<svg class="${extraClass}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

function hydrateIcons(root = document) {
  for (const node of $$("[data-icon]", root)) {
    if (!node.querySelector("svg")) node.innerHTML = icon(node.dataset.icon);
  }
}

function loadSession() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    if (parsed?.roomCode && parsed?.playerId && parsed?.token) return parsed;
  } catch {
    // Private browsing or damaged storage simply falls back to a fresh join.
  }
  return null;
}

function saveSession(session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // The current tab still keeps the in-memory session.
  }
}

function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage restrictions.
  }
}

function toast(message, tone = "info") {
  const root = $("#toastRoot");
  const node = document.createElement("div");
  node.className = `toast${tone === "error" ? " is-error" : ""}`;
  node.textContent = message;
  root.append(node);
  setTimeout(() => {
    node.style.opacity = "0";
    node.style.transform = "translateY(5px)";
    node.style.transition = "180ms ease";
    setTimeout(() => node.remove(), 200);
  }, 3200);
}

function showScreen(name) {
  for (const screen of ["landing", "lobby", "game"]) {
    $(`#${screen}`).classList.toggle("hidden", screen !== name);
  }
  state.screen = name;
}

function currentPlayer() {
  return state.room?.players.find((player) => player.id === state.session?.playerId) || null;
}

function activePlayer() {
  return state.room?.players?.[state.room.activeIndex] || null;
}

function playerById(id) {
  return state.room?.players.find((player) => player.id === id) || null;
}

function inviteUrl() {
  if (!state.room) return location.origin + "/";
  return `${location.origin}/?room=${encodeURIComponent(state.room.code)}`;
}

function formatTime(timestamp) {
  try {
    return new Date(timestamp).toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return "";
  }
}

function traitBonus(player, trait) {
  return (player?.hero?.items || []).reduce((total, item) => total + (item.bonus?.[trait] || 0), 0);
}

function pips(count, total, tone) {
  return `<span class="progress-pips ${tone === "red" ? "is-red" : "is-green"}">${Array.from(
    { length: total },
    (_, index) => `<i class="${index < count ? "is-on" : ""}"></i>`,
  ).join("")}</span>`;
}

function dieHtml(faces) {
  return faces
    .map((face, index) => `<span class="die" style="--tilt:${(index % 3) - 1}deg">${face}</span>`)
    .join("");
}

function updateConnPills() {
  const offline = !state.connected;
  for (const id of ["#lobbyConn", "#gameConn"]) {
    const pill = $(id);
    if (!pill) continue;
    pill.classList.toggle("is-offline", offline);
    pill.innerHTML = `<i></i> ${offline ? "已断线" : "在线"}`;
  }
}

function render() {
  updateConnPills();
  if (!state.room) {
    showScreen("landing");
    updateReconnectCard();
    return;
  }
  if (state.room.phase === "lobby") {
    showScreen("lobby");
    renderLobby();
    return;
  }
  showScreen("game");
  renderGame();
}

function updateReconnectCard() {
  const card = $("#reconnectCard");
  if (!card) return;
  if (!state.session || state.room) {
    card.classList.add("hidden");
    return;
  }
  card.classList.remove("hidden");
  $("#reconnectTitle").textContent = `${state.session.name || "访客"} · 房间 ${state.session.roomCode}`;
  $("#reconnectBtn").textContent = state.rejoining ? "正在连接…" : "回到座位";
}

function renderLobby() {
  const room = state.room;
  const me = state.session?.playerId;
  const isHost = room.hostId === me;
  const selected = new Map(room.players.filter((player) => player.heroId).map((player) => [player.heroId, player]));
  $("#lobbyCode").textContent = room.code;
  const canStart =
    isHost &&
    room.players.length >= 2 &&
    room.players.every((player) => player.heroId) &&
    new Set(room.players.map((player) => player.heroId)).size === room.players.length;

  const seats = room.players
    .map((player) => {
      const hero = HEROES.find((item) => item.id === player.heroId);
      const self = player.id === me;
      return `
        <div class="seat ${self ? "is-self" : ""}" style="${hero ? `--seat:${hero.color}` : ""}">
          <span class="seat__avatar" style="color:${hero?.color || "#8c96a1"}">${hero ? esc(hero.sigil) : "?"}</span>
          <span class="seat__main">
            <b>${esc(player.name)}${self ? " · 你" : ""}</b>
            <small>${hero ? `${esc(hero.name)} · ${esc(hero.title)}` : "正在翻看角色名册…"}</small>
          </span>
          <span class="seat__tags">
            ${player.id === room.hostId ? '<span class="mini-tag mini-tag--host">房主</span>' : ""}
            ${!player.connected ? '<span class="mini-tag">离线</span>' : ""}
          </span>
        </div>`;
    })
    .join("");

  const heroCards = HEROES.map((hero) => {
    const taken = selected.get(hero.id);
    const mine = taken?.id === me;
    const takenByOther = Boolean(taken && !mine);
    return `
      <button
        class="hero-pick ${mine ? "is-selected" : ""} ${takenByOther ? "is-taken" : ""}"
        style="--hero:${hero.color}"
        type="button"
        data-action="pick-hero"
        data-hero="${hero.id}"
        ${takenByOther ? "disabled" : ""}
      >
        <span class="hero-pick__top">
          <span class="hero-pick__sigil">${esc(hero.sigil)}</span>
          <span class="hero-pick__state">${mine ? "已选择" : takenByOther ? `${esc(taken.name)} 已选` : "可选择"}</span>
        </span>
        <h3>${esc(hero.name)}</h3>
        <span class="hero-pick__title">${esc(hero.title)}</span>
        <p class="hero-pick__bio">${esc(hero.bio)}</p>
        <span class="hero-stats">
          ${Object.entries(TRAITS)
            .map(
              ([key, trait]) =>
                `<span class="hero-stat"><small>${esc(trait.label)}</small><b>${hero.traits[key]}</b></span>`,
            )
            .join("")}
        </span>
      </button>`;
  }).join("");

  const missing = room.players.filter((player) => !player.heroId).length;
  let launchText = "等待房主开始";
  if (isHost) {
    if (room.players.length < 2) launchText = "至少再等一位朋友加入";
    else if (missing > 0) launchText = `还有 ${missing} 人未选择角色`;
    else launchText = "全员就位，可以推门";
  }

  $("#lobbyContent").innerHTML = `
    <div class="lobby-hero">
      <div>
        <span class="eyebrow"><i></i> 访客大厅 · 房间 ${esc(room.code)}</span>
        <h1 id="lobbyTitle">${room.players.length === 1 ? "先挑一个顺眼的位置，再叫朋友来。" : "名册快写满了，宅邸在等最后几个人。"}</h1>
        <p>最多 6 人。每名角色只能由一人选择；所有人都选定后，由房主推开宅邸正门。</p>
      </div>
      <div class="invite-box">
        <div>
          <small>同一 Wi-Fi 下的朋友打开这个地址</small>
          <b>${esc(inviteUrl())}</b>
        </div>
        <button class="btn btn--ghost btn--small" type="button" data-action="copy-invite">${icon("copy")} 复制</button>
      </div>
    </div>
    <div class="lobby-grid">
      <section class="panel">
        <div class="panel__head">
          <h2>已入座 · ${room.players.length}/6</h2>
          <small>${room.players.filter((player) => player.connected).length} 人在线</small>
        </div>
        <div class="seat-list">${seats}</div>
      </section>
      <div>
        <section class="panel">
          <div class="panel__head">
            <h2>选择你的夜行者</h2>
            <small>${me === room.hostId ? "房主先选，其他人可随后更改" : "点击一张角色牌即可选择"}</small>
          </div>
          <div class="hero-grid">${heroCards}</div>
        </section>
        <div class="lobby-launch">
          <div class="lobby-launch__text">
            <b>${esc(launchText)}</b>
            <small>本局采用原创内容；闹鬼后背叛者身份会向所有人公开。</small>
          </div>
          ${
            isHost
              ? `<button class="btn btn--primary" type="button" data-action="start" ${canStart ? "" : "disabled"}>
                   ${icon("door")} 推开宅邸大门
                 </button>`
              : `<span class="waiting-box"><b>等待 ${esc(playerById(room.hostId)?.name || "房主")} 开局</b>你可以先熟悉右侧四位属性。</span>`
          }
        </div>
      </div>
    </div>`;
}

function renderScenario() {
  const room = state.room;
  const me = state.session?.playerId;
  if (!room.haunt || !room.scenario) {
    const count = room.drawnOmens?.length || 0;
    return `
      <section class="side-card night-card">
        <div class="side-card__body">
          <span class="night-card__kicker">${icon("eye")} 长夜未醒</span>
          <h2>先探索，再决定</h2>
          <p>进入带“预兆”符号的新房间会翻开一张预兆。结束回合时投 6 枚宅邸骰，总点小于预兆数，闹鬼便开始。</p>
          <div class="omen-meter">
            <span class="omen-meter__num">${count}</span>
            <span class="omen-meter__text">
              <b>已翻开的预兆</b>
              <span>守夜骰每枚为 0 / 1 / 2，触发条件：总点 &lt; ${Math.max(1, count)}</span>
            </span>
          </div>
        </div>
      </section>`;
  }

  const scenario = room.scenario;
  const traitor = playerById(room.traitorId);
  const isTraitor = me === room.traitorId;
  const roleClass = isTraitor ? "is-traitor" : "is-hero";
  const progress =
    scenario.id === "crimson"
      ? `
        <div class="progress-row"><span>英雄 · 晨星 ${room.heroProgress}/3</span>${pips(room.heroProgress, 3, "green")}</div>
        <div class="progress-row"><span>背叛者 · 咒印 ${room.traitorProgress}/3</span>${pips(room.traitorProgress, 3, "red")}</div>`
      : `
        <div class="progress-row"><span>英雄 · 镇魂钉 ${room.heroProgress}/3</span>${pips(room.heroProgress, 3, "green")}</div>
        <div class="progress-row"><span>闹鬼回合计时 ${room.hauntRounds}/6</span>${pips(room.hauntRounds, 6, "red")}</div>`;

  return `
    <section class="side-card haunt-card">
      <div class="side-card__body">
        <span class="night-card__kicker">${icon("omen")} 闹鬼阶段 · 剧本</span>
        <div class="haunt-card__name">${esc(scenario.name)}</div>
        <p style="margin:0;color:var(--muted);font-size:10px;line-height:1.6">${esc(scenario.subtitle)}</p>
        <div class="role-banner ${roleClass}">
          ${isTraitor ? icon("skull") : icon("crown")}
          <span>你是${isTraitor ? "背叛者" : "英雄"} · 背叛者为 ${esc(traitor?.name || "未知")}</span>
        </div>
        ${progress}
        <div class="goal-block">
          <small>英雄目标</small>
          <p>${esc(scenario.heroGoal)}</p>
        </div>
        <div class="goal-block is-traitor">
          <small>背叛者目标</small>
          <p>${esc(scenario.traitorGoal)}</p>
        </div>
      </div>
    </section>`;
}

function renderParty() {
  const room = state.room;
  const me = state.session?.playerId;
  const rows = room.players
    .map((player) => {
      const hero = player.hero;
      if (!hero) return "";
      const traitText = Object.entries(TRAITS)
        .map(([key, trait]) => `${trait.short}${hero.traits[key]}`)
        .join(" ");
      return `
        <div class="party-row ${player.id === room.activePlayerId ? "is-active" : ""} ${player.id === me ? "is-self" : ""} ${hero.alive ? "" : "is-dead"}">
          <span class="party-avatar" style="color:${hero.color}">
            ${esc(hero.sigil)}
            <i class="${player.connected ? "" : "is-offline"}"></i>
          </span>
          <span class="party-main">
            <b>${esc(player.name)}${player.id === me ? " · 你" : ""}${player.id === room.traitorId ? " · 背叛者" : ""}</b>
            <small>${hero.alive ? `${esc(hero.name)} · ${hero.items.length} 件道具` : "已退场 · 可继续观战"}</small>
          </span>
          <span class="party-traits"><span>${traitText.slice(0, 8)}</span><span>${traitText.slice(8)}</span></span>
        </div>`;
    })
    .join("");

  return `
    <section class="side-card">
      <div class="side-card__head">
        <h3>夜行者</h3>
        <small>${room.players.filter((player) => player.hero?.alive).length} 人仍在行动</small>
      </div>
      <div class="side-card__body">
        <div class="party-list">${rows}</div>
      </div>
    </section>`;
}

function renderBoard() {
  const room = state.room;
  const me = state.session?.playerId;
  const hints = room.you?.hints;
  const active = activePlayer();
  const activeUid = active?.hero?.roomUid;
  const tokenMap = new Map();
  for (const player of room.players) {
    const uid = player.hero?.roomUid;
    if (!tokenMap.has(uid)) tokenMap.set(uid, []);
    tokenMap.get(uid).push(player);
  }

  let html = "";
  for (const tile of room.rooms) {
    const symbol = SYMBOLS[tile.symbol] || SYMBOLS.event;
    const doors = DIR_ORDER.filter((dir) => tile.doors & DIRS[dir].bit)
      .map((dir) => `<span class="door door--${dir}"></span>`)
      .join("");
    const tokens = (tokenMap.get(tile.uid) || [])
      .map(
        (player) =>
          `<span class="token ${player.id === room.activePlayerId ? "is-active" : ""} ${
            player.id === room.traitorId ? "is-traitor" : ""
          } ${player.hero.alive ? "" : "is-dead"}" data-player-id="${player.id}" style="--token:${player.hero.color}" title="${esc(
            `${player.name} · ${player.hero.name}`,
          )}">${esc(player.hero.sigil)}</span>`,
      )
      .join("");
    html += `
      <article
        class="room-tile sym-${tile.symbol} ${tile.uid === activeUid ? "is-active" : ""}"
        data-uid="${tile.uid}"
        data-def="${tile.defId}"
        data-x="${tile.x}"
        data-y="${tile.y}"
        data-symbol="${tile.symbol}"
        style="left:calc(var(--cell) * ${tile.x});top:calc(var(--cell) * ${tile.y})"
        aria-label="${esc(tile.name)}，${symbol.label}房间"
      >
        <span class="room-tile__top">
          <span class="room-tile__symbol">${icon(symbol.icon)}</span>
          <span class="room-tile__symbol-label">${symbol.label}</span>
        </span>
        <span class="room-tile__name">${esc(tile.name)}</span>
        <span class="room-tile__sub">${esc(tile.subtitle)}</span>
        ${doors}
        <span class="room-tokens">${tokens}</span>
      </article>`;
  }

  if (hints?.isTurn && !room.pending && room.phase !== "ended") {
    const activeRoom = room.rooms.find((tile) => tile.uid === activeUid);
    if (activeRoom) {
      for (const dir of DIR_ORDER) {
        const move = hints.canMove?.[dir];
        if (!move?.ok || !move.explore) continue;
        const meta = DIRS[dir];
        html += `
          <div
            class="ghost-room"
            style="left:calc(var(--cell) * ${activeRoom.x + meta.dx});top:calc(var(--cell) * ${activeRoom.y + meta.dy})"
          >
            <b>+</b>
            <span>向${meta.label}探索</span>
          </div>`;
      }
    }
  }
  return html;
}

function renderScenarioActionHint() {
  const hints = state.room.you?.hints;
  if (!hints) return "";
  if (hints.scenario) {
    return `<p class="action-hint">${esc(hints.scenario.description)} 检定：${esc(hints.scenario.traitLabel)}，难度 ${hints.scenario.difficulty}。</p>`;
  }
  if (state.room.haunt && hints.scenarioHint) {
    return `<p class="action-hint">${esc(hints.scenarioHint)}</p>`;
  }
  return "";
}

function renderInventory(own) {
  const room = state.room;
  const hints = room.you?.hints;
  const items = own?.hero?.items || [];
  if (!own?.hero) return "";
  const rows = items.length
    ? items
        .map((item, index) => {
          const hint = hints?.items?.find((entry) => entry.index === index);
          return `
            <div class="item-row">
              <span class="item-row__icon">${icon(ITEM_ICONS[item.icon] || "cube")}</span>
              <span class="item-row__main">
                <b>${esc(item.name)}${item.bonus ? ` · 检定 +${Object.values(item.bonus)[0]}` : ""}</b>
                <small>${esc(item.description)}</small>
              </span>
              ${
                item.consumable
                  ? `<button class="btn btn--ghost btn--small" type="button" data-action="use-item" data-item-index="${index}" ${
                      hint?.usable ? "" : "disabled"
                    }>使用</button>`
                  : ""
              }
            </div>`;
        })
        .join("")
    : '<div class="empty-note">还没有道具。搜查房间，或探索带“物品”符号的新房间。</div>';

  return `
    <div class="section-label">${esc(own.hero.name)} 的道具 · ${items.length}</div>
    <div class="inventory-list">${rows}</div>`;
}

function renderTraitGrid(player) {
  return Object.entries(TRAITS)
    .map(([key, trait]) => {
      const value = player.hero.traits[key];
      const max = player.hero.maxTraits[key];
      const bonus = traitBonus(player, key);
      return `
        <div class="trait-box ${value <= 1 ? "is-danger" : ""}">
          <span class="trait-box__icon">${icon(trait.icon)}</span>
          <span class="trait-box__main">
            <small>${esc(trait.label)}</small>
            <span class="trait-box__value">
              ${value}${bonus ? `<em>+${bonus} 骰</em>` : ""}<small>/ ${max}</small>
            </span>
          </span>
        </div>`;
    })
    .join("");
}

function renderControl() {
  const room = state.room;
  const me = state.session?.playerId;
  const own = currentPlayer();
  const active = activePlayer();
  const hints = room.you?.hints || {};
  const isTurn = Boolean(hints.isTurn);

  if (!active?.hero) return "";
  const movePoints = room.movePoints || 0;
  const moveTotal = Math.max(1, active.hero.traits.speed);
  const movePips = Array.from(
    { length: Math.min(12, moveTotal) },
    (_, index) => `<i class="${index < movePoints ? "is-on" : ""}"></i>`,
  ).join("");

  let interaction = "";
  if (isTurn) {
    if (room.pending) {
      interaction = `<div class="pending-callout">正在处理「${esc(room.pending.title)}」。请先在事件卡中选择一个做法。</div>`;
    } else {
      const moves = DIR_ORDER.map((dir) => {
        const meta = DIRS[dir];
        const move = hints.canMove?.[dir] || { ok: false, reason: "" };
        return `<button
          class="move-btn move-btn--${dir}"
          type="button"
          data-action="move"
          data-dir="${dir}"
          ${move.ok ? "" : "disabled"}
          title="${esc(move.ok ? `向${meta.label}移动${move.explore ? "并探索新房间" : ""}` : move.reason || `无法向${meta.label}移动`)}"
        ><b>${{ N: "↑", E: "→", S: "↓", W: "←" }[dir]}</b><span>${meta.label}</span>${
          move.explore ? "<small>探索</small>" : ""
        }</button>`;
      }).join("");

      const attacks = (hints.attackable || [])
        .map((targetId) => playerById(targetId))
        .filter(Boolean)
        .map(
          (target) => `
            <button class="game-action is-attack" type="button" data-action="attack" data-target="${target.id}">
              <span>${icon("sword")}</span>
              <span><b>攻击 ${esc(target.name)}</b><small>力量对抗 · 双方同房</small></span>
            </button>`,
        )
        .join("");

      interaction = `
        <div class="section-label">移动 · 剩余 ${movePoints} 步</div>
        <div class="move-pad">
          ${moves}
          <span class="move-pad__center">${icon("foot")}</span>
        </div>
        <p class="action-hint">每次移动消耗 1 步；向没有房间的门移动会立即翻出新房间。可随时提前结束回合。</p>
        <div class="section-label">每回合一次行动</div>
        <div class="action-stack">
          <button class="game-action" type="button" data-action="search" ${hints.canSearch ? "" : "disabled"}>
            <span>${icon("search")}</span>
            <span><b>谨慎搜查</b><small>感知检定 · 难度 3 · 成功获得道具，失败理智 -1</small></span>
          </button>
          <button class="game-action" type="button" data-action="rest" ${hints.canRest ? "" : "disabled"}>
            <span>${icon("rest")}</span>
            <span><b>原地休整</b><small>恢复最低的受损属性 1 点</small></span>
          </button>
          <button class="game-action is-scenario" type="button" data-action="scenario" ${hints.scenario ? "" : "disabled"}>
            <span>${icon("target")}</span>
            <span><b>${hints.scenario ? esc(hints.scenario.label) : "剧本行动"}</b><small>${
              hints.scenario
                ? `${esc(hints.scenario.traitLabel)}检定 · 难度 ${hints.scenario.difficulty}`
                : "当前身份与房间无法执行"
            }</small></span>
          </button>
          ${attacks}
          <button class="game-action is-end" type="button" data-action="endTurn">
            <span>${icon("door")}</span>
            <span><b>结束回合</b><small>${room.haunt ? "把行动权交给下一位存活玩家" : "若有预兆，会先进行守夜骰检定"}</small></span>
          </button>
        </div>
        ${renderScenarioActionHint()}`;
    }
  } else {
    const deadNote = own?.hero && !own.hero.alive ? "你已退场，可以继续观战并为队友出主意。" : "你可以查看地图、道具与聊天，等待轮到自己。";
    interaction = `
      <div class="waiting-box">
        <b>等待 ${esc(active.name)} 行动</b>
        ${deadNote}
      </div>`;
  }

  const ownNote =
    own?.id !== active.id
      ? `<div class="own-note">你的角色：${esc(own?.hero?.name || "观战中")} · 位于「${esc(
          room.rooms.find((tile) => tile.uid === own?.hero?.roomUid)?.name || "未知",
        )}」</div>`
      : "";

  return `
    <section class="control-card">
      <div class="control-head">
        <span class="control-head__sigil" style="color:${active.hero.color}">${esc(active.hero.sigil)}</span>
        <span class="control-head__main">
          <small>${isTurn ? "你的回合" : "当前行动者"}</small>
          <b>${esc(active.name)} · ${esc(active.hero.name)}</b>
          <span>${esc(active.hero.title)}</span>
        </span>
        <span class="turn-badge">${isTurn ? "行动中" : "等待"}</span>
      </div>
      <div class="control-body">
        ${renderTraitGrid(active)}
        <div class="resource-row">
          <span>${isTurn ? "移动步数" : "本回合速度"}</span>
          <span class="step-pips">${movePips}</span>
        </div>
        ${
          isTurn
            ? `<div class="resource-row"><span>行动机会</span><span class="action-state ${room.actionUsed ? "is-used" : ""}">${
                room.actionUsed ? "已使用" : "尚可使用 1 次"
              }</span></div>`
            : ""
        }
        <div class="section-label">${isTurn ? "你的操作" : "回合状态"}</div>
        ${interaction}
      </div>
    </section>
    <section class="control-card">
      <div class="control-body">
        ${ownNote}
        ${renderInventory(own)}
      </div>
    </section>`;
}

function renderEnd() {
  const room = state.room;
  const result = room.result;
  const isHost = room.you?.isHost;
  const winner = result?.winner || "heroes";
  return `
    <section class="control-card">
      <div class="control-body">
        <div class="end-summary is-${winner}">
          <span class="end-summary__seal">${winner === "heroes" ? "明" : "夜"}</span>
          <h2>${winner === "heroes" ? "英雄守住了黎明" : "背叛者接管了长夜"}</h2>
          <p>${esc(result?.reason || "本局已经结束。")}</p>
          <div class="end-stats">
            <span><b>${result?.rounds || 1}</b>轮数</span>
            <span><b>${result?.turns || 1}</b>回合</span>
            <span><b>${result?.hauntRounds || 0}</b>闹鬼轮</span>
          </div>
          ${
            isHost
              ? `<button class="btn btn--primary btn--wide" type="button" data-action="reset">${icon("reset")} 再来一局</button>`
              : `<div class="waiting-box"><b>等待房主重开</b>房主点击“再来一局”后，所有人会保留座位回到选角大厅。</div>`
          }
        </div>
      </div>
    </section>`;
}

function renderLogsAndChat() {
  const room = state.room;
  const logHTML = (room.logs || [])
    .map(
      (entry) => `
        <div class="log-row tone-${esc(entry.tone || "neutral")}">
          <time>${formatTime(entry.at)}</time>
          <span>${esc(entry.text)}</span>
        </div>`,
    )
    .join("");
  const chat = room.chat || [];
  const chatHTML = chat.length
    ? chat
        .map(
          (entry) => `
            <div class="chat-row ${entry.playerId === state.session?.playerId ? "is-self" : ""}">
              <b>${esc(entry.name)}</b>
              <span>${esc(entry.text)}</span>
              <time>${formatTime(entry.at)}</time>
            </div>`,
        )
        .join("")
    : '<div class="empty-note">还没有人说话。约好暗号，或者先讨论该不该继续探索。</div>';
  $("#logList").innerHTML = logHTML;
  $("#chatList").innerHTML = chatHTML;
  $("#chatCount").textContent = chat.length > 99 ? "99+" : String(chat.length);
  applyDockTab();
  requestAnimationFrame(() => {
    $("#logList").scrollTop = $("#logList").scrollHeight;
    $("#chatList").scrollTop = $("#chatList").scrollHeight;
  });
}

function applyDockTab() {
  for (const tab of $$(".dock-tab")) {
    tab.classList.toggle("is-active", tab.dataset.tab === state.dockTab);
  }
  $("#logPanel").classList.toggle("hidden", state.dockTab !== "log");
  $("#chatPanel").classList.toggle("hidden", state.dockTab !== "chat");
}

function renderGame() {
  const room = state.room;
  if (!room?.players) return;
  const active = activePlayer();
  const boardScroll = $(".board-scroll");
  const scrollLeft = boardScroll.scrollLeft;
  const scrollTop = boardScroll.scrollTop;
  const leftTop = $("#leftPanel").scrollTop;
  const rightTop = $("#rightPanel").scrollTop;
  const leftHTML = $("#leftPanel").innerHTML;
  const rightHTML = $("#rightPanel").innerHTML;

  const phaseChip = $("#phaseChip");
  phaseChip.className = `phase-chip ${room.phase === "haunt" ? "is-haunt" : room.phase === "ended" ? "is-ended" : ""}`;
  phaseChip.textContent =
    room.phase === "ended"
      ? "对局结束"
      : room.phase === "haunt"
        ? `闹鬼 · ${room.scenario?.name || "剧本"}`
        : "探索阶段";
  $("#turnSummary").textContent = `第 ${room.round} 轮 · 第 ${room.turnNumber} 回合${active ? ` · ${active.name}` : ""}`;
  $("#gameCode").textContent = room.code;

  const nextLeft = renderScenario() + renderParty();
  if (nextLeft !== leftHTML) $("#leftPanel").innerHTML = nextLeft;
  const nextRight = room.phase === "ended" ? renderEnd() : renderControl();
  if (nextRight !== rightHTML) $("#rightPanel").innerHTML = nextRight;
  $("#mapBoard").innerHTML = renderBoard();

  $("#boardCaption").textContent = `已发现 ${room.rooms.length} / 31 个房间 · 剩余房间牌 ${room.deckCounts?.room ?? 0}`;
  const hints = room.you?.hints;
  let tip = "";
  if (room.phase === "ended") tip = "本局已经结束。房主可在右侧选择“再来一局”。";
  else if (room.pending) tip = `「${room.pending.title}」正在等待选择，先处理眼前的异象。`;
  else if (hints?.isTurn) tip = "点击右侧罗盘移动。虚线格表示这一方向可以翻出新房间；也可随时结束回合。";
  else if (active) tip = `等待 ${active.name} 行动。地图高亮的是当前行动者所在的房间。`;
  $("#boardTip").textContent = tip;

  renderLogsAndChat();
  hydrateIcons($("#game"));

  requestAnimationFrame(() => {
    $("#leftPanel").scrollTop = leftTop;
    $("#rightPanel").scrollTop = rightTop;
    boardScroll.scrollLeft = scrollLeft;
    boardScroll.scrollTop = scrollTop;
    centerActiveRoom();
  });
}

function centerActiveRoom() {
  const wrap = $(".board-scroll");
  const room = state.room;
  const active = activePlayer();
  const tile = room?.rooms?.find((item) => item.uid === active?.hero?.roomUid);
  if (!wrap || !tile) return;
  if (wrap.scrollWidth <= wrap.clientWidth + 4) return;
  const cell = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--cell")) || 92;
  const targetLeft = tile.x * cell - (wrap.clientWidth - cell) / 2 + 25;
  const targetTop = tile.y * cell - (wrap.clientHeight - cell) / 2 + 68;
  // Only nudge horizontally on mobile; vertical scrolling stays under the player's control.
  if (targetLeft < wrap.scrollLeft || targetLeft + cell > wrap.scrollLeft + wrap.clientWidth) {
    wrap.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }
  return targetTop;
}

function showModal(key, html, dark = true) {
  const root = $("#modalRoot");
  root.innerHTML = html;
  root.classList.add("is-open");
  state.modalKey = key;
  hydrateIcons(root);
}

function closeModal() {
  const root = $("#modalRoot");
  root.classList.remove("is-open");
  root.innerHTML = "";
  state.modalKey = null;
  if (state.room?.pending) {
    queueMicrotask(() => {
      if (state.room?.pending && !state.modalKey) syncModal();
    });
  }
}

function eventModal(pending) {
  const choices = pending.choices
    .map(
      (choice) => `
        <button class="choice-btn" type="button" data-action="resolve" data-choice="${esc(choice.id)}">
          <span><b>${esc(choice.label)}</b><small>成功或失败都会产生后果，结果由服务器掷骰。</small></span>
          <span class="choice-check"><span>${esc(choice.check.traitLabel)} · 难度 ${choice.check.difficulty}</span><b>投 ${esc(choice.check.traitLabel)}骰</b></span>
        </button>`,
    )
    .join("");
  return `
    <div class="modal-card modal-card--event paper-card" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <span class="modal-card__tape" aria-hidden="true"></span>
      <span class="modal-eyebrow">事件卡 · 二选一</span>
      <h2 id="modalTitle" class="modal-title">${esc(pending.title)}</h2>
      <p class="modal-flavor">${esc(pending.flavor)}</p>
      <div class="event-choices">${choices}</div>
    </div>`;
}

function resultIcon(result) {
  if (result.kind === "haunt") return "omen";
  if (result.kind === "end") return result.end?.winner === "heroes" ? "crown" : "skull";
  if (result.kind === "attack") return "sword";
  if (result.kind === "scenario") return "target";
  if (result.kind === "omen") return "omen";
  if (result.kind === "discovery") return "item";
  return result.tone === "danger" ? "skull" : "dice";
}

function resultModal(result) {
  const classes = [
    "modal-card",
    "modal-card--dark",
    result.kind === "haunt" ? "modal-card--haunt" : "",
    result.tone === "success" ? "modal-card--success" : "",
    result.tone === "danger" ? "modal-card--danger" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const roll =
    result.roll && Array.isArray(result.roll.faces)
      ? `
        <div class="dice-result">
          ${dieHtml(result.roll.faces)}
          <span class="dice-result__math">共 <b>${result.roll.total}</b> · 难度 ${result.roll.difficulty}</span>
          <span class="dice-verdict ${result.kind === "haunt" ? "is-fail" : result.roll.success ? "is-pass" : "is-fail"}">${
            result.kind === "haunt" ? "守夜失败" : result.roll.success ? "检定成功" : "检定失败"
          }</span>
        </div>`
      : "";
  const endStats = result.end
    ? `
      <div class="result-stats">
        <span><b>${result.end.rounds}</b>总轮数</span>
        <span><b>${result.end.turns}</b>总回合</span>
        <span><b>${result.end.hauntRounds}</b>闹鬼轮</span>
        <span><b>${result.end.winner === "heroes" ? "英雄" : "背叛者"}</b>胜方</span>
      </div>`
    : "";
  const lines = (result.lines || []).map((line) => `<li>${esc(line)}</li>`).join("");
  return `
    <div class="${classes}" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <span class="modal-art">${icon(resultIcon(result))}</span>
      <span class="modal-eyebrow">${esc(result.eyebrow || "宅邸回响")}</span>
      <h2 id="modalTitle" class="modal-title">${esc(result.title || "")}</h2>
      ${roll}
      <ul class="result-lines">${lines}</ul>
      ${endStats}
      <div class="modal-actions">
        <button class="btn btn--ink" type="button" data-action="close-modal">
          ${result.kind === "end" ? "查看棋盘" : "继续"} ${icon("arrow")}
        </button>
      </div>
    </div>`;
}

function helpModal() {
  return `
    <div class="modal-card modal-card--dark" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <span class="modal-eyebrow">玩法说明</span>
      <h2 id="modalTitle" class="modal-title">先把宅邸的规矩说清楚</h2>
      <div class="help-grid">
        <div class="help-step">
          <span class="help-step__num">1</span>
          <div><b>移动与翻房间</b><p>每回合初始移动步数等于当前“速度”。用右侧罗盘穿过门；向没有房间的门移动时，会翻出一张新房间并自动对齐入口。虚线格提示可探索方向。</p></div>
        </div>
        <div class="help-step">
          <span class="help-step__num">2</span>
          <div><b>房间符号</b><p>“事件”进入二选一检定；“物品”获得随机道具；“预兆”推进闹鬼，并在结束回合时参加守夜骰；“仪式”用于闹鬼后的剧本行动。</p></div>
        </div>
        <div class="help-step">
          <span class="help-step__num">3</span>
          <div><b>属性检定</b><p>投掷数量等于“当前属性 + 道具加值”的骰子，每枚结果为 0、1 或 2，总点达到难度即成功。任意属性降到 0，角色退场。</p></div>
        </div>
        <div class="help-step">
          <span class="help-step__num">4</span>
          <div><b>行动与守夜骰</b><p>每回合可选一次行动：搜查房间、休整、使用消耗道具；闹鬼后还能攻击同房敌人或执行剧本行动。结束回合时，若已有预兆，投 6 枚骰：总点小于预兆数，宅邸醒来。</p></div>
        </div>
        <div class="help-step">
          <span class="help-step__num">5</span>
          <div><b>闹鬼与胜负</b><p>服务器随机选出一名背叛者并公开身份，同时从“猩红誓约”或“无声丧钟”中抽取剧本。双方按左侧目标竞速；任意一方全员退场时立即结算。</p></div>
        </div>
      </div>
      <div class="help-note">这是原创精简规则的同人游戏，不是官方桌游的完整复刻。首页提醒：同一 Wi-Fi 下打开房主分享的地址即可加入；不要把这个局域网服务器直接映射到公网。</div>
      <div class="modal-actions">
        <button class="btn btn--ink" type="button" data-action="close-modal">明白了 ${icon("arrow")}</button>
      </div>
    </div>`;
}

function syncModal() {
  const room = state.room;
  if (!room || room.phase === "lobby" || room.phase === "landing") {
    if (state.modalKey && state.modalKey !== "help") closeModal();
    return;
  }
  if (room.pending) {
    const key = `pending:${room.pending.playerId}:${room.pending.cardId}:${room.turnNumber}`;
    if (state.modalKey !== key) showModal(key, eventModal(room.pending), false);
    return;
  }
  const result = room.lastResult;
  if (result && result.seq > state.lastResultSeq) {
    state.lastResultSeq = result.seq;
    const key = `result:${result.seq}`;
    if (state.modalKey !== key) showModal(key, resultModal(result), true);
    return;
  }
  if (state.modalKey?.startsWith("pending:") || state.modalKey?.startsWith("result:")) closeModal();
}

function handleSocketMessage(event) {
  let message;
  try {
    message = JSON.parse(event.data);
  } catch {
    return;
  }
  if (message.type === "session") {
    const previousName = state.session?.name || state.pendingName || "访客";
    state.session = {
      roomCode: message.roomCode,
      playerId: message.playerId,
      token: message.token,
      name: previousName,
    };
    saveSession(state.session);
    state.rejoining = false;
    state.reconnectAttempts = 0;
    if (state.reconnectTimer) {
      clearTimeout(state.reconnectTimer);
      state.reconnectTimer = null;
    }
    try {
      history.replaceState(null, "", `?room=${encodeURIComponent(message.roomCode)}`);
    } catch {
      // History replacement is a convenience only.
    }
    updateReconnectCard();
    return;
  }
  if (message.type === "state") {
    const previous = state.room;
    const room = message.room;
    if (previous?.code !== room.code || (previous?.phase === "lobby" && room.phase !== "lobby")) {
      state.lastResultSeq = 0;
    }
    state.room = room;
    state.rejoining = false;
    state.connected = true;
    $("#offlineCurtain").classList.add("hidden");
    if (room.phase === "lobby") {
      state.lastResultSeq = 0;
      if (state.modalKey && state.modalKey !== "help") closeModal();
    }
    render();
    syncModal();
    playUpdateSound(previous, room);
    return;
  }
  if (message.type === "error") {
    if (state.rejoining) {
      state.rejoining = false;
      updateReconnectCard();
      $("#landingHint").textContent = message.message;
    }
    toast(message.message || "操作没有成功。", "error");
    if (/凭证|房间已失效|没有找到/.test(message.message || "") && !state.room && state.session) {
      state.session = null;
      clearSession();
      updateReconnectCard();
    }
  }
}

function handleDisconnect() {
  state.connected = false;
  updateConnPills();
  if (!state.session) return;
  if (state.room) {
    $("#offlineCurtain").classList.remove("hidden");
    scheduleReconnect();
  } else if (state.rejoining || state.screen !== "landing") {
    scheduleReconnect();
  } else {
    updateReconnectCard();
  }
}

function scheduleReconnect() {
  if (state.reconnectTimer || !state.session) return;
  const delay = Math.min(5000, 1300 + state.reconnectAttempts * 700);
  state.reconnectAttempts += 1;
  state.reconnectTimer = setTimeout(() => {
    state.reconnectTimer = null;
    resumeSession();
  }, delay);
}

function ensureSocket() {
  if (state.ws?.readyState === WebSocket.OPEN) return Promise.resolve(state.ws);
  if (state.connecting) return state.connecting;
  state.connecting = new Promise((resolve, reject) => {
    const protocol = location.protocol === "https:" ? "wss:" : "ws:";
    const socket = new WebSocket(`${protocol}//${location.host}/ws`);
    state.ws = socket;
    let settled = false;
    socket.onopen = () => {
      if (state.ws !== socket) return;
      settled = true;
      state.connecting = null;
      state.connected = true;
      updateConnPills();
      resolve(socket);
    };
    socket.onmessage = handleSocketMessage;
    socket.onerror = () => {
      if (!settled) {
        settled = true;
        state.connecting = null;
        reject(new Error("无法连接房间服务器"));
      }
    };
    socket.onclose = () => {
      if (state.ws !== socket) return;
      state.ws = null;
      if (!settled) {
        settled = true;
        state.connecting = null;
        reject(new Error("连接已关闭"));
      }
      handleDisconnect();
    };
  });
  return state.connecting;
}

async function sendMessage(payload, options = {}) {
  try {
    const socket = await ensureSocket();
    socket.send(JSON.stringify(payload));
    return true;
  } catch {
    if (!options.silent) toast("连接不上房主电脑。请确认游戏服务器仍在运行。", "error");
    if (state.session && state.room) {
      $("#offlineCurtain").classList.remove("hidden");
      scheduleReconnect();
    }
    return false;
  }
}

async function resumeSession() {
  if (!state.session || state.resuming) return;
  state.resuming = true;
  state.rejoining = true;
  updateReconnectCard();
  try {
    const socket = await ensureSocket();
    socket.send(
      JSON.stringify({
        type: "join",
        code: state.session.roomCode,
        name: state.session.name,
        playerId: state.session.playerId,
        token: state.session.token,
      }),
    );
  } catch {
    state.rejoining = false;
    updateReconnectCard();
    if (state.room || state.screen !== "landing") scheduleReconnect();
  } finally {
    state.resuming = false;
  }
}

async function createRoom() {
  const name = $("#nameInput").value.trim() || "无名旅人";
  state.pendingName = name;
  const ok = await sendMessage({ type: "create", name });
  if (!ok) $("#landingHint").textContent = "无法连接服务器。请通过“启动游戏”脚本启动本地服务后再试。";
}

async function joinRoom(code, name) {
  const normalized = String(code || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{4}$/.test(normalized)) {
    toast("请输入 4 位房间码，例如 ABCD。", "error");
    return;
  }
  state.pendingName = name || "无名旅人";
  const saved = state.session;
  const useSaved = saved && saved.roomCode === normalized;
  await sendMessage({
    type: "join",
    code: normalized,
    name: state.pendingName,
    ...(useSaved ? { playerId: saved.playerId, token: saved.token } : {}),
  });
}

async function copyInvite() {
  const text = inviteUrl();
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const input = document.createElement("textarea");
    input.value = text;
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.append(input);
    input.select();
    document.execCommand("copy");
    input.remove();
  }
  toast(`邀请链接已复制：${text}`);
}

function playTone(frequency, duration, type = "sine", volume = 0.045, delay = 0) {
  if (!state.audio.enabled || !state.audio.ctx || !state.audio.master) return;
  const ctx = state.audio.ctx;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(state.audio.master);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.04);
}

function initAudio() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return false;
  const ctx = new AudioContextClass();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  state.audio.ctx = ctx;
  state.audio.master = master;
  return true;
}

function startDrone() {
  if (state.audio.droneStarted) return;
  const ctx = state.audio.ctx;
  const droneGain = ctx.createGain();
  droneGain.gain.value = 0.055;
  droneGain.connect(state.audio.master);
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 230;
  filter.Q.value = 2.2;
  filter.connect(droneGain);
  const frequencies = [55, 82.41, 110.3];
  frequencies.forEach((frequency, index) => {
    const oscillator = ctx.createOscillator();
    oscillator.type = index === 1 ? "triangle" : "sine";
    oscillator.frequency.value = frequency;
    const gain = ctx.createGain();
    gain.gain.value = index === 1 ? 0.22 : 0.3;
    oscillator.connect(gain).connect(filter);
    oscillator.start();
  });
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.value = 0.08;
  lfoGain.gain.value = 60;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();
  state.audio.droneStarted = true;
}

async function toggleAudio() {
  if (!state.audio.ctx && !initAudio()) {
    toast("这个浏览器不支持合成音效。", "error");
    return;
  }
  const ctx = state.audio.ctx;
  if (ctx.state === "suspended") await ctx.resume();
  state.audio.enabled = !state.audio.enabled;
  const now = ctx.currentTime;
  state.audio.master.gain.cancelScheduledValues(now);
  state.audio.master.gain.linearRampToValueAtTime(state.audio.enabled ? 0.7 : 0, now + 0.25);
  if (state.audio.enabled) {
    startDrone();
    playTone(220, 0.18, "triangle", 0.04);
    playTone(330, 0.24, "sine", 0.03, 0.08);
  }
  const host = $("#audioIcon");
  host.innerHTML = icon(state.audio.enabled ? "sound" : "mute");
  host.closest("button")?.setAttribute("aria-label", state.audio.enabled ? "关闭声音" : "开启声音");
  toast(state.audio.enabled ? "合成环境音与音效已开启。" : "声音已关闭。");
}

function playSfx(kind) {
  if (!state.audio.enabled) return;
  if (kind === "success") {
    playTone(392, 0.2, "triangle", 0.045);
    playTone(523.25, 0.28, "sine", 0.04, 0.1);
  } else if (kind === "danger") {
    playTone(146.8, 0.34, "sawtooth", 0.035);
    playTone(138.6, 0.42, "triangle", 0.04, 0.08);
  } else if (kind === "card") {
    playTone(280, 0.12, "triangle", 0.045);
    playTone(210, 0.16, "sine", 0.03, 0.07);
  } else if (kind === "move") {
    playTone(180, 0.08, "triangle", 0.03);
  }
}

function playUpdateSound(previous, room) {
  if (!state.audio.enabled) return;
  if (room.lastResult && previous?.lastResult?.seq !== room.lastResult.seq) {
    playSfx(room.lastResult.tone === "danger" ? "danger" : "success");
  } else if (room.pending && !previous?.pending) {
    playSfx("card");
  } else if (previous && room.rooms?.length > previous.rooms.length) {
    playSfx("move");
  }
}

function selectDockTab(tab) {
  state.dockTab = tab === "chat" ? "chat" : "log";
  applyDockTab();
  if (state.dockTab === "chat") {
    $("#chatList").scrollTop = $("#chatList").scrollHeight;
    $("#chatInput").focus();
  } else {
    $("#logList").scrollTop = $("#logList").scrollHeight;
  }
}

function handleAction(target) {
  const action = target.dataset.action;
  const room = state.room;
  if (action === "help") {
    showModal("help", helpModal(), true);
  } else if (action === "copy-invite") {
    copyInvite();
  } else if (action === "pick-hero") {
    sendMessage({ type: "selectHero", heroId: target.dataset.hero });
  } else if (action === "start") {
    sendMessage({ type: "start" });
  } else if (action === "move") {
    sendMessage({ type: "move", direction: target.dataset.dir });
  } else if (action === "resolve") {
    sendMessage({ type: "resolve", choiceId: target.dataset.choice });
  } else if (action === "search" || action === "rest" || action === "scenario") {
    sendMessage({ type: "action", action });
  } else if (action === "attack") {
    sendMessage({ type: "action", action: "attack", targetId: target.dataset.target });
  } else if (action === "use-item") {
    sendMessage({ type: "action", action: "use_item", itemIndex: Number(target.dataset.itemIndex) });
  } else if (action === "endTurn") {
    sendMessage({ type: "endTurn" });
  } else if (action === "reset") {
    sendMessage({ type: "reset" });
  } else if (action === "close-modal") {
    closeModal();
  } else if (action === "dock-tab") {
    selectDockTab(target.dataset.tab);
  } else if (action === "audio") {
    toggleAudio();
  }
}

function returnHome() {
  state.room = null;
  state.modalKey = null;
  closeModal();
  $("#offlineCurtain").classList.add("hidden");
  if (state.ws) {
    try {
      state.ws.close();
    } catch {
      // The socket may already be closed.
    }
  }
  state.ws = null;
  state.connected = false;
  try {
    history.replaceState(null, "", location.pathname);
  } catch {
    // Ignore history restrictions.
  }
  render();
}

function bindEvents() {
  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-action]");
    if (target && !target.disabled) handleAction(target);
  });

  $("#modalRoot").addEventListener("click", (event) => {
    if (event.target !== $("#modalRoot")) return;
    if (state.modalKey?.startsWith("pending:") || state.modalKey?.startsWith("end:")) return;
    closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !state.modalKey) return;
    if (state.modalKey.startsWith("pending:")) return;
    closeModal();
  });

  $("#createBtn").addEventListener("click", createRoom);
  $("#joinBtn").addEventListener("click", () => {
    joinRoom($("#codeInput").value, $("#nameInput").value.trim() || "无名旅人");
  });
  $("#codeInput").addEventListener("input", (event) => {
    event.target.value = event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
  });
  $("#codeInput").addEventListener("keydown", (event) => {
    if (event.key === "Enter") joinRoom($("#codeInput").value, $("#nameInput").value.trim() || "无名旅人");
  });
  $("#nameInput").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      if ($("#codeInput").value.length === 4) {
        joinRoom($("#codeInput").value, $("#nameInput").value.trim() || "无名旅人");
      } else {
        createRoom();
      }
    }
  });
  $("#reconnectBtn").addEventListener("click", resumeSession);
  $("#forgetBtn").addEventListener("click", () => {
    state.session = null;
    clearSession();
    updateReconnectCard();
    try {
      history.replaceState(null, "", location.pathname);
    } catch {
      // Ignore history restrictions.
    }
  });
  $("#manualReconnect").addEventListener("click", () => {
    if (state.reconnectTimer) {
      clearTimeout(state.reconnectTimer);
      state.reconnectTimer = null;
    }
    resumeSession();
  });
  $("#returnHome").addEventListener("click", returnHome);
  $("#chatForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#chatInput");
    const text = input.value.trim();
    if (!text) return;
    sendMessage({ type: "chat", text });
    input.value = "";
  });
}

function init() {
  hydrateIcons();
  bindEvents();
  state.session = loadSession();
  const params = new URLSearchParams(location.search);
  const invitedCode = (params.get("room") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
  if (invitedCode) $("#codeInput").value = invitedCode;
  if (state.session) {
    $("#nameInput").value = state.session.name || "";
    updateReconnectCard();
    if (!invitedCode || invitedCode === state.session.roomCode) {
      setTimeout(() => resumeSession(), 250);
    }
  }
}

init();
