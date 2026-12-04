import assert from "node:assert/strict";
import { test } from "node:test";
import { makeMatcher } from "../src/main/match.ts";

test("без учёта регистра по умолчанию", () => {
  const m = makeMatcher("Агент");
  assert.ok(m("const агент = 1"));
  assert.ok(m("АГЕНТ"));
  assert.ok(!m("агн"));
});

test("с учётом регистра", () => {
  const m = makeMatcher("Foo", { caseSensitive: true });
  assert.ok(m("let Foo"));
  assert.ok(!m("let foo"));
});

test("слово целиком: латиница, кириллица, подчёркивание", () => {
  const m = makeMatcher("user", { wholeWord: true });
  assert.ok(m("const user = 1"));
  assert.ok(m("users, user"), "второе вхождение — целое слово");
  assert.ok(!m("users"));
  assert.ok(!m("user_id"));
  assert.ok(makeMatcher("вход", { wholeWord: true })("Нужен вход."));
  assert.ok(!makeMatcher("вход", { wholeWord: true })("входить"));
});

test("спецсимволы не регулярные выражения", () => {
  assert.ok(makeMatcher("a.*b")("x a.*b y"));
  assert.ok(!makeMatcher("a.*b")("axxb"));
  assert.ok(makeMatcher("(")("f("));
});

test("пустой запрос ничего не находит", () => {
  assert.ok(!makeMatcher("")("что угодно"));
});
