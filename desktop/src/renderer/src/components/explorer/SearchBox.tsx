import type { KeyboardEvent, Ref } from "react";
import { Icon } from "../ui/Icon";
import { QUERY_MAX, type Mode } from "./types";

type SearchBoxProps = {
  inputRef: Ref<HTMLInputElement>;
  query: string;
  mode: Mode;
  onlyChanges: boolean;
  busy: boolean;
  showToggles: boolean;
  expanded: boolean;
  activeDescendant?: string;
  caseSensitive: boolean;
  wholeWord: boolean;
  onFocus: () => void;
  onChange: (value: string) => void;
  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
  onToggleCase: () => void;
  onToggleWord: () => void;
  onClear: () => void;
};

function placeholderFor(mode: Mode, onlyChanges: boolean): string {
  if (mode === "text") return "Найти в тексте файлов";
  return onlyChanges ? "Фильтр изменённых файлов" : "Найти файл или папку";
}

function SearchToggle({ icon, label, on, onClick }: { icon: string; label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      className={"toggle" + (on ? " is-on" : "")}
      aria-pressed={on}
      aria-label={label}
      title={label}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      <Icon name={icon} size={18} />
    </button>
  );
}

export function SearchBox(props: SearchBoxProps) {
  const { mode, busy, query } = props;
  const icon = busy ? "progress_activity" : mode === "files" ? "search" : "manage_search";

  return (
    <label className={"search-box" + (query ? " has-value" : "")}>
      <Icon name={icon} size={18} className={busy ? "spin" : ""} />
      <span className="sr">{mode === "files" ? "Поиск файла по имени" : "Поиск по тексту файлов"}</span>
      <input
        ref={props.inputRef}
        value={query}
        maxLength={QUERY_MAX}
        spellCheck={false}
        placeholder={placeholderFor(mode, props.onlyChanges)}
        role="combobox"
        aria-expanded={props.expanded}
        aria-controls="explorer-results"
        aria-activedescendant={props.activeDescendant}
        onFocus={props.onFocus}
        onChange={(e) => props.onChange(e.target.value)}
        onKeyDown={props.onKeyDown}
      />
      {mode === "text" && props.showToggles && (
        <>
          <SearchToggle icon="match_case" label="Учитывать регистр (Alt+C)" on={props.caseSensitive} onClick={props.onToggleCase} />
          <SearchToggle icon="match_word" label="Слово целиком (Alt+W)" on={props.wholeWord} onClick={props.onToggleWord} />
        </>
      )}
      {query && (
        <button type="button" className="toggle" aria-label="Очистить поиск (Esc)" title="Очистить (Esc)" onClick={props.onClear}>
          <Icon name="close" size={18} />
        </button>
      )}
    </label>
  );
}
