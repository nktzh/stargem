import { useMemo } from "react";
import type { AgentSession, AiModel, Proposal } from "@shared/types";
import { Icon } from "../ui/Icon";
import { AssistantMessage } from "./AssistantMessage";
import { CommandCard } from "./CommandCard";
import { EditsCard } from "./EditsCard";
import { ErrorMessage } from "./ErrorMessage";
import { groupItems, type ThreadEntry } from "./groupItems";
import { PlanCard } from "./PlanCard";
import { ToolCall } from "./ToolCall";
import { UserMessage } from "./UserMessage";

type ThreadProps = {
  session: AgentSession;
  model: AiModel | null;
  onOpenDiff: (p: Proposal) => void;
  onOpenFile: (path: string) => void;
  onOpenMarket: () => void;
  onSignIn: () => void;
};

function WorkingIndicator() {
  return (
    <div className="row muted" style={{ gap: 6, fontSize: 13 }} role="status">
      <Icon name="progress_activity" size={16} className="spin" />
      Агент работает…
    </div>
  );
}

function Entry({ entry, props }: { entry: ThreadEntry; props: ThreadProps }) {
  const { session } = props;
  switch (entry.type) {
    case "user":
      return <UserMessage text={entry.text} files={entry.files} />;
    case "assistant":
      return <AssistantMessage text={entry.text} reasoning={entry.reasoning} streaming={entry.streaming} model={props.model} />;
    case "tool":
      return <ToolCall item={entry} onOpenFile={props.onOpenFile} />;
    case "plan":
      return <PlanCard plan={entry} active={session.status !== "idle"} />;
    case "edits":
      return <EditsCard sessionId={session.id} proposals={entry.proposals} onOpenDiff={props.onOpenDiff} />;
    case "proposal":
      return <CommandCard sessionId={session.id} proposal={entry.proposal} />;
    case "error":
      return <ErrorMessage item={entry} onSignIn={props.onSignIn} onOpenMarket={props.onOpenMarket} />;
    default:
      return null;
  }
}

export function Thread(props: ThreadProps) {
  const { session } = props;
  const entries = useMemo(() => groupItems(session.items), [session.items]);
  const streaming = session.items.some((i) => i.type === "assistant" && i.streaming);

  return (
    <>
      {entries.map((entry) => (
        <Entry key={entry.id} entry={entry} props={props} />
      ))}
      {session.status === "running" && !streaming && <WorkingIndicator />}
    </>
  );
}
