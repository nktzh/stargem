import { Icon } from "@/components/ui/Icon";
import type { Decision } from "@/hooks/useAgentDemo";
import { pluralFiles } from "@/lib/format";
import { DecisionButtons } from "./DecisionButtons";
import type { FileChange } from "./script";

function FileRow({ file }: { file: FileChange }) {
  return (
    <li className="flex items-center justify-between gap-3 py-1.5 font-code text-xs leading-4">
      <span className="min-w-0 truncate text-silver">
        {file.path}
        {file.isNew && <span className="ml-2 text-stardust">новый</span>}
      </span>
      <span className="flex-none tabular-nums text-moon">
        +{file.added}
        {file.removed > 0 && <span className="ml-1.5 text-stardust">−{file.removed}</span>}
      </span>
    </li>
  );
}

type EditCardProps = { files: FileChange[]; decision?: Decision; onDecide: (decision: Decision) => void };

export function EditCard({ files, decision, onDecide }: EditCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-md bg-obsidian p-3 shadow-[inset_0_0_0_1px_var(--color-nebula)]">
      <p className="sg-label m-0 flex items-center gap-1.5 text-xs leading-4 text-moon">
        <Icon name="difference" size={16} />
        Правки · {files.length} {pluralFiles(files.length)}
      </p>
      <ul className="m-0 list-none p-0">
        {files.map((file) => (
          <FileRow key={file.path} file={file} />
        ))}
      </ul>
      <DecisionButtons acceptLabel="Принять" decision={decision} onDecide={onDecide} />
    </div>
  );
}
