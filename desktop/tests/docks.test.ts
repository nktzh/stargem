import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_DOCKS, dockAt, moveTo, panelAt, parseDocks } from "../src/renderer/src/lib/docks.ts";

test("перенос в занятое место меняет секции местами", () => {
  const d = moveTo(DEFAULT_DOCKS, "terminal", "left");
  assert.deepEqual(d, { explorer: "bottom", agent: "right", terminal: "left" });
  assert.equal(panelAt(d, "left"), "terminal");
});

test("перенос на своё место ничего не меняет", () => {
  assert.equal(moveTo(DEFAULT_DOCKS, "agent", "right"), DEFAULT_DOCKS);
});

test("сохранённая раскладка: только перестановка трёх мест", () => {
  assert.deepEqual(parseDocks('{"explorer":"right","agent":"left","terminal":"bottom"}'), {
    explorer: "right",
    agent: "left",
    terminal: "bottom",
  });
  assert.deepEqual(parseDocks('{"explorer":"left","agent":"left","terminal":"bottom"}'), DEFAULT_DOCKS);
  assert.deepEqual(parseDocks('{"explorer":"top"}'), DEFAULT_DOCKS);
  assert.deepEqual(parseDocks("не json"), DEFAULT_DOCKS);
  assert.deepEqual(parseDocks(null), DEFAULT_DOCKS);
});

test("место под курсором", () => {
  const area = { left: 100, top: 0, width: 1000, height: 800 };
  assert.equal(dockAt(area, 150, 400), "left");
  assert.equal(dockAt(area, 1050, 400), "right");
  assert.equal(dockAt(area, 600, 700), "bottom");
  assert.equal(dockAt(area, 600, 200), null);
  assert.equal(dockAt(area, 50, 400), null);
});
