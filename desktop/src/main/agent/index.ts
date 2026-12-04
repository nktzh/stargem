import { randomUUID } from "node:crypto";
import type { AgentSession } from "@shared/types";
import { readJson } from "../auth";
import { config } from "../config";
import * as ws from "../workspace";
import { MAX_ATTACHMENT, MAX_TITLE } from "./limits";
import { run } from "./loop";
import {
  addSession,
  allSessions,
  findSession,
  getSession,
  push,
  removeSession,
  setProposal,
  snapshot,
  type Runtime,
} from "./runtime";

export { init } from "./runtime";

function titleFrom(text: string): string {
  return text.length > MAX_TITLE ? text.slice(0, MAX_TITLE - 1) + "…" : text;
}

async function attachFiles(files: string[]): Promise<string> {
  const parts: string[] = [];
  for (const f of files) {
    try {
      const body = await ws.read(f);
      parts.push(`--- ${f} ---\n${body.slice(0, MAX_ATTACHMENT)}`);
    } catch (e) {
      parts.push(`--- ${f} --- (не прочитан: ${(e as Error).message})`);
    }
  }
  return `\n\nПрикреплённые файлы:\n${parts.join("\n\n")}`;
}

export function list(): AgentSession[] {
  return allSessions().map((r) => structuredClone(r.session));
}

export function create(modelId: string): AgentSession {
  const rt: Runtime = {
    session: { id: randomUUID(), title: "Новый агент", modelId, status: "idle", items: [], tokensUsed: 0 },
    messages: [],
    approvals: new Map(),
  };
  addSession(rt);
  return structuredClone(rt.session);
}

export function setModel(id: string, modelId: string) {
  const rt = getSession(id);
  rt.session.modelId = modelId;
  snapshot(rt);
}

export function close(id: string) {
  stop(id);
  removeSession(id);
}

export function stop(id: string) {
  const rt = findSession(id);
  if (!rt) return;
  rt.abort?.abort();
  for (const [pid, resolveProposal] of rt.approvals) {
    setProposal(rt, pid, { status: "rejected" });
    resolveProposal(false);
  }
  rt.approvals.clear();
}

export function resolve(id: string, proposalId: string, accept: boolean) {
  getSession(id).approvals.get(proposalId)?.(accept);
}

export function resolveAll(id: string, accept: boolean) {
  for (const r of [...getSession(id).approvals.values()]) r(accept);
}

export async function send(id: string, text: string, files: string[]) {
  const rt = getSession(id);
  if (rt.session.status !== "idle") throw new Error("Агент уже работает. Остановите его или дождитесь ответа.");
  const trimmed = text.trim();
  if (!trimmed) return;
  if (rt.session.items.length === 0) rt.session.title = titleFrom(trimmed);

  const attachments = files.length && ws.current() ? await attachFiles(files) : "";
  rt.messages.push({ role: "user", content: trimmed + attachments });
  push(rt, { id: randomUUID(), type: "user", text: trimmed, files });
  void run(rt);
}

export async function fetchModels() {
  return readJson<{ id: string; tools: boolean }[]>(await fetch(`${config.aiUrl}/v1/ai/models`));
}
