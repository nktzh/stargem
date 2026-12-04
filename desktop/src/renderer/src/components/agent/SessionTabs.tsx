import type { AgentSession } from "@shared/types";
import { Icon } from "../ui/Icon";

const MIDDLE_BUTTON = 1;

type SessionTabsProps = {
  sessions: AgentSession[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
};

function SessionTab({ session, active, onSelect, onClose }: { session: AgentSession; active: boolean; onSelect: () => void; onClose: () => void }) {
  return (
    <div className="row" style={{ flex: "none" }}>
      <button
        role="tab"
        aria-selected={active}
        className={"ptab" + (active ? " is-active" : "")}
        style={{ textTransform: "none", letterSpacing: 0, paddingRight: 4 }}
        onClick={onSelect}
        onAuxClick={(e) => e.button === MIDDLE_BUTTON && onClose()}
      >
        {session.status !== "idle" && <span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--silver)" }} />}
        <span className="ellipsis" style={{ maxWidth: 160 }}>
          {session.title}
        </span>
        <span
          role="button"
          tabIndex={-1}
          aria-label={`Закрыть сессию ${session.title}`}
          className="row"
          style={{ marginLeft: 2, borderRadius: 4 }}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
        >
          <Icon name="close" size={16} />
        </span>
      </button>
    </div>
  );
}

export function SessionTabs({ sessions, activeId, onSelect, onClose }: SessionTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Сессии агентов"
      className="row"
      style={{ gap: 2, padding: "0 8px 8px", borderBottom: "1px solid var(--graphite)", overflowX: "auto", scrollbarWidth: "none" }}
    >
      {sessions.map((s) => (
        <SessionTab key={s.id} session={s} active={s.id === activeId} onSelect={() => onSelect(s.id)} onClose={() => onClose(s.id)} />
      ))}
    </div>
  );
}
