import type { AgentSession, AiModel, Proposal } from "@shared/types";
import { AgentHeader } from "./AgentHeader";
import { Composer } from "./Composer";
import { SessionTabs } from "./SessionTabs";
import { Thread } from "./Thread";
import { ThreadEmpty } from "./ThreadEmpty";
import { useStickyScroll } from "./useStickyScroll";

type AgentPanelProps = {
  guest: boolean;
  onSignIn: () => void;
  sessions: AgentSession[];
  activeId: string | null;
  models: AiModel[];
  balances: Record<string, number>;
  activeFile: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onCloseSession: (id: string) => void;
  onClosePanel: () => void;
  onOpenDiff: (sessionId: string, p: Proposal) => void;
  onOpenFile: (path: string) => void;
  onOpenMarket: (modelId?: string) => void;
};

export function AgentPanel(props: AgentPanelProps) {
  const { sessions, activeId, models, onOpenMarket } = props;
  const session = sessions.find((s) => s.id === activeId) ?? null;
  const model = models.find((m) => m.id === session?.modelId) ?? null;
  const thread = useStickyScroll(session);

  return (
    <aside className="panel" aria-label="Агент">
      <AgentHeader count={sessions.length} onNew={props.onNew} onClose={props.onClosePanel} />
      <SessionTabs sessions={sessions} activeId={activeId} onSelect={props.onSelect} onClose={props.onCloseSession} />

      <div className="thread" ref={thread.ref} onScroll={thread.onScroll}>
        {!session || session.items.length === 0 ? (
          <ThreadEmpty />
        ) : (
          <Thread
            session={session}
            model={model}
            onOpenDiff={(p) => props.onOpenDiff(session.id, p)}
            onOpenFile={props.onOpenFile}
            onOpenMarket={() => onOpenMarket(session.modelId)}
            onSignIn={props.onSignIn}
          />
        )}
      </div>

      <Composer
        guest={props.guest}
        session={session}
        model={model}
        models={models}
        balances={props.balances}
        activeFile={props.activeFile}
        onSignIn={props.onSignIn}
        onOpenMarket={() => onOpenMarket()}
      />
    </aside>
  );
}
