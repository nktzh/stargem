import { TerminalHeader } from "./TerminalHeader";
import { useTerminalSession } from "./useTerminalSession";

type TerminalPanelProps = {
  onClose: () => void;
  expanded: boolean;
  onToggleExpand?: () => void;
  phase?: "enter" | "exit";
};

export function TerminalPanel({ onClose, expanded, onToggleExpand, phase = "enter" }: TerminalPanelProps) {
  const { host, error, restart } = useTerminalSession();

  return (
    <section className={"panel term-panel" + (phase === "exit" ? " is-leaving" : "")} aria-label="Нижняя панель">
      <TerminalHeader expanded={expanded} onNew={restart} onToggleExpand={onToggleExpand} onClose={onClose} />
      {error && (
        <p className="err" style={{ margin: "0 16px 8px" }}>
          {error}
        </p>
      )}
      <div className="term-host" ref={host} />
    </section>
  );
}
