import type { AgentItem, PlanItem as PlanStep } from "@shared/types";
import { Icon } from "../ui/Icon";

type PlanEntry = Extract<AgentItem, { type: "plan" }>;

const STEP_ICON: Record<PlanStep["status"], string> = {
  done: "check_circle",
  in_progress: "progress_activity",
  pending: "radio_button_unchecked",
};

function stepClass(status: PlanStep["status"]): string {
  if (status === "done") return "plan-item done";
  return status === "in_progress" ? "plan-item now" : "plan-item";
}

export function PlanCard({ plan, active }: { plan: PlanEntry; active: boolean }) {
  const done = plan.items.filter((i) => i.status === "done").length;
  return (
    <div className="card" style={{ padding: 4 }}>
      <div className="row" style={{ justifyContent: "space-between", padding: "8px 8px 6px" }}>
        <span className="label" style={{ fontSize: 12 }}>
          План
        </span>
        <span className="mono muted" style={{ fontSize: 13 }}>
          {done} из {plan.items.length}
        </span>
      </div>
      {plan.items.map((step, k) => (
        <div key={k} className={stepClass(step.status)}>
          <Icon name={STEP_ICON[step.status]} size={18} className={step.status === "in_progress" && active ? "spin" : ""} />
          <span>{step.title}</span>
        </div>
      ))}
    </div>
  );
}
