import { Icon } from "@/components/ui/Icon";
import type { PlanItem, PlanStatus } from "./script";

const STATUS_ICON: Record<PlanStatus, string> = {
  pending: "radio_button_unchecked",
  in_progress: "progress_activity",
  done: "check_circle",
};

function PlanRow({ item }: { item: PlanItem }) {
  const done = item.status === "done";
  return (
    <li className={`flex items-center gap-2 text-sm leading-5 ${done ? "text-stardust line-through" : item.status === "in_progress" ? "text-silver" : "text-moon"}`}>
      <Icon name={STATUS_ICON[item.status]} size={16} className={item.status === "in_progress" ? "sg-spin" : ""} />
      {item.title}
    </li>
  );
}

export function PlanCard({ items }: { items: PlanItem[] }) {
  const done = items.filter((item) => item.status === "done").length;
  return (
    <section aria-label="План задачи" className="flex flex-col gap-2 rounded-md bg-obsidian px-3 py-2.5 shadow-[inset_0_0_0_1px_var(--color-nebula)]">
      <div className="sg-label flex justify-between text-xs leading-4 text-moon">
        <span>План</span>
        <span className="tabular-nums">
          {done} / {items.length}
        </span>
      </div>
      <ol className="m-0 flex list-none flex-col gap-1.5 p-0">
        {items.map((item) => (
          <PlanRow key={item.title} item={item} />
        ))}
      </ol>
    </section>
  );
}
