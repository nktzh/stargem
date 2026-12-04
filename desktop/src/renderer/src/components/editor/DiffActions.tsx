import type { Proposal } from "@shared/types";
import { Icon } from "../ui/Icon";

export function DiffActions({ proposal, onResolve }: { proposal: Proposal; onResolve: (accept: boolean) => void }) {
  return (
    <div className="floating">
      <span className="row" style={{ gap: 6, padding: "0 8px 0 6px", fontSize: 13, color: "var(--moon)" }}>
        <Icon name="smart_toy" size={16} />
        Агент · {proposal.path}
      </span>
      {proposal.status === "pending" ? (
        <>
          <button className="btn primary sm" style={{ borderRadius: 8 }} onClick={() => onResolve(true)}>
            Принять
          </button>
          <button className="btn ghost sm" style={{ borderRadius: 8 }} onClick={() => onResolve(false)}>
            Отклонить <kbd className="muted">Esc</kbd>
          </button>
        </>
      ) : (
        <span className="tag">{proposal.status === "accepted" ? "Принято" : "Отклонено"}</span>
      )}
    </div>
  );
}
