import type { Proposal } from "@shared/types";
import { api } from "../../lib/api";
import { basename, plural } from "../../lib/format";
import { Icon } from "../ui/Icon";
import { DecisionButtons } from "./DecisionButtons";

type EditsCardProps = { sessionId: string; proposals: Proposal[]; onOpenDiff: (p: Proposal) => void };

function sum(proposals: Proposal[], key: "added" | "removed"): number {
  return proposals.reduce((s, p) => s + (p[key] ?? 0), 0);
}

function EditRow({ proposal, onOpen }: { proposal: Proposal; onOpen: () => void }) {
  return (
    <button className="plan-item" style={{ color: "var(--silver)", width: "100%" }} onClick={onOpen} title="Открыть дифф">
      <Icon name="code" size={16} className="muted" />
      <span className="ellipsis">{basename(proposal.path ?? "")}</span>
      <div className="grow" />
      {proposal.status !== "pending" && <span className="tag">{proposal.status === "accepted" ? "принято" : "отклонено"}</span>}
      <span className="mono">+{proposal.added ?? 0}</span>
      <span className="mono muted">−{proposal.removed ?? 0}</span>
    </button>
  );
}

export function EditsCard({ sessionId, proposals, onOpenDiff }: EditsCardProps) {
  const pending = proposals.filter((p) => p.status === "pending");
  const n = proposals.length;

  return (
    <div className="card" style={{ padding: 4 }}>
      <div className="row" style={{ gap: 8, padding: "8px 8px 6px" }}>
        <Icon name="edit_document" size={18} className="muted" />
        <span style={{ fontSize: 13 }}>
          {pending.length ? "Предложено" : "Изменено"} {n} {plural(n, "файл", "файла", "файлов")}
        </span>
        <span className="mono" style={{ fontSize: 13 }}>
          +{sum(proposals, "added")}
        </span>
        <span className="mono muted" style={{ fontSize: 13 }}>
          −{sum(proposals, "removed")}
        </span>
        <div className="grow" />
        <button className="mono" style={{ fontSize: 13, paddingRight: 4 }} onClick={() => onOpenDiff(pending[0] ?? proposals[0])}>
          Открыть дифф
        </button>
      </div>
      {proposals.map((p) => (
        <EditRow key={p.id} proposal={p} onOpen={() => onOpenDiff(p)} />
      ))}
      {pending.length > 0 && (
        <DecisionButtons
          acceptIcon="done_all"
          acceptLabel={pending.length > 1 ? "Принять все" : "Принять"}
          rejectIcon="undo"
          onAccept={() => void api.agent.resolveAll(sessionId, true)}
          onReject={() => void api.agent.resolveAll(sessionId, false)}
        />
      )}
    </div>
  );
}
