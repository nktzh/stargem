import assert from "node:assert/strict";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { lineStats, resolveInside, toRel } from "../src/main/paths.ts";

const root = resolve("/tmp/project");

test("пути внутри проекта", () => {
  assert.equal(resolveInside(root, "src/a.ts"), join(root, "src", "a.ts"));
  assert.equal(resolveInside(root, ""), root);
  assert.equal(resolveInside(root, "/src/a.ts"), join(root, "src", "a.ts"));
  assert.equal(resolveInside(root, "src\\b.ts"), join(root, "src", "b.ts"));
  assert.equal(toRel(root, join(root, "src", "a.ts")), "src/a.ts");
});

test("выход за корень запрещён", () => {
  assert.throws(() => resolveInside(root, "../secret"));
  assert.throws(() => resolveInside(root, "src/../../secret"));
  assert.throws(() => resolveInside(root, "C:/Windows/system.ini"));
});

test("подсчёт добавленных и удалённых строк", () => {
  assert.deepEqual(lineStats("a\nb\nc", "a\nB\nc\nd"), { added: 2, removed: 1 });
  assert.deepEqual(lineStats("", "x\ny"), { added: 2, removed: 0 });
  assert.deepEqual(lineStats("same", "same"), { added: 0, removed: 0 });
});
