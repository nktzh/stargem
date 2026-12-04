import assert from "node:assert/strict";
import { test } from "node:test";
import { dirsOf, findRanges, fuzzyMatch, parseQuery, rankPaths, toRanges } from "../src/renderer/src/lib/fuzzy.ts";

const files = [
  "src/renderer/src/components/Workbench.tsx",
  "src/renderer/src/components/Explorer.tsx",
  "src/renderer/src/lib/fuzzy.ts",
  "src/main/workspace.ts",
  "README.md",
  "docs/readme-old.md",
  "tests/fuzzy.test.ts",
];

test("разбор запроса: слэши, номер строки, ./ в начале", () => {
  assert.deepEqual(parseQuery(String.raw`  src\main\index.ts  `), { text: "src/main/index.ts", line: undefined });
  assert.deepEqual(parseQuery("agent.ts:42"), { text: "agent.ts", line: 42 });
  assert.deepEqual(parseQuery("agent.ts:42:7"), { text: "agent.ts", line: 42 });
  assert.deepEqual(parseQuery("./src/a.ts"), { text: "src/a.ts", line: undefined });
  assert.equal(parseQuery(":12").line, undefined, "без имени файла номер строки не отделяется");
  assert.equal(parseQuery("x".repeat(500)).text.length, 200);
});

test("точное имя файла выше совпадения в пути", () => {
  const { hits } = rankPaths(files, "readme.md");
  assert.equal(hits[0].path, "README.md");
});

test("регистр не важен, начало имени важнее середины", () => {
  const { hits } = rankPaths(files, "fuzzy");
  assert.equal(hits[0].path, "src/renderer/src/lib/fuzzy.ts");
  assert.ok(hits.some((h) => h.path === "tests/fuzzy.test.ts"));
});

test("аббревиатура по началам слов", () => {
  const h = fuzzyMatch("src/renderer/src/components/Workbench.tsx", "wb");
  assert.ok(h);
  assert.deepEqual(h.positions.map((i) => h.path[i]), ["W", "b"]);
});

test("запрос с путём и подпоследовательность", () => {
  assert.equal(rankPaths(files, "main/work").hits[0].path, "src/main/workspace.ts");
  assert.ok(fuzzyMatch("src/main/workspace.ts", "smws"));
  assert.equal(fuzzyMatch("src/main/workspace.ts", "zzz"), null);
  assert.equal(fuzzyMatch("a.ts", "   "), null);
});

test("откат с границы слова, если иначе символы кончаются", () => {
  assert.ok(fuzzyMatch("abc-bar", "abc"));
  assert.ok(fuzzyMatch("xaybzc_b", "abc"));
});

test("спецсимволы регулярных выражений ищутся буквально", () => {
  assert.equal(fuzzyMatch("a(b).ts", "(b)")?.positions.length, 3);
  assert.ok(rankPaths(["a[1].ts", "a1.ts"], "[1]").hits.every((h) => h.path === "a[1].ts"));
});

test("лимит выдачи и общее число совпадений", () => {
  const many = Array.from({ length: 500 }, (_, i) => `src/file${i}.ts`);
  const r = rankPaths(many, "file", 100);
  assert.equal(r.hits.length, 100);
  assert.equal(r.total, 500);
});

test("папки из списка файлов", () => {
  assert.deepEqual(dirsOf(["a/b/c.ts", "a/b/d.ts", "a/e.ts", "f.ts"]).sort(), ["a", "a/b"]);
});

test("диапазоны подсветки", () => {
  assert.deepEqual(toRanges([0, 1, 2, 5, 7, 8]), [[0, 3], [5, 6], [7, 9]]);
  assert.deepEqual(findRanges("Foo foo fOo", "foo"), [[0, 3], [4, 7], [8, 11]]);
  assert.deepEqual(findRanges("Foo foo", "foo", { caseSensitive: true }), [[4, 7]]);
  assert.deepEqual(findRanges("user users user_id", "user", { wholeWord: true }), [[0, 4]]);
  assert.deepEqual(findRanges("aaaa", "aa"), [[0, 2], [2, 4]]);
  assert.deepEqual(findRanges("text", ""), []);
});
