import { randomUUID } from "node:crypto";
import type { Proposal } from "@shared/types";
import { lineStats } from "../paths";
import * as ws from "../workspace";
import { MAX_TOOL_OUTPUT } from "./limits";
import { push, setProposal, snapshot, type Runtime } from "./runtime";
import { runShell } from "./shell";

type Draft = Omit<Proposal, "id" | "status">;

function waitForDecision(rt: Runtime, proposalId: string): Promise<boolean> {
  return new Promise<boolean>((done) => rt.approvals.set(proposalId, done));
}

function rejectionMessage(p: Draft): string {
  return p.kind === "edit" ? `Пользователь отклонил правку ${p.path}.` : `Пользователь отклонил команду: ${p.command}`;
}

async function applyEdit(rt: Runtime, id: string, p: Draft): Promise<string> {
  await ws.write(p.path!, p.after ?? "");
  setProposal(rt, id, { status: "accepted" });
  snapshot(rt);
  return `Правка применена: ${p.path}.`;
}

async function runCommand(rt: Runtime, id: string, p: Draft): Promise<string> {
  setProposal(rt, id, { status: "accepted", output: "Выполняется…" });
  snapshot(rt);
  const { code, output } = await runShell(p.command!, rt.abort?.signal);
  setProposal(rt, id, { output: output || "(нет вывода)" });
  snapshot(rt);
  return `Код выхода: ${code}\n${output.slice(-MAX_TOOL_OUTPUT)}`;
}

export async function propose(rt: Runtime, p: Draft): Promise<string> {
  const proposal: Proposal = { ...p, id: randomUUID(), status: "pending" };
  if (p.kind === "edit") Object.assign(proposal, lineStats(p.before ?? "", p.after ?? ""));
  push(rt, { id: proposal.id, type: "proposal", proposal });
  rt.session.status = "waiting_approval";
  snapshot(rt);

  const accept = await waitForDecision(rt, proposal.id);
  rt.approvals.delete(proposal.id);
  if (!rt.approvals.size) rt.session.status = "running";

  if (!accept) {
    setProposal(rt, proposal.id, { status: "rejected" });
    snapshot(rt);
    return rejectionMessage(p);
  }
  return p.kind === "edit" ? applyEdit(rt, proposal.id, p) : runCommand(rt, proposal.id, p);
}
