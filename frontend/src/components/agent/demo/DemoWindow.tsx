import { Icon } from "@/components/ui/Icon";
import type { AgentDemo } from "@/hooks/useAgentDemo";
import type { ShowcaseModel } from "@/lib/showcase";
import { AgentPane } from "./AgentPane";
import { EditorPane, type EditorMode } from "./EditorPane";
import { DEMO_PROJECT, type DemoStep } from "./script";
import { TerminalPane } from "./TerminalPane";

function editorMode(demo: AgentDemo): EditorMode {
  const editIndex = demo.visible.findIndex((step) => step.kind === "edit");
  if (editIndex >= 0) {
    const decision = demo.decisions[editIndex];
    if (!decision) return "diff";
    return decision === "accepted" ? "applied" : "file";
  }
  return demo.visible.some((step) => step.kind === "tool" && step.opensFile) ? "file" : "empty";
}

function terminalRun(demo: AgentDemo) {
  const index = demo.visible.findIndex((step) => step.kind === "command");
  const step = demo.visible[index] as Extract<DemoStep, { kind: "command" }> | undefined;
  return step && demo.decisions[index] === "accepted" ? step : undefined;
}

function TitleBar() {
  return (
    <div className="flex h-10 flex-none items-center justify-between gap-3 border-b border-nebula bg-obsidian pr-2 pl-4">
      <span className="flex items-center gap-2.5 font-mono text-xs leading-4 text-moon">
        <img src="/images/mark.svg" alt="" width={12} height={14} className="block h-3.5 w-auto" />
        {DEMO_PROJECT} — Stargem
      </span>
      <span aria-hidden="true" className="flex gap-3 text-stardust">
        <Icon name="remove" size={16} />
        <Icon name="crop_square" size={16} />
        <Icon name="close" size={16} />
      </span>
    </div>
  );
}

export function DemoWindow({ demo, model }: { demo: AgentDemo; model: ShowcaseModel }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-nebula bg-void shadow-[0_24px_80px_rgba(0,0,0,0.55)]">
      <TitleBar />
      <div className="grid h-[680px] grid-cols-1 lg:grid-cols-[minmax(0,1.3fr)_minmax(360px,1fr)]">
        <div className="grid min-h-0 grid-rows-[minmax(0,1fr)_176px] max-lg:hidden">
          <EditorPane mode={editorMode(demo)} />
          <TerminalPane run={terminalRun(demo)} />
        </div>
        <div className="min-h-0 lg:border-l lg:border-nebula">
          <AgentPane demo={demo} model={model} />
        </div>
      </div>
    </div>
  );
}
