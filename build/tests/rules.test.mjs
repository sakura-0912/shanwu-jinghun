import assert from "node:assert/strict";
import test from "node:test";
import {
  addChat,
  addPlayer,
  createLobby,
  endTurn,
  getHints,
  movePlayer,
  performAction,
  reconnectPlayer,
  resetToLobby,
  resolvePending,
  selectHero,
  setConnected,
  startGame,
  toPublicRoom,
} from "../app/engine.mjs";
import { HAUNTS, ITEMS } from "../app/content.mjs";

function twoPlayerRoom(seed = 12345) {
  const room = createLobby("TEST", "甲", seed);
  addPlayer(room, "乙");
  selectHero(room, room.players[0].id, "architect");
  selectHero(room, room.players[1].id, "reporter");
  startGame(room, room.hostId);
  return room;
}

test("房间、选角与开局", () => {
  const room = createLobby("ABCD", "甲", 101);
  const second = addPlayer(room, "乙");
  assert.equal(room.players.length, 2);
  selectHero(room, room.hostId, "architect");
  selectHero(room, second.id, "doctor");
  assert.throws(() => startGame(room, second.id), /只有房主/);
  startGame(room, room.hostId);
  assert.equal(room.phase, "explore");
  assert.equal(room.activePlayerId, room.hostId);
  assert.equal(room.players[0].hero.traits.speed, 3);
  assert.equal(room.movePoints, 3);
  assert.equal(room.rooms.length, 1);
  assert.equal(room.rooms[0].defId, "foyer");
});

test("重连令牌与公开状态脱敏", () => {
  const room = createLobby("ABCD", "甲", 202);
  const first = room.players[0];
  const token = first.token;
  setConnected(room, first.id, false);
  assert.equal(reconnectPlayer(room, first.id, token).connected, true);
  assert.throws(() => reconnectPlayer(room, first.id, "wrong"), /凭证/);
  const view = toPublicRoom(room, first.id);
  assert.equal(view.players[0].token, undefined);
  assert.equal(view._rngState, undefined);
  assert.equal(view.you.playerId, first.id);
  assert.equal(view.you.isHost, true);
});

test("翻出物品房并对齐入口", () => {
  const room = twoPlayerRoom();
  room.decks.room = ["kitchen", ...room.decks.room];
  movePlayer(room, room.hostId, "E");
  assert.equal(room.rooms.length, 2);
  const kitchen = room.rooms.find((tile) => tile.defId === "kitchen");
  assert.equal(kitchen.x, 3);
  assert.equal(kitchen.y, 2);
  assert.ok(kitchen.doors & 8, "厨房应有朝西门");
  assert.equal(room.players[0].hero.items.length, 1);
  assert.equal(room.movePoints, 2);
  assert.equal(room.pending, null);
  assert.equal(room.lastResult.kind, "discovery");
});

test("事件选择、检定、结算与日志", () => {
  const room = twoPlayerRoom(88);
  room.decks.room = ["gallery", ...room.decks.room];
  room.decks.event = ["whisper-wall", ...room.decks.event];
  room.players[0].hero.traits.knowledge = 12;
  room.players[0].hero.maxTraits.knowledge = 12;
  movePlayer(room, room.hostId, "W");
  assert.equal(room.pending?.cardId, "whisper-wall");
  assert.equal(room.lastResult, null);
  resolvePending(room, room.hostId, "knock");
  assert.equal(room.pending, null);
  assert.equal(room.lastResult.kind, "event");
  assert.equal(room.lastResult.tone, "success");
  assert.ok(room.players[0].hero.items.length >= 1);
  assert.ok(room.logs.some((entry) => entry.text.includes("墙里的低语")));
});

test("搜查、休整与消耗道具", () => {
  const room = twoPlayerRoom();
  const hero = room.players[0].hero;
  hero.traits.knowledge = 20;
  hero.maxTraits.knowledge = 20;
  const beforeItems = hero.items.length;
  performAction(room, room.hostId, { action: "search" });
  assert.equal(hero.items.length, beforeItems + 1);
  assert.equal(room.actionUsed, true);
  endTurn(room, room.hostId);

  room.players[1].hero.traits.sanity -= 1;
  const secondId = room.players[1].id;
  performAction(room, secondId, { action: "rest" });
  assert.equal(room.players[1].hero.traits.sanity, room.players[1].hero.maxTraits.sanity);
  endTurn(room, secondId);

  room.players[0].hero.traits.might = 1;
  const itemsBeforeUse = room.players[0].hero.items.length;
  room.players[0].hero.items.push({ ...ITEMS.find((item) => item.id === "bandage"), uid: "bandage-test" });
  const index = room.players[0].hero.items.length - 1;
  performAction(room, room.hostId, { action: "use_item", itemIndex: index });
  assert.equal(room.players[0].hero.traits.might, 3);
  assert.equal(room.players[0].hero.items.length, itemsBeforeUse);
});

test("结束回合切换玩家并重置移动与行动", () => {
  const room = twoPlayerRoom();
  movePlayer(room, room.hostId, "E");
  endTurn(room, room.hostId);
  assert.equal(room.activePlayerId, room.players[1].id);
  assert.equal(room.movePoints, room.players[1].hero.traits.speed);
  assert.equal(room.actionUsed, false);
  assert.equal(room.round, 1);
  endTurn(room, room.players[1].id);
  assert.equal(room.activePlayerId, room.players[0].id);
  assert.equal(room.round, 2);
});

test("移动步数耗尽后客户端提示不再提供可走方向", () => {
  const room = twoPlayerRoom();
  room.movePoints = 0;
  const hints = getHints(room, room.hostId);
  assert.ok(Object.values(hints.canMove).every((entry) => entry.ok === false));
  assert.ok(Object.values(hints.canMove).every((entry) => entry.reason.includes("用完")));
});

test("守夜骰触发闹鬼并公开身份与目标", () => {
  const room = twoPlayerRoom(7);
  room.drawnOmens = Array.from({ length: 99 }, (_, index) => ({ id: `o${index}`, name: "预兆" }));
  endTurn(room, room.hostId);
  assert.equal(room.haunt, true);
  assert.equal(room.phase, "haunt");
  assert.ok(room.traitorId);
  assert.ok(room.scenario);
  assert.equal(room.hauntRounds, 1);
  assert.equal(room.lastResult.kind, "haunt");
  assert.equal(room.activePlayerId, room.players[1].id);
});

test("猩红誓约：背叛者进度与英雄门厅封印", () => {
  const room = twoPlayerRoom(66);
  room.haunt = true;
  room.phase = "haunt";
  room.scenario = structuredClone(HAUNTS.crimson);
  room.traitorId = room.hostId;
  room.traitorProgress = 2;
  room.heroProgress = 0;
  room.activeIndex = 0;
  room.activePlayerId = room.hostId;
  room.actionUsed = false;
  room.rooms[0].symbol = "omen";
  room.players[0].hero.traits.knowledge = 20;
  room.players[0].hero.maxTraits.knowledge = 20;
  performAction(room, room.hostId, { action: "scenario" });
  assert.equal(room.phase, "ended");
  assert.equal(room.result.winner, "traitor");

  const second = twoPlayerRoom(67);
  second.haunt = true;
  second.phase = "haunt";
  second.scenario = structuredClone(HAUNTS.crimson);
  second.traitorId = second.hostId;
  second.heroProgress = 3;
  second.activeIndex = 1;
  second.activePlayerId = second.players[1].id;
  second.actionUsed = false;
  second.players[1].hero.traits.knowledge = 20;
  second.players[1].hero.maxTraits.knowledge = 20;
  performAction(second, second.players[1].id, { action: "scenario" });
  assert.equal(second.phase, "ended");
  assert.equal(second.result.winner, "heroes");
});

test("无声丧钟：第七个闹鬼回合开始前背叛者获胜", () => {
  const room = twoPlayerRoom(77);
  room.haunt = true;
  room.phase = "haunt";
  room.scenario = structuredClone(HAUNTS.bell);
  room.traitorId = room.players[1].id;
  room.hauntRounds = 6;
  room.activeIndex = 1;
  room.activePlayerId = room.players[1].id;
  endTurn(room, room.players[1].id);
  assert.equal(room.phase, "ended");
  assert.equal(room.result.winner, "traitor");
  assert.match(room.result.reason, /六轮/);
});

test("同房攻击、退场、胜负与重开", () => {
  const room = createLobby("ABCD", "甲", 909);
  addPlayer(room, "乙");
  addPlayer(room, "丙");
  ["architect", "reporter", "doctor"].forEach((heroId, index) => {
    selectHero(room, room.players[index].id, heroId);
  });
  startGame(room, room.hostId);
  room.haunt = true;
  room.phase = "haunt";
  room.scenario = structuredClone(HAUNTS.crimson);
  room.traitorId = room.players[0].id;
  room.activeIndex = 0;
  room.activePlayerId = room.players[0].id;
  room.actionUsed = false;
  room.players[0].hero.traits.might = 20;
  room.players[0].hero.maxTraits.might = 20;
  room.players[1].hero.traits.might = 1;
  const hints = getHints(room, room.hostId);
  assert.ok(hints.attackable.includes(room.players[1].id));
  performAction(room, room.hostId, { action: "attack", targetId: room.players[1].id });
  assert.equal(room.players[1].hero.alive, false);
  assert.equal(room.phase, "haunt");
  assert.equal(room.actionUsed, true);

  room.actionUsed = false;
  room.players[2].hero.traits.might = 1;
  performAction(room, room.hostId, { action: "attack", targetId: room.players[2].id });
  assert.equal(room.phase, "ended");
  assert.equal(room.result.winner, "traitor");
  assert.throws(() => resetToLobby(room, room.players[1].id), /只有房主/);
  resetToLobby(room, room.hostId);
  assert.equal(room.phase, "lobby");
  assert.equal(room.players.length, 3);
  assert.equal(room.players[0].hero, undefined);
  assert.equal(room.players[0].heroId, "architect");
});

test("聊天去控制字符并限制长度", () => {
  const room = createLobby("ABCD", "甲", 303);
  addChat(room, room.hostId, "\u0007你好\u0000" + "啊".repeat(300));
  assert.equal(room.chat.length, 1);
  assert.equal(room.chat[0].text.length, 240);
  assert.ok(room.chat[0].text.startsWith("你好"));
});
