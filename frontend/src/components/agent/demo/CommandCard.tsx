import { Icon } from "@/components/ui/Icon";
import type { Decision } from "@/hooks/useAgentDemo";
import { DecisionButtons } from "./DecisionButtons";

type CommandCardProps = { command: string; decision?: Decision; onDecide: (decision: Decision) => void };

export function CommandCard({ command, decision, onDecide }: CommandCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-md bg-obsidian p-3 shadow-[inset_0_0_0_1px_var(--color-nebula)]">
      <p className="sg-label m-0 flex items-center gap-1.5 text-xs leading-4 text-moon">
        <Icon name="terminal" size={16} />
        Запуск команды
      </p>
      <code className="block rounded-xs bg-graphite px-2.5 py-2 font-code text-xs leading-4 text-silver">{command}</code>
      <DecisionButtons acceptLabel="Запустить" decision={decision} onDecide={onDecide} />
    </div>
  );
}
