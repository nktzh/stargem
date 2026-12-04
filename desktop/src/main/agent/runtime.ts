import { randomUUID } from "node:crypto";
import type { AgentEvent, AgentItem, AgentSession, Proposal } from "@shared/types";

export type ChatMessage =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string | null; tool_calls?: { id: string; type: "function"; function: { name: string; arguments: string } }[] }
  | { role: "tool"; tool_call_id: string; content: string };

export type Runtime = {
  session: AgentSession;
  messages: ChatMessage[];
  abort?: AbortController;
  approvals: Map<string, (accept: boolean) => void>;
};

const SNAPSHOT_DEBOUNCE_MS = 40;

const sessions = new Map<string, Runtime>();
let emitter: (e: AgentEvent) => void = () => undefined;
let toolsSupported: (modelId: string) => boolean = () => true;

export function init(emit: (e: AgentEvent) => void, supportsTools: (modelId: string) => boolean) {
  emitter = emit;
  toolsSupported = supportsTools;
}

export function emit(event: AgentEvent) {
  emitter(event);
}

export function supportsTools(modelId: string): boolean {
  return toolsSupported(modelId);
}

export function allSessions(): Runtime[] {
  return [...sessions.values()];
}

export function addSession(rt: Runtime) {
  sessions.set(rt.session.id, rt);
}

export function removeSession(id: string) {
  sessions.delete(id);
}

export function findSession(id: string): Runtime | undefined {
  return sessions.get(id);
}

export function getSession(id: string): Runtime {
  const rt = sessions.get(id);
  if (!rt) throw new Error("Сессия агента не найдена.");
  return rt;
}

export function snapshot(rt: Runtime) {
  emitter({ type: "session", session: structuredClone(rt.session) });
}

let pendingEmit = new Set<Runtime>();
let emitTimer: NodeJS.Timeout | undefined;

export function snapshotSoon(rt: Runtime) {
  pendingEmit.add(rt);
  emitTimer ??= setTimeout(() => {
    emitTimer = undefined;
    const list = pendingEmit;
    pendingEmit = new Set();
    list.forEach(snapshot);
  }, SNAPSHOT_DEBOUNCE_MS);
}

export function push<T extends AgentItem>(rt: Runtime, item: T): T {
  rt.session.items.push(item);
  snapshot(rt);
  return item;
}

export function pushError(rt: Runtime, text: string, code?: string) {
  push(rt, { id: randomUUID(), type: "error", text, ...(code ? { code } : {}) });
}

export function setProposal(rt: Runtime, proposalId: string, patch: Partial<Proposal>) {
  for (const item of rt.session.items) {
    if (item.type === "proposal" && item.proposal.id === proposalId) Object.assign(item.proposal, patch);
  }
}
