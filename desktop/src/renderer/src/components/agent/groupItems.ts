import type { AgentItem, Proposal } from "@shared/types";

export type EditsGroup = { type: "edits"; id: string; proposals: Proposal[] };
export type ThreadEntry = AgentItem | EditsGroup;

export function groupItems(items: AgentItem[]): ThreadEntry[] {
  const out: ThreadEntry[] = [];
  for (const item of items) {
    const last = out[out.length - 1];
    if (item.type === "proposal" && item.proposal.kind === "edit") {
      if (last?.type === "edits") last.proposals.push(item.proposal);
      else out.push({ type: "edits", id: item.id, proposals: [item.proposal] });
    } else out.push(item);
  }
  return out;
}
