import { Icon } from "@/components/ui/Icon";
import type { Decision } from "@/hooks/useAgentDemo";

type DecisionButtonsProps = {
  acceptLabel: string;
  decision?: Decision;
  onDecide: (decision: Decision) => void;
};

const BUTTON = "sg-label inline-flex h-8 items-center gap-1.5 rounded-sm border-0 px-3 text-xs leading-4";

export function DecisionButtons({ acceptLabel, decision, onDecide }: DecisionButtonsProps) {
  if (decision) {
    const accepted = decision === "accepted";
    return (
      <p className="sg-label m-0 flex items-center gap-1.5 text-xs leading-4 text-moon">
        <Icon name={accepted ? "check" : "close"} size={16} />
        {accepted ? "Принято" : "Отклонено"}
      </p>
    );
  }
  return (
    <div className="flex gap-2">
      <button type="button" className={`sg-primary ${BUTTON}`} onClick={() => onDecide("accepted")}>
        <Icon name="check" size={16} />
        {acceptLabel}
      </button>
      <button type="button" className={`sg-secondary ${BUTTON}`} onClick={() => onDecide("rejected")}>
        Отклонить
      </button>
    </div>
  );
}
