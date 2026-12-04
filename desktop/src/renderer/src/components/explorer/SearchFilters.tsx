import { Icon } from "../ui/Icon";
import { MAX_CHANGES_BADGE, type Mode } from "./types";

type SearchFiltersProps = {
  mode: Mode;
  onlyChanges: boolean;
  isGitRepo: boolean;
  changeCount: number;
  onMode: (mode: Mode) => void;
  onToggleChanges: () => void;
};

export function SearchFilters({ mode, onlyChanges, isGitRepo, changeCount, onMode, onToggleChanges }: SearchFiltersProps) {
  return (
    <div className="row search-filters" style={{ gap: 4 }} onMouseDown={(e) => e.preventDefault()}>
      <div className="seg" role="radiogroup" aria-label="Где искать">
        <span className="seg-thumb" style={{ transform: mode === "files" ? "translateX(0)" : "translateX(100%)" }} aria-hidden="true" />
        <button role="radio" aria-checked={mode === "files"} className={mode === "files" ? "is-on" : ""} onClick={() => onMode("files")} title="Поиск по именам (Ctrl+P)">
          Файлы
        </button>
        <button role="radio" aria-checked={mode === "text"} className={mode === "text" ? "is-on" : ""} onClick={() => onMode("text")} title="Поиск по содержимому (Ctrl+Shift+F)">
          Текст
        </button>
      </div>
      <button
        className={"chip-toggle" + (onlyChanges ? " is-on" : "")}
        aria-pressed={onlyChanges}
        disabled={!isGitRepo && !onlyChanges}
        title={isGitRepo ? "Только изменённые файлы" : "Папка проекта не под git"}
        onClick={onToggleChanges}
      >
        <Icon name="difference" size={16} />
        Изменённые
        {changeCount > 0 && <span className="mono">{changeCount > MAX_CHANGES_BADGE ? `${MAX_CHANGES_BADGE}+` : changeCount}</span>}
      </button>
    </div>
  );
}
