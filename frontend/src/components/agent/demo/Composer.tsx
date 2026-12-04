import { Icon } from "@/components/ui/Icon";
import type { DemoStatus } from "@/hooks/useAgentDemo";
import { DEMO_TASK } from "./script";

const PLACEHOLDER: Record<DemoStatus, string> = {
  idle: "",
  running: "Агент работает…",
  waiting: "Агент ждёт вашего решения",
  done: "Задача выполнена",
  stopped: "Агент остановился",
};

type ComposerProps = { status: DemoStatus; onSend: () => void };

export function Composer({ status, onSend }: ComposerProps) {
  const idle = status === "idle";
  const finished = status === "done" || status === "stopped";
  return (
    <div className="flex-none p-3">
      <div className="flex items-end gap-2 rounded-lg bg-graphite p-2 pl-3 shadow-[inset_0_0_0_1px_var(--color-nebula)]">
        <p className={`m-0 min-h-8 flex-1 self-center py-1 text-sm leading-5 ${idle ? "text-silver" : "text-stardust"}`}>
          {idle ? DEMO_TASK : PLACEHOLDER[status]}
        </p>
        {(idle || finished) && (
          <button
            type="button"
            onClick={onSend}
            aria-label={idle ? "Отправить задачу" : "Повторить демо"}
            className="sg-primary inline-flex h-8 w-8 flex-none items-center justify-center rounded-sm border-0"
          >
            <Icon name={idle ? "arrow_upward" : "replay"} size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
