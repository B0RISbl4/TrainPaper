import assert from "node:assert/strict";
import test from "node:test";
import { mockBoard } from "./mock-board.js";
import { pickCurrent } from "./trains.js";
import { RzdBoard } from "../rail/sources/rzd-board.js";

const now = Date.UTC(2026, 11, 30, 11, 48, 30);
const station = { id: 1146, name: "Тверь" };
const catalog = { types: {
  express: { name: "Экспресс", mock: { number: "7511", type: "suburban" } },
  added: { consist: ["trains/loco-ep"] },
} };

test("Тестовый рейс подходит под фильтр и привязан к выбранной станции", () => {
  for (const filter of ["all", "arrivals", "departures"]) {
    const board = mockBoard(catalog, "express", station, filter, now);
    const item = pickCurrent(board.trains, now, filter);
    assert.equal(board.mockName, "Экспресс");
    assert.equal(item.train.number, "7511");
    assert.equal(item.train.type, "suburban");
    assert.equal(item.phase, filter === "departures" ? "boarding" : "arrived");
    assert.equal(item.train[filter === "departures" ? "from" : "to"], station.name);
    assert.notEqual(item.train.from, item.train.to);
  }
});

test("Новый состав без mock и правил сразу доступен и имеет приоритет над force", () => {
  const source = new RzdBoard({}, { force: "fpk-long" });
  const removed = [];
  source.schedule = { refresh() {}, manager: { remove: id => removed.push(id) } };
  const show = (id, time = now) => {
    const board = mockBoard(catalog, id, station, "all", time);
    source.setBoard(pickCurrent(board.trains, time, "all"), { instant: true });
    return source.rows[0];
  };
  const first = show("express");
  const next = show("added");
  assert.equal(next.consist, "added");
  assert.equal(next.enter, "standing");
  assert.equal(next.depart, null);
  assert.equal(show("added", now + 3600000).id, next.id);
  assert.deepEqual(removed, [first.id]);
  source.setBoard(null, { instant: true });
  assert.deepEqual(removed, [first.id, next.id]);
  assert.deepEqual(source.rows, []);
});

test("Неизвестный состав не подменяется поездом по умолчанию", () => {
  for (const id of ["unknown", "constructor", "__proto__"]) {
    assert.throws(() => mockBoard(catalog, id, station, "all", now), /Неизвестный состав/);
  }
});

test("При смене мока во время повтора освобождаются и очередь, и путь", () => {
  const removed = [];
  const source = new RzdBoard({ engine: { events: { emit() {} } } });
  source.schedule = { refresh() {}, manager: { remove: id => removed.push(id) } };
  const item = id => pickCurrent(mockBoard(catalog, id, station, "all", now).trains, now);
  source.setBoard(item("express"));
  const standing = source.rows[0].id;
  source.shownId = standing;
  source.shown = source.current;
  source.replay();
  const queued = source.rows[0].id;
  assert.notEqual(standing, queued);
  source.setBoard(item("added"));
  assert.deepEqual(removed, [queued, standing]);
  assert.equal(source.rows[0].enter, "standing");
  assert.equal(source.shown, null);
});
