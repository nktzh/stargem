import { randomUUID } from "node:crypto";
import type { AgentItem } from "@shared/types";
import { ServiceError, maybeAuthed, readJson } from "../auth";
import { config } from "../config";
import { SseParser, ToolCallAccumulator, type ToolCall } from "../stream";
import { MAX_STEPS, MAX_TOOL_OUTPUT } from "./limits";
import { systemPrompt } from "./prompt";
import { emit, push, pushError, snapshot, snapshotSoon, supportsTools, type ChatMessage, type Runtime } from "./runtime";
import { runTool } from "./toolRunner";
import { TOOLS } from "./tools";

type Turn = { content: string; calls: ToolCall[] };
type AssistantItem = Extract<AgentItem, { type: "assistant" }>;
type UsageSummary = { charged: number; total_tokens: number; balance: number; free: boolean; estimated: boolean; model: string };

function requestBody(rt: Runtime) {
  const withTools = supportsTools(rt.session.modelId);
  return {
    model: rt.session.modelId,
    messages: [{ role: "system", content: systemPrompt(withTools) }, ...rt.messages],
    stream: true,
    ...(withTools ? { tools: TOOLS, tool_choice: "auto" } : {}),
  };
}

function assistantMessage(turn: Turn): ChatMessage {
  const toolCalls = turn.calls.map((c) => ({ id: c.id, type: "function" as const, function: { name: c.name, arguments: c.arguments || "{}" } }));
  return { role: "assistant", content: turn.content || null, ...(toolCalls.length ? { tool_calls: toolCalls } : {}) };
}

function onSummary(rt: Runtime, s: UsageSummary) {
  rt.session.tokensUsed += s.total_tokens ?? 0;
  if (!s.free) emit({ type: "balance", modelId: s.model, balance: s.balance });
}

function applyEvent(rt: Runtime, item: AssistantItem, calls: ToolCallAccumulator, event: string | undefined, data: string) {
  if (data === "[DONE]") return;
  let payload: any;
  try {
    payload = JSON.parse(data);
  } catch {
    return;
  }
  if (event === "stargem") return onSummary(rt, payload);
  if (event === "error") return pushError(rt, payload?.error?.message ?? "Ошибка потока.");
  const delta = payload?.choices?.[0]?.delta;
  if (!delta) return;
  if (typeof delta.content === "string") item.text += delta.content;
  if (typeof delta.reasoning_content === "string") item.reasoning += delta.reasoning_content;
  calls.add(delta.tool_calls);
  snapshotSoon(rt);
}

async function readStream(rt: Runtime, body: ReadableStream<Uint8Array>, item: AssistantItem): Promise<ToolCall[]> {
  const parser = new SseParser();
  const calls = new ToolCallAccumulator();
  const decoder = new TextDecoder();
  const reader = body.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      for (const ev of parser.feed(decoder.decode(value, { stream: true }))) applyEvent(rt, item, calls, ev.event, ev.data);
    }
  } finally {
    item.streaming = false;
  }
  return calls.result();
}

async function streamTurn(rt: Runtime): Promise<Turn | null> {
  const res = await maybeAuthed(`${config.aiUrl}/v1/ai/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(requestBody(rt)),
    signal: rt.abort!.signal,
  });
  if (!res.ok || !res.body) {
    await readJson(res);
    return null;
  }

  const item = push(rt, { id: randomUUID(), type: "assistant", text: "", reasoning: "", streaming: true }) as AssistantItem;
  const calls = await readStream(rt, res.body, item);
  if (!item.text.trim() && !item.reasoning.trim()) {
    rt.session.items = rt.session.items.filter((i) => i !== item);
  }
  snapshot(rt);
  return { content: item.text, calls };
}

async function runCalls(rt: Runtime, calls: ToolCall[]) {
  for (const call of calls) {
    if (rt.abort!.signal.aborted) break;
    const result = await runTool(rt, call);
    rt.messages.push({ role: "tool", tool_call_id: call.id, content: result.slice(0, MAX_TOOL_OUTPUT) });
  }
}

function finish(rt: Runtime) {
  for (const item of rt.session.items) if (item.type === "assistant") item.streaming = false;
  rt.session.status = "idle";
  rt.abort = undefined;
  snapshot(rt);
}

export async function run(rt: Runtime) {
  rt.session.status = "running";
  rt.abort = new AbortController();
  snapshot(rt);
  try {
    for (let step = 0; step < MAX_STEPS; step++) {
      const turn = await streamTurn(rt);
      if (!turn) break;
      rt.messages.push(assistantMessage(turn));
      if (!turn.calls.length) break;
      await runCalls(rt, turn.calls);
      if (rt.abort.signal.aborted) break;
      if (step === MAX_STEPS - 1) pushError(rt, `Агент остановлен после ${MAX_STEPS} шагов.`);
    }
  } catch (e) {
    if (!rt.abort.signal.aborted) {
      const err = e as ServiceError;
      pushError(rt, err.message || String(e), err.code);
    }
  } finally {
    finish(rt);
  }
}
