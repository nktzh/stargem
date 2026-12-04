import assert from "node:assert/strict";
import { test } from "node:test";
import { SseParser, ToolCallAccumulator, applyEdit, parseArgs } from "../src/main/stream.ts";

test("SSE: события собираются из кусков, разделённых где угодно", () => {
  const p = new SseParser();
  const text = 'data: {"a":1}\n\nevent: stargem\ndata: {"charged":42}\n\ndata: [DONE]\n\n';
  const events = [];
  for (let i = 0; i < text.length; i += 7) events.push(...p.feed(text.slice(i, i + 7)));
  assert.deepEqual(events, [
    { event: "message", data: '{"a":1}' },
    { event: "stargem", data: '{"charged":42}' },
    { event: "message", data: "[DONE]" },
  ]);
});

test("SSE: CRLF и комментарии", () => {
  const p = new SseParser();
  assert.deepEqual(p.feed(": keep-alive\r\ndata: x\r\n\r\n"), [{ event: "message", data: "x" }]);
});

test("tool_calls: имя и аргументы склеиваются по index", () => {
  const acc = new ToolCallAccumulator();
  acc.add([{ index: 0, id: "c1", function: { name: "read_", arguments: '{"pa' } }]);
  acc.add([{ index: 0, function: { name: "file", arguments: 'th":"a.ts"}' } }]);
  acc.add([{ index: 1, function: { name: "search", arguments: "" } }]);
  const calls = acc.result();
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[0], { id: "c1", name: "read_file", arguments: '{"path":"a.ts"}' });
  assert.equal(calls[1].id, "call_1");
  assert.deepEqual(parseArgs(calls[0].arguments), { path: "a.ts" });
  assert.deepEqual(parseArgs("не json"), {});
});

test("applyEdit: ровно одно вхождение", () => {
  assert.deepEqual(applyEdit("a b c", "b", "B"), { ok: true, result: "a B c" });
  assert.equal(applyEdit("a b b", "b", "B").ok, false);
  assert.equal(applyEdit("a", "x", "y").ok, false);
  assert.equal(applyEdit("a", "", "y").ok, false);
});
