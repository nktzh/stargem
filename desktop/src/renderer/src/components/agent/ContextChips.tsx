import { basename } from "../../lib/format";
import { Icon } from "../ui/Icon";

type ContextChipsProps = { files: string[]; activeFile: string | null; onAdd: (path: string) => void; onRemove: (path: string) => void };

export function ContextChips({ files, activeFile, onAdd, onRemove }: ContextChipsProps) {
  return (
    <div className="row" style={{ flexWrap: "wrap", gap: 4 }}>
      {files.map((f) => (
        <span className="chip" key={f} title={f}>
          <Icon name="code" size={16} />
          <span className="ellipsis">{basename(f)}</span>
          <button className="row" aria-label={`Убрать ${f} из контекста`} onClick={() => onRemove(f)}>
            <Icon name="close" size={16} />
          </button>
        </span>
      ))}
      <button
        className="chip add"
        disabled={!activeFile || files.includes(activeFile)}
        title={activeFile ? `Добавить ${activeFile}` : "Откройте файл, чтобы добавить его в контекст"}
        onClick={() => activeFile && onAdd(activeFile)}
      >
        <Icon name="add" size={16} />
        Контекст
      </button>
    </div>
  );
}
