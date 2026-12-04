import type { Proposal } from "@shared/types";
import { api } from "../../lib/api";
import { Icon } from "../ui/Icon";
import { DecisionButtons } from "./DecisionButtons";

export function CommandCard({ sessionId, proposal }: { sessionId: string; proposal: Proposal }) {
  return (
    <div className="card" style={{ padding: 4 }}>
      <div className="row" style={{ gap: 10, padding: "6px 8px" }}>
        <Icon name="terminal" size={18} className="muted" />
        <span className="muted" style={{ fontSize: 13, flex: "none" }}>
          Команда
        </span>
        <code style={{ fontFamily: "var(--font-code)", fontSize: 12.5, overflowWrap: "anywhere" }}>{proposal.command}</code>
        <div className="grow" />
        {proposal.status !== "pending" && <span className="tag">{proposal.status === "accepted" ? "выполнена" : "отклонена"}</span>}
      </div>
      {proposal.output && <pre className="cmd-out">{proposal.output}</pre>}
      {proposal.status === "pending" && (
        <DecisionButtons
          acceptIcon="play_arrow"
          acceptLabel="Выполнить"
          rejectIcon="block"
          onAccept={() => void api.agent.resolve(sessionId, proposal.id, true)}
          onReject={() => void api.agent.resolve(sessionId, proposal.id, false)}
        />
      )}
    </div>
  );
}
