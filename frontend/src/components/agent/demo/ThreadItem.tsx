import type { Decision } from "@/hooks/useAgentDemo";
import { StreamingText } from "@/components/ui/StreamingText";
import { CommandCard } from "./CommandCard";
import { EditCard } from "./EditCard";
import type { DemoStep } from "./script";
import { ToolRow } from "./ToolRow";

type ThreadItemProps = {
  step: DemoStep;
  decision?: Decision;
  onDecide: (decision: Decision) => void;
};

export function ThreadItem({ step, decision, onDecide }: ThreadItemProps) {
  switch (step.kind) {
    case "user":
      return <p className="m-0 ml-8 self-end rounded-md bg-graphite px-3 py-2 text-sm leading-5 text-silver">{step.text}</p>;
    case "say":
    case "done":
      return (
        <p className="m-0 text-sm leading-5 text-silver">
          <StreamingText text={step.text} />
        </p>
      );
    case "tool":
      return <ToolRow icon={step.icon} tool={step.tool} target={step.target} result={step.result} />;
    case "edit":
      return <EditCard files={step.files} decision={decision} onDecide={onDecide} />;
    case "command":
      return <CommandCard command={step.command} decision={decision} onDecide={onDecide} />;
    case "plan":
      return null;
  }
}
