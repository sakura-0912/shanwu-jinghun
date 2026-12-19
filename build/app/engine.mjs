import { randomBytes } from "node:crypto";
import {
  DIRS,
  DIR_ORDER,
  EVENTS,
  GRID_SIZE,
  HAUNTS,
  HEROES,
  ITEMS,
  OMENS,
  ROOMS,
  START_ROOM,
  START_X,
  START_Y,
  TRAITS,
} from "./content.mjs";

export class GameError extends Error {
  constructor(message) {
    super(message);
    this.name = "GameError";
  }
}

const HERO_BY_ID = new Map(HEROES.map((hero) => [hero.id, hero]));
const ROOM_BY_ID = new Map([START_ROOM, ...ROOMS].map((room) => [room.id, room]));
const EVENT_BY_ID = new Map(EVENTS.map((card) => [card.id, card]));
const ITEM_BY_ID = new Map(ITEMS.map((item) => [item.id, item]));
const OMEN_BY_ID = new Map(OMENS.map((item) => [item.id, item]));

function cleanName(raw, fallback = "无名旅人") {
  const value = String(raw ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 12);
  return value || fallback;
}

function makeToken() {
  return randomBytes(18).toString("hex");
}

function makePlayer(name) {
  return {
    id: "p_" + randomBytes(5).toString("hex"),
    name: cleanName(name),
    token: makeToken(),
    connected: true,
    heroId: null,
    joinedAt: Date.now(),
  };
}

function normalizeSeed(seed) {
  return (Number(seed) || Date.now()) >>> 0;
}

export function createLobby(code, hostName, seed = Date.now()) {
  const host = makePlayer(hostName);
  return {
    code,
    phase: "lobby",
    hostId: host.id,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    seq: 1,
    players: [host],
    logs: [],
    chat: [],
    _rngState: normalizeSeed(seed),
    _logSeq: 0,
    _resultSeq: 0,
    _roomSeq: 0,
  };
}

export function addPlayer(room, name) {
  if (room.phase !== "lobby") {
    throw new GameError("对局已经开始，只有原座位可以重连。");
  }
  if (room.players.length >= 6) {
    throw new GameError("房间已满（最多 6 人）。");
  }
  const player = makePlayer(name);
  room.players.push(player);
  room.seq += 1;
  room.updatedAt = Date.now();
  return player;
}

export function reconnectPlayer(room, playerId, token) {
  const player = room.players.find((item) => item.id === playerId && item.token === token);
  if (!player) {
    throw new GameError("座位凭证已失效，请让房主开一局新的房间。");
  }
  player.connected = true;
  room.seq += 1;
  room.updatedAt = Date.now();
  return player;
}

export function setConnected(room, playerId, connected) {
  const player = room.players.find((item) => item.id === playerId);
  if (!player || player.connected === connected) return false;
  player.connected = connected;
  room.seq += 1;
  room.updatedAt = Date.now();
  return true;
}

export function selectHero(room, playerId, heroId) {
  requireLobby(room);
  const player = requirePlayer(room, playerId);
  const hero = HERO_BY_ID.get(heroId);
  if (!hero) throw new GameError("没有这名角色。");
  const takenBy = room.players.find((item) => item.id !== playerId && item.heroId === heroId);
  if (takenBy) throw new GameError(`${takenBy.name} 已经选择了这名角色。`);
  player.heroId = heroId;
  mark(room);
}

export function startGame(room, playerId) {
  requireLobby(room);
  requireHost(room, playerId);
  if (room.players.length < 2) throw new GameError("至少需要 2 名玩家才能开局。");
  if (room.players.some((player) => !player.heroId)) throw new GameError("还有玩家没有选择角色。");
  const heroIds = room.players.map((player) => player.heroId);
  if (new Set(heroIds).size !== heroIds.length) throw new GameError("角色不能重复，请重新选择。");

  for (const player of room.players) {
    const template = HERO_BY_ID.get(player.heroId);
    const traits = { ...template.traits };
    player.hero = {
      id: template.id,
      name: template.name,
      title: template.title,
      sigil: template.sigil,
      color: template.color,
      bio: template.bio,
      traits,
      maxTraits: { ...template.traits },
      alive: true,
      items: [],
      x: START_X,
      y: START_Y,
      roomUid: null,
    };
  }

  room.phase = "explore";
  room.round = 1;
  room.turnNumber = 1;
  room.activeIndex = 0;
  room.activePlayerId = room.players[0].id;
  room.haunt = false;
  room.hauntRounds = 0;
  room.scenario = null;
  room.traitorId = null;
  room.heroProgress = 0;
  room.traitorProgress = 0;
  room.pending = null;
  room.result = null;
  room.lastResult = null;
  room.drawnOmens = [];
  room._roomSeq = 1;
  room.rooms = [
    {
      uid: "r_1",
      defId: "foyer",
      name: "雾门厅",
      subtitle: "一切回声的起点",
      symbol: "start",
      x: START_X,
      y: START_Y,
      doors: 15,
    },
  ];
  for (const player of room.players) player.hero.roomUid = "r_1";
  room.decks = {
    room: shuffle(room, ROOMS.map((item) => item.id)),
    event: shuffle(room, EVENTS.map((item) => item.id)),
    item: shuffle(room, ITEMS.map((item) => item.id)),
    omen: shuffle(room, OMENS.map((item) => item.id)),
  };
  room.logs = [];
  room._logSeq = 0;
  room.actionUsed = false;
  resetTurnResources(room, room.players[0]);
  addLog(room, `宅邸在雾里翻了个身。${room.players[0].name} 首先行动。`, "gold");
  mark(room);
}

export function movePlayer(room, playerId, direction) {
  requireStarted(room);
  requireTurn(room, playerId);
  if (room.pending) throw new GameError("请先处理当前卡牌。");
  if (room.movePoints <= 0) throw new GameError("本回合已没有剩余移动步数。");
  const dir = DIRS[direction];
  if (!dir) throw new GameError("方向无效。");

  const player = requirePlayer(room, playerId);
  const current = getPlayerRoom(room, player);
  if (!(current.doors & dir.bit)) throw new GameError(`这面墙没有通往${dir.label}的门。`);

  const nx = current.x + dir.dx;
  const ny = current.y + dir.dy;
  if (!insideGrid(nx, ny)) throw new GameError("宅邸的边界被雾封住了。");

  let target = roomAt(room, nx, ny);
  const explore = !target;
  if (target) {
    const opposite = DIRS[dir.opposite];
    if (!(target.doors & opposite.bit)) throw new GameError("墙另一侧没有与这扇门相接的入口。");
  } else {
    if (room.decks.room.length === 0) throw new GameError("宅邸已经翻完，没有新的房间了。");
    target = revealRoom(room, direction, nx, ny);
  }

  player.hero.x = nx;
  player.hero.y = ny;
  player.hero.roomUid = target.uid;
  room.movePoints -= 1;
  if (explore) {
    addLog(room, `${player.name} 推开了「${target.name}」。`, "gold");
    triggerRoomSymbol(room, player, target);
  } else {
    addLog(room, `${player.name} 穿过侧门，来到「${target.name}」。`);
  }
  if (!room.pending) checkEnd(room);
  mark(room);
}

export function resolvePending(room, playerId, choiceId) {
  requireStarted(room);
  if (!room.pending || room.pending.playerId !== playerId) throw new GameError("现在没有需要你处理的事件。");
  const event = EVENT_BY_ID.get(room.pending.cardId);
  const choice = event?.choices.find((item) => item.id === choiceId);
  if (!event || !choice) throw new GameError("这个选项已经失效。");
  const player = requirePlayer(room, playerId);
  if (!player.hero?.alive) throw new GameError("你的角色已经退场。");

  room.pending = null;
  const roll = rollCheck(room, player, choice.check.trait, choice.check.difficulty);
  const outcome = roll.success ? choice.success : choice.fail;
  const lines = [describeRoll(roll), outcome.text];
  lines.push(...applyEffects(room, player, outcome.effects || []));
  setResult(room, {
    kind: "event",
    tone: roll.success ? "success" : "danger",
    title: event.title,
    eyebrow: `${player.name} · ${choice.label}`,
    lines,
    roll,
  });
  addLog(
    room,
    `${player.name} 在「${event.title}」中${roll.success ? "成功" : "失败"}：${outcome.text}`,
    roll.success ? "green" : "red",
  );
  if (!checkEnd(room)) advanceTurnIfDead(room);
  mark(room);
}

export function performAction(room, playerId, payload = {}) {
  requireStarted(room);
  requireTurn(room, playerId);
  if (room.pending) throw new GameError("请先处理当前卡牌。");
  if (room.actionUsed) throw new GameError("本回合已经执行过行动。");
  const player = requirePlayer(room, playerId);
  if (!player.hero?.alive) throw new GameError("你的角色已经退场。");
  const action = payload.action;

  if (action === "search") {
    const roll = rollCheck(room, player, "knowledge", 3);
    room.actionUsed = true;
    const lines = [describeRoll(roll)];
    if (roll.success) {
      lines.push("你在柜板后摸到一件有用的东西。");
      lines.push(...applyEffects(room, player, [{ type: "drawItem", count: 1 }]));
      setResult(room, {
        kind: "action",
        tone: "success",
        title: "谨慎搜查",
        eyebrow: `${player.name} · 「${currentRoom(room, player).name}」`,
        lines,
        roll,
      });
      addLog(room, `${player.name} 仔细搜查房间，找到了一件道具。`, "green");
    } else {
      lines.push("柜板后只有一面发冷的镜子，你的理智被它削去一角。");
      lines.push(...applyEffects(room, player, [{ type: "trait", trait: "sanity", delta: -1 }]));
      setResult(room, {
        kind: "action",
        tone: "danger",
        title: "谨慎搜查",
        eyebrow: `${player.name} · 「${currentRoom(room, player).name}」`,
        lines,
        roll,
      });
      addLog(room, `${player.name} 搜查失败，理智 -1。`, "red");
    }
  } else if (action === "rest") {
    if (!hasWoundedTrait(player)) throw new GameError("所有属性都已恢复，无需休整。");
    room.actionUsed = true;
    const lines = applyEffects(room, player, [{ type: "healLowest", amount: 1 }]);
    setResult(room, {
      kind: "action",
      tone: "success",
      title: "原地休整",
      eyebrow: `${player.name} · 「${currentRoom(room, player).name}」`,
      lines,
    });
    addLog(room, `${player.name} 原地休整，缓过一口气。`, "green");
  } else if (action === "use_item") {
    const index = Number(payload.itemIndex);
    const item = player.hero.items[index];
    if (!item || !item.consumable) throw new GameError("这件道具不能主动使用。");
    const effect = item.consumable;
    if (player.hero.traits[effect.trait] >= player.hero.maxTraits[effect.trait]) {
      throw new GameError(`${TRAITS[effect.trait].label}已经达到上限。`);
    }
    player.hero.items.splice(index, 1);
    room.actionUsed = true;
    const lines = applyEffects(room, player, [
      { type: "trait", trait: effect.trait, delta: effect.amount },
    ]);
    setResult(room, {
      kind: "action",
      tone: "success",
      title: item.name,
      eyebrow: `${player.name} · 消耗道具`,
      lines: [`${item.description}`, ...lines],
    });
    addLog(room, `${player.name} 使用了「${item.name}」。`, "green");
  } else if (action === "attack") {
    if (!room.haunt) throw new GameError("闹鬼开始前不能攻击同伴。");
    const target = requirePlayer(room, payload.targetId);
    if (!target.hero?.alive || target.id === player.id) throw new GameError("目标无效。");
    if (!areHostile(room, player, target)) throw new GameError("只能攻击敌对阵营。");
    if (!sameRoom(room, player, target)) throw new GameError("必须与目标处于同一房间。");
    const opponentDice = rollCheck(room, target, "might", 9999);
    const attackerDice = rollCheck(room, player, "might", 9999);
    const attackerWins = attackerDice.total > opponentDice.total;
    room.actionUsed = true;
    const loser = attackerWins ? target : player;
    const lines = [
      `${player.name} 力量掷骰：${faceText(attackerDice.faces)}，共 ${attackerDice.total}。`,
      `${target.name} 力量掷骰：${faceText(opponentDice.faces)}，共 ${opponentDice.total}。`,
      attackerWins ? `${player.name} 占得上风。` : "平分或落后时，进攻者承受反噬。",
    ];
    lines.push(...applyEffects(room, loser, [{ type: "trait", trait: "might", delta: -1 }]));
    setResult(room, {
      kind: "attack",
      tone: attackerWins ? "success" : "danger",
      title: "近身冲突",
      eyebrow: `${player.name} 对 ${target.name}`,
      lines,
      dice: { attacker: attackerDice, defender: opponentDice },
    });
    addLog(room, `${player.name} 攻击 ${target.name}，${loser.name} 力量 -1。`, "red");
  } else if (action === "scenario") {
    const scenarioAction = getScenarioAction(room, player);
    if (!scenarioAction) throw new GameError(scenarioHint(room, player) || "这里无法执行剧本行动。");
    const roll = rollCheck(room, player, scenarioAction.trait, scenarioAction.difficulty);
    room.actionUsed = true;
    const lines = [describeRoll(roll)];
    let tone = roll.success ? "success" : "danger";
    if (roll.success) {
      if (scenarioAction.kind === "traitor-progress") {
        room.traitorProgress += 1;
        lines.push(`咒印烙进墙里。背叛进度 ${room.traitorProgress}/3。`);
        addLog(room, `${player.name} 刻下一道咒印（${room.traitorProgress}/3）。`, "red");
      } else if (scenarioAction.kind === "hero-progress") {
        room.heroProgress += 1;
        const target = room.scenario.id === "crimson" ? "晨星" : "镇魂钉";
        lines.push(`${target}落入手中。英雄进度 ${room.heroProgress}/3。`);
        addLog(room, `${player.name} 取得一枚${target}（${room.heroProgress}/3）。`, "green");
      } else if (scenarioAction.kind === "hero-seal") {
        lines.push(scenarioAction.successText);
        setResult(room, {
          kind: "scenario",
          tone: "success",
          title: scenarioAction.label,
          eyebrow: `${player.name} · ${HAUNTS[room.scenario.id].name}`,
          lines,
          roll,
        });
        finishGame(room, "heroes", scenarioAction.winReason);
        mark(room);
        return;
      } else if (scenarioAction.kind === "traitor-hide") {
        lines.push(scenarioAction.successText);
        lines.push(...applyEffects(room, player, [{ type: "healLowest", amount: 1 }]));
        addLog(room, `${player.name} 隐入暗处，恢复了状态。`, "gold");
      } else if (scenarioAction.kind === "traitor-seal") {
        lines.push(scenarioAction.successText);
        setResult(room, {
          kind: "scenario",
          tone: "danger",
          title: scenarioAction.label,
          eyebrow: `${player.name} · ${HAUNTS[room.scenario.id].name}`,
          lines,
          roll,
        });
        finishGame(room, "traitor", scenarioAction.winReason);
        mark(room);
        return;
      }
    } else {
      lines.push(scenarioAction.failText);
      lines.push(
        ...applyEffects(room, player, [
          { type: "trait", trait: scenarioAction.failTrait, delta: -1 },
        ]),
      );
      addLog(room, `${player.name} 的剧本行动失败，${TRAITS[scenarioAction.failTrait].label} -1。`, "red");
    }
    setResult(room, {
      kind: "scenario",
      tone,
      title: scenarioAction.label,
      eyebrow: `${player.name} · ${HAUNTS[room.scenario.id].name}`,
      lines,
      roll,
    });
    if (!checkEnd(room)) advanceTurnIfDead(room);
  } else {
    throw new GameError("未知行动。");
  }
  if (!checkEnd(room)) advanceTurnIfDead(room);
  mark(room);
}

export function endTurn(room, playerId) {
  requireStarted(room);
  requireTurn(room, playerId);
  if (room.pending) throw new GameError("请先处理当前卡牌。");
  const fromIndex = room.activeIndex;
  let justTriggered = false;

  if (!room.haunt && room.drawnOmens.length > 0) {
    const faces = rollDice(room, 6);
    const total = sum(faces);
    const threshold = room.drawnOmens.length;
    addLog(room, `守夜骰：${faceText(faces)} = ${total}，预兆 ${threshold}。`);
    if (total < threshold) {
      advanceTurn(room, fromIndex, true);
      triggerHaunt(room, faces, total);
      justTriggered = true;
    }
  }
  if (!justTriggered) advanceTurn(room, fromIndex, false);
  mark(room);
}

export function resetToLobby(room, playerId) {
  if (room.phase !== "ended") throw new GameError("只有结算后才能再来一局。");
  requireHost(room, playerId);
  for (const player of room.players) {
    delete player.hero;
  }
  room.phase = "lobby";
  room.round = 0;
  room.turnNumber = 0;
  room.activeIndex = -1;
  room.activePlayerId = null;
  room.haunt = false;
  room.hauntRounds = 0;
  room.scenario = null;
  room.traitorId = null;
  room.heroProgress = 0;
  room.traitorProgress = 0;
  room.pending = null;
  room.result = null;
  room.lastResult = null;
  room.rooms = [];
  room.decks = null;
  room.drawnOmens = [];
  room.logs = [];
  addLog(room, "雾散了一瞬。请重新选择角色，准备下一局。", "gold");
  mark(room);
}

export function addChat(room, playerId, rawText) {
  const player = requirePlayer(room, playerId);
  const text = String(rawText ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, 240);
  if (!text) throw new GameError("消息不能为空。");
  room.chat.push({
    id: "c_" + randomBytes(5).toString("hex"),
    playerId,
    name: player.name,
    text,
    at: Date.now(),
  });
  if (room.chat.length > 80) room.chat.splice(0, room.chat.length - 80);
  mark(room);
}

export function getHints(room, playerId) {
  const empty = {
    isTurn: false,
    canMove: Object.fromEntries(DIR_ORDER.map((dir) => [dir, { ok: false, reason: "" }])),
    canSearch: false,
    canRest: false,
    canEndTurn: false,
    items: [],
    attackable: [],
    scenario: null,
    scenarioHint: "",
  };
  if (!["explore", "haunt"].includes(room.phase)) return empty;
  const player = room.players.find((item) => item.id === playerId);
  const isTurn = room.activePlayerId === playerId;
  if (!player?.hero) return empty;
  const hints = {
    ...empty,
    isTurn,
    items: player.hero.items.map((item, index) => ({
      index,
      usable:
        isTurn &&
        !room.actionUsed &&
        !room.pending &&
        Boolean(item.consumable) &&
        player.hero.traits[item.consumable.trait] < player.hero.maxTraits[item.consumable.trait],
    })),
  };
  if (!isTurn || room.pending || !player.hero.alive || room.phase === "ended") return hints;

  hints.canMove = Object.fromEntries(
    DIR_ORDER.map((dir) => {
      if (room.movePoints <= 0) return [dir, { ok: false, reason: "本回合移动步数已用完", explore: false }];
      const preview = previewMove(room, player, dir);
      return [dir, { ok: preview.ok, reason: preview.reason || "", explore: Boolean(preview.explore) }];
    }),
  );
  hints.canEndTurn = true;
  hints.canSearch = !room.actionUsed;
  hints.canRest = !room.actionUsed && hasWoundedTrait(player);
  if (room.haunt) {
    hints.attackable = room.players
      .filter(
        (other) =>
          other.id !== player.id &&
          other.hero?.alive &&
          areHostile(room, player, other) &&
          sameRoom(room, player, other),
      )
      .map((other) => other.id);
    if (!room.actionUsed) {
      const scenarioAction = getScenarioAction(room, player);
      if (scenarioAction) {
        hints.scenario = {
          label: scenarioAction.label,
          description: scenarioAction.description,
          trait: scenarioAction.trait,
          traitLabel: TRAITS[scenarioAction.trait].label,
          difficulty: scenarioAction.difficulty,
        };
      } else {
        hints.scenarioHint = scenarioHint(room, player);
      }
    }
  }
  return hints;
}

export function toPublicRoom(room, viewerId = null) {
  const copy = structuredClone(room);
  delete copy._rngState;
  delete copy._logSeq;
  delete copy._resultSeq;
  delete copy._roomSeq;
  for (const player of copy.players) delete player.token;
  copy.deckCounts = copy.decks
    ? Object.fromEntries(Object.entries(copy.decks).map(([key, cards]) => [key, cards.length]))
    : null;
  delete copy.decks;
  copy.you = {
    playerId: viewerId,
    isHost: viewerId === room.hostId,
    hints: viewerId ? getHints(room, viewerId) : null,
  };
  return copy;
}

function mark(room) {
  room.seq += 1;
  room.updatedAt = Date.now();
}

function requireLobby(room) {
  if (room.phase !== "lobby") throw new GameError("对局已经开始。");
}

function requireStarted(room) {
  if (!["explore", "haunt"].includes(room.phase)) {
    throw new GameError(room.phase === "ended" ? "本局已经结束。" : "对局尚未开始。");
  }
}

function requirePlayer(room, playerId) {
  const player = room.players.find((item) => item.id === playerId);
  if (!player) throw new GameError("你不在这个房间中。");
  return player;
}

function requireHost(room, playerId) {
  if (room.hostId !== playerId) throw new GameError("只有房主可以执行这个操作。");
}

function requireTurn(room, playerId) {
  if (room.activePlayerId !== playerId) throw new GameError("现在不是你的回合。");
}

function nextRandom(room) {
  room._rngState = (room._rngState + 0x6d2b79f5) >>> 0;
  let value = room._rngState;
  value = Math.imul(value ^ (value >>> 15), value | 1);
  value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
}

function randInt(room, max) {
  return Math.floor(nextRandom(room) * max);
}

function shuffle(room, source) {
  const array = [...source];
  for (let index = array.length - 1; index > 0; index -= 1) {
    const target = randInt(room, index + 1);
    [array[index], array[target]] = [array[target], array[index]];
  }
  return array;
}

function rollDice(room, count) {
  return Array.from({ length: Math.max(0, count) }, () => randInt(room, 3));
}

function sum(values) {
  return values.reduce((total, value) => total + value, 0);
}

function faceText(faces) {
  return `[${faces.join(" ")}]`;
}

function describeRoll(roll) {
  const bonus = roll.bonus ? `，道具 +${roll.bonus}` : "";
  return `${TRAITS[roll.trait].label}检定：${roll.dice} 枚骰${bonus}，${faceText(roll.faces)} = ${roll.total}（难度 ${roll.difficulty}）。`;
}

function rollCheck(room, player, trait, difficulty) {
  const bonus = player.hero.items.reduce(
    (total, item) => total + (item.bonus?.[trait] || 0),
    0,
  );
  const count = Math.max(1, player.hero.traits[trait] + bonus);
  const faces = rollDice(room, count);
  const total = sum(faces);
  return {
    trait,
    base: player.hero.traits[trait],
    bonus,
    dice: count,
    faces,
    total,
    difficulty,
    success: total >= difficulty,
  };
}

function applyEffects(room, player, effects) {
  const lines = [];
  for (const effect of effects || []) {
    if (!player.hero?.alive) break;
    if (effect.type === "trait") {
      lines.push(changeTrait(room, player, effect.trait, effect.delta));
    } else if (effect.type === "healLowest") {
      lines.push(healLowest(room, player, effect.amount || 1));
    } else if (effect.type === "drawItem") {
      for (let count = 0; count < (effect.count || 1); count += 1) {
        const item = giveRandomItem(room, player);
        lines.push(`${player.name} 获得道具「${item.name}」。`);
      }
    } else if (effect.type === "moveToStart") {
      const start = room.rooms.find((tile) => tile.defId === "foyer");
      player.hero.x = start.x;
      player.hero.y = start.y;
      player.hero.roomUid = start.uid;
      lines.push(`${player.name} 被无形的力量送回了门厅。`);
    }
  }
  return lines;
}

function changeTrait(room, player, trait, delta) {
  const before = player.hero.traits[trait];
  const floor = room.haunt ? 0 : 1;
  const after = Math.max(floor, Math.min(player.hero.maxTraits[trait], before + delta));
  player.hero.traits[trait] = after;
  const label = TRAITS[trait].label;
  if (delta < 0 && after === 0 && player.hero.alive) {
    player.hero.alive = false;
    room.pending = room.pending?.playerId === player.id ? null : room.pending;
    addLog(room, `${player.name} 的${label}归零，倒在了「${currentRoom(room, player).name}」。`, "red");
    return `${player.name} 的${label}降至 0，角色退场。`;
  }
  addLog(room, `${player.name} 的${label} ${before} → ${after}。`, delta < 0 ? "red" : "green");
  return `${player.name} 的${label} ${before} → ${after}。`;
}

function healedTraits(player) {
  const result = [];
  for (const [trait, max] of Object.entries(player.hero.maxTraits)) {
    const current = player.hero.traits[trait];
    if (current < max) result.push({ trait, current, gap: max - current });
  }
  return result;
}

function hasWoundedTrait(player) {
  return healedTraits(player).length > 0;
}

function healLowest(room, player, amount) {
  const options = healedTraits(player).sort(
    (left, right) => left.current - right.current || right.gap - left.gap,
  );
  if (!options.length) return `${player.name} 状态已满，没有属性需要恢复。`;
  const target = options[0].trait;
  return changeTrait(room, player, target, amount);
}

function drawFromDeck(room, kind) {
  if (kind === "room") {
    const id = room.decks.room.shift();
    return id || null;
  }
  if (!room.decks[kind] || room.decks[kind].length === 0) {
    const ids =
      kind === "event"
        ? EVENTS.map((item) => item.id)
        : kind === "item"
          ? ITEMS.map((item) => item.id)
          : OMENS.map((item) => item.id);
    room.decks[kind] = shuffle(room, ids);
  }
  return room.decks[kind].shift();
}

function giveRandomItem(room, player) {
  const id = drawFromDeck(room, "item");
  const item = structuredClone(ITEM_BY_ID.get(id));
  item.uid = "i_" + randomBytes(3).toString("hex");
  player.hero.items.push(item);
  addLog(room, `${player.name} 获得道具「${item.name}」。`, "green");
  return item;
}

function drawAndRecordOmen(room, player) {
  const id = drawFromDeck(room, "omen");
  const omen = structuredClone(OMEN_BY_ID.get(id));
  room.drawnOmens.push({
    ...omen,
    playerId: player.id,
    turnNumber: room.turnNumber,
  });
  addLog(room, `${player.name} 触动了预兆「${omen.name}」（总数 ${room.drawnOmens.length}）。`, "red");
  return omen;
}

function rotateMask(mask, steps) {
  return ((mask << steps) | (mask >> (4 - steps))) & 15;
}

function revealRoom(room, direction, x, y) {
  const id = drawFromDeck(room, "room");
  const template = ROOM_BY_ID.get(id);
  const opposite = DIRS[DIRS[direction].opposite];
  const rotations = shuffle(room, [0, 1, 2, 3]);
  const rotation = rotations.find((steps) => rotateMask(template.doors, steps) & opposite.bit) ?? 0;
  room._roomSeq += 1;
  const tile = {
    uid: `r_${room._roomSeq}`,
    defId: template.id,
    name: template.name,
    subtitle: template.subtitle,
    symbol: template.symbol,
    x,
    y,
    doors: rotateMask(template.doors, rotation),
  };
  room.rooms.push(tile);
  return tile;
}

function triggerRoomSymbol(room, player, tile) {
  if (tile.symbol === "item") {
    const item = giveRandomItem(room, player);
    setResult(room, {
      kind: "discovery",
      tone: "success",
      title: tile.name,
      eyebrow: `${player.name} · 发现道具`,
      lines: [`你在房间里找到「${item.name}」。`, item.description],
    });
  } else if (tile.symbol === "omen") {
    const omen = drawAndRecordOmen(room, player);
    setResult(room, {
      kind: "omen",
      tone: "danger",
      title: tile.name,
      eyebrow: `${player.name} · 预兆 ${room.drawnOmens.length}`,
      lines: [`你触碰了「${omen.name}」。`, omen.lore, "宅邸记住了这次打扰。结束回合时将进行守夜骰检定。"],
    });
  } else if (tile.symbol === "event") {
    const cardId = drawFromDeck(room, "event");
    const event = EVENT_BY_ID.get(cardId);
    room.pending = {
      playerId: player.id,
      cardId: event.id,
      title: event.title,
      flavor: event.flavor,
      choices: event.choices.map((choice) => ({
        id: choice.id,
        label: choice.label,
        check: { ...choice.check, traitLabel: TRAITS[choice.check.trait].label },
      })),
    };
    addLog(room, `${player.name} 触发了事件「${event.title}」。`, "gold");
  }
}

function previewMove(room, player, direction) {
  const dir = DIRS[direction];
  const current = getPlayerRoom(room, player);
  if (!(current.doors & dir.bit)) return { ok: false, reason: `这面墙没有通往${dir.label}的门` };
  const nx = current.x + dir.dx;
  const ny = current.y + dir.dy;
  if (!insideGrid(nx, ny)) return { ok: false, reason: "雾封住了宅邸边界" };
  const target = roomAt(room, nx, ny);
  if (target) {
    const opposite = DIRS[dir.opposite];
    if (!(target.doors & opposite.bit)) return { ok: false, reason: "两侧的门没有对齐" };
    return { ok: true, explore: false };
  }
  if (room.decks.room.length === 0) return { ok: false, reason: "没有新的房间牌" };
  return { ok: true, explore: true };
}

function insideGrid(x, y) {
  return x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE;
}

function roomAt(room, x, y) {
  return room.rooms.find((tile) => tile.x === x && tile.y === y);
}

function currentRoom(room, player) {
  return room.rooms.find((tile) => tile.uid === player.hero.roomUid) || roomAt(room, player.hero.x, player.hero.y);
}

function getPlayerRoom(room, player) {
  return currentRoom(room, player);
}

function sameRoom(room, left, right) {
  return left.hero.roomUid === right.hero.roomUid;
}

function areHostile(room, left, right) {
  if (!room.haunt || !room.traitorId) return false;
  return (left.id === room.traitorId) !== (right.id === room.traitorId);
}

function alivePlayers(room) {
  return room.players.filter((player) => player.hero?.alive);
}

function resetTurnResources(room, player) {
  room.movePoints = player.hero.traits.speed;
  room.actionUsed = false;
}

function nextLivingIndex(room, fromIndex) {
  const count = room.players.length;
  for (let step = 1; step <= count; step += 1) {
    const index = (fromIndex + step) % count;
    if (room.players[index].hero?.alive) return index;
  }
  return -1;
}

function advanceTurn(room, fromIndex, skipHauntRoundIncrement) {
  if (room.phase === "ended") return;
  const nextIndex = nextLivingIndex(room, fromIndex);
  if (nextIndex < 0) return;
  const wrapped = nextIndex <= fromIndex;
  room.activeIndex = nextIndex;
  room.activePlayerId = room.players[nextIndex].id;
  room.turnNumber += 1;
  if (wrapped) {
    room.round += 1;
    if (room.haunt && !skipHauntRoundIncrement) room.hauntRounds += 1;
  }
  resetTurnResources(room, room.players[nextIndex]);
  room.pending = null;
  if (room.haunt && room.scenario?.id === "bell" && room.hauntRounds > 6) {
    finishGame(room, "traitor", "丧钟敲满六轮，宅邸彻底沉入长夜。");
    return;
  }
  addLog(room, `轮到 ${room.players[nextIndex].name} 行动。`, "gold");
}

function advanceTurnIfDead(room) {
  if (room.phase === "ended") return;
  if (!room.players[room.activeIndex]?.hero?.alive) {
    advanceTurn(room, room.activeIndex, false);
  }
}

function triggerHaunt(room, faces, total) {
  const alive = alivePlayers(room);
  const traitor = alive[randInt(room, alive.length)];
  const scenario = HAUNTS[randInt(room, 2) === 0 ? "crimson" : "bell"];
  room.haunt = true;
  room.phase = "haunt";
  room.scenario = structuredClone(scenario);
  room.traitorId = traitor.id;
  room.hauntRounds = 1;
  room.heroProgress = 0;
  room.traitorProgress = 0;
  addLog(room, `守夜骰 ${total} 小于预兆 ${room.drawnOmens.length}。宅邸醒了。`, "red");
  addLog(room, `${traitor.name} 成为背叛者。剧本：${scenario.name}。`, "red");
  setResult(room, {
    kind: "haunt",
    tone: "danger",
    title: "宅邸醒了",
    eyebrow: `闹鬼阶段 · ${scenario.name}`,
    lines: [
      `守夜骰 ${faceText(faces)} = ${total}，低于预兆数 ${room.drawnOmens.length}。`,
      `${traitor.name} 成为背叛者。`,
      `英雄目标：${scenario.heroGoal}`,
      `背叛者目标：${scenario.traitorGoal}`,
      ...scenario.steps,
    ],
    roll: {
      trait: "sanity",
      base: 6,
      bonus: 0,
      dice: 6,
      faces,
      total,
      difficulty: room.drawnOmens.length,
      success: false,
    },
    haunt: {
      id: scenario.id,
      name: scenario.name,
      traitorId: traitor.id,
      traitorName: traitor.name,
    },
  });
}

function finishGame(room, winner, reason) {
  if (room.phase === "ended") return;
  room.phase = "ended";
  room.pending = null;
  room.result = {
    winner,
    reason,
    round: room.round || 1,
    turnNumber: room.turnNumber || 1,
    hauntRounds: room.hauntRounds || 0,
    scenario: room.scenario?.name || null,
  };
  const winnerText = winner === "heroes" ? "英雄守住了黎明" : "背叛者接管了长夜";
  setResult(room, {
    kind: "end",
    tone: winner === "heroes" ? "success" : "danger",
    title: winnerText,
    eyebrow: room.scenario?.name ? `${room.scenario.name} · 结算` : "对局结算",
    lines: [reason, "房主可以点击“再来一局”，保留座位重新选角。"],
    end: {
      winner,
      winnerText,
      reason,
      rounds: room.round || 1,
      turns: room.turnNumber || 1,
      hauntRounds: room.hauntRounds || 0,
    },
  });
  addLog(room, `${winnerText}：${reason}`, winner === "heroes" ? "green" : "red");
}

function checkEnd(room) {
  if (room.phase === "ended") return true;
  if (!room.haunt) return false;
  const traitor = room.players.find((player) => player.id === room.traitorId);
  const heroes = room.players.filter((player) => player.id !== room.traitorId);
  const traitorAlive = Boolean(traitor?.hero?.alive);
  const livingHeroes = heroes.filter((player) => player.hero?.alive);
  if (!traitorAlive) {
    finishGame(room, "heroes", "背叛者已经倒下，宅邸里的低语终于停息。");
    return true;
  }
  if (livingHeroes.length === 0) {
    finishGame(room, "traitor", "最后一名英雄也倒下了，再无人能阻止仪式。");
    return true;
  }
  if (room.scenario?.id === "crimson" && room.traitorProgress >= 3) {
    finishGame(room, "traitor", "第三道咒印闭合，宅邸记起了背叛者的名字。");
    return true;
  }
  return false;
}

function getScenarioAction(room, player) {
  if (!room.haunt || !room.scenario || !player.hero?.alive) return null;
  const tile = currentRoom(room, player);
  const isTraitor = player.id === room.traitorId;
  if (room.scenario.id === "crimson") {
    if (isTraitor) {
      if (tile.symbol !== "omen") return null;
      return {
        kind: "traitor-progress",
        label: "刻下咒印",
        description: "在预兆房间留下咒印；成功时背叛进度 +1。",
        trait: "knowledge",
        difficulty: 3,
        failText: "咒文在舌尖折断，墙缝里的低语反咬回来。",
        failTrait: "sanity",
      };
    }
    if (room.heroProgress < 3) {
      if (tile.symbol !== "omen") return null;
      return {
        kind: "hero-progress",
        label: "收集晨星",
        description: "从预兆房间取走一枚晨星；成功时英雄进度 +1。",
        trait: "knowledge",
        difficulty: 2,
        failText: "晨星在你掌心碎成冷光，刺得人睁不开眼。",
        failTrait: "sanity",
      };
    }
    if (tile.defId !== "foyer") return null;
    return {
      kind: "hero-seal",
      label: "完成封印",
      description: "带齐三枚晨星回到门厅，完成最后的封印。",
      trait: "knowledge",
      difficulty: 3,
      failText: "门厅的镜子同时碎裂，封印没能合拢。",
      failTrait: "sanity",
      successText: "三枚晨星在门厅合成一线白光，宅邸的呼吸骤然停止。",
      winReason: "英雄在门厅完成晨星封印，把宅邸重新锁回雾中。",
    };
  }
  if (isTraitor) {
    return {
      kind: "traitor-hide",
      label: "隐入暗处",
      description: "暂避锋芒；成功时恢复 1 点最低受损属性。",
      trait: "speed",
      difficulty: 2,
      failText: "暗处并不欢迎你，一道无形的拉力扯伤了肩膀。",
      failTrait: "might",
      successText: "你贴着墙影滑走，再出现时呼吸已经平稳。",
    };
  }
  if (room.heroProgress < 3) {
    if (tile.symbol !== "ritual") return null;
    return {
      kind: "hero-progress",
      label: "钉入镇魂钉",
      description: "在仪式房间加固封印；成功时英雄进度 +1。",
      trait: "knowledge",
      difficulty: 3,
      failText: "钉子弯折，钟楼方向传来一声只有你听见的闷响。",
      failTrait: "sanity",
    };
  }
  const traitor = room.players.find((item) => item.id === room.traitorId);
  if (!traitor?.hero?.alive || !sameRoom(room, player, traitor)) return null;
  return {
    kind: "hero-seal",
    label: "镇魂",
    description: "与背叛者同房并钉下最后一枚镇魂钉。",
    trait: "knowledge",
    difficulty: 4,
    failText: "最后一击偏了半寸，反震让你眼前发黑。",
    failTrait: "sanity",
    successText: "三枚镇魂钉同时震鸣，背叛者的影子被钉回脚下。",
    winReason: "英雄在背叛者面前完成了镇魂仪式，丧钟永远哑了下去。",
  };
}

function scenarioHint(room, player) {
  if (!room.haunt || !room.scenario) return "";
  const tile = currentRoom(room, player);
  const isTraitor = player.id === room.traitorId;
  if (room.scenario.id === "crimson") {
    if (isTraitor) return "咒印只能刻在带“预兆”符号的房间里。";
    if (room.heroProgress < 3) return "晨星只能在带“预兆”符号的房间里收集。";
    return "三枚晨星已经集齐，请回到门厅执行封印。";
  }
  if (isTraitor) return "现在无法隐入暗处。";
  if (room.heroProgress < 3) return "镇魂钉只能钉在带“仪式”符号的房间里。";
  const traitor = room.players.find((item) => item.id === room.traitorId);
  if (!traitor || !sameRoom(room, player, traitor)) return "三枚镇魂钉已经集齐，请找到背叛者并与其同房。";
  return "";
}

function setResult(room, result) {
  room._resultSeq += 1;
  room.lastResult = {
    seq: room._resultSeq,
    at: Date.now(),
    ...result,
  };
}

function addLog(room, text, tone = "neutral") {
  room._logSeq += 1;
  room.logs.push({
    id: `l_${room._logSeq}`,
    text,
    tone,
    at: Date.now(),
  });
  if (room.logs.length > 120) room.logs.splice(0, room.logs.length - 120);
}
