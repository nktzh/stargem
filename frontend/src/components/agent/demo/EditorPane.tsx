import { DEMO_FILE, loginFormDiff, type DiffLine } from "./script";

export type EditorMode = "empty" | "file" | "diff" | "applied";

const VISIBLE_KINDS: Record<Exclude<EditorMode, "empty">, DiffLine["kind"][]> = {
  file: ["ctx", "del"],
  diff: ["ctx", "add", "del"],
  applied: ["ctx", "add"],
};

const MODE_NOTE: Record<EditorMode, string> = {
  empty: "",
  file: "",
  diff: "предложенные правки",
  applied: "правки применены",
};

function lineClass(kind: DiffLine["kind"], mode: EditorMode): string {
  if (mode === "diff" && kind === "add") return "bg-graphite text-silver";
  if (mode === "diff" && kind === "del") return "bg-obsidian text-stardust line-through";
  if (mode === "applied" && kind === "add") return "bg-obsidian text-silver";
  return "text-moon";
}

function lineMark(kind: DiffLine["kind"], mode: EditorMode): string {
  if (mode !== "diff" || kind === "ctx") return "";
  return kind === "add" ? "+" : "−";
}

function CodeLines({ mode }: { mode: Exclude<EditorMode, "empty"> }) {
  const lines = loginFormDiff.filter((line) => VISIBLE_KINDS[mode].includes(line.kind));
  return (
    <ol className="m-0 list-none py-3 pr-4 pl-0 font-code text-[13px] leading-5">
      {lines.map((line, i) => (
        <li key={`${i}-${line.kind}`} className={`grid grid-cols-[44px_16px_minmax(0,1fr)] ${lineClass(line.kind, mode)}`}>
          <span className="pr-3 text-right text-dusk select-none">{i + 1}</span>
          <span className="text-moon select-none">{lineMark(line.kind, mode)}</span>
          <span className="whitespace-pre">{line.text}</span>
        </li>
      ))}
    </ol>
  );
}

export function EditorPane({ mode }: { mode: EditorMode }) {
  if (mode === "empty") {
    return (
      <div className="flex h-full items-center justify-center px-8 text-center text-sm leading-5 text-stardust">
        Агент сам найдёт и откроет нужные файлы
      </div>
    );
  }
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-9 flex-none items-end gap-3 bg-obsidian pl-2">
        <span className="flex h-8 items-center rounded-t-sm bg-void px-3 font-code text-xs text-silver">
          {DEMO_FILE.split("/").pop()}
        </span>
        <span className="sg-label mb-2 text-xs leading-4 text-stardust">{MODE_NOTE[mode]}</span>
      </div>
      <div className="sg-scroll min-h-0 flex-1 overflow-auto">
        <CodeLines mode={mode} />
      </div>
    </div>
  );
}
