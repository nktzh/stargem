import type { FileIndex } from "@shared/types";
import { basename, fileIcon, formatInt } from "../../lib/format";
import { Icon } from "../ui/Icon";
import { InlineError } from "./InlineError";
import { PathLabel } from "./PathLabel";
import { ResultRow, rowKey } from "./ResultRow";
import { RevealButton } from "./RevealButton";
import { SearchEmpty } from "./SearchEmpty";
import { nameStartOf, STATUS_LABEL, TEXT_MIN, type NavItem } from "./types";

type FileResultsProps = {
  items: NavItem[];
  query: string;
  goto: number | null;
  onlyChanges: boolean;
  isGitRepo: boolean;
  index: FileIndex | null;
  indexError: string;
  cursor: number;
  active: string | null;
  onHover: (index: number) => void;
  onOpen: (item: NavItem) => void;
  onReveal: (path: string) => void;
  onSearchText: () => void;
  onSearchAll: () => void;
  onRetryIndex: () => void;
};

function ItemContent({ item }: { item: NavItem }) {
  if (item.kind === "goto") {
    return (
      <>
        <Icon name="format_line_spacing" size={18} />
        <span className="ellipsis">
          Строка {item.line} в <b>{basename(item.path)}</b>
        </span>
      </>
    );
  }
  if (item.kind === "dir") {
    return (
      <>
        <Icon name="folder" size={18} />
        <PathLabel path={item.path} nameStart={nameStartOf(item.path)} positions={item.positions} />
      </>
    );
  }
  if (item.kind !== "file") return null;
  return (
    <>
      <Icon name={fileIcon(item.path)} size={18} />
      <PathLabel path={item.path} nameStart={nameStartOf(item.path)} positions={item.positions ?? []} />
      {item.line && <span className="mono muted hit-line">:{item.line}</span>}
      {item.status && (
        <span className="git" title={STATUS_LABEL[item.status]}>
          {item.status}
        </span>
      )}
    </>
  );
}

export function FileResults(props: FileResultsProps) {
  const { items, query, goto, onlyChanges, index, indexError, active } = props;
  const empty = items.length === 0;

  return (
    <>
      {items.map((item, i) => (
        <ResultRow
          key={rowKey(item, i)}
          item={item}
          index={i}
          cursor={props.cursor}
          active={active}
          onHover={props.onHover}
          onOpen={props.onOpen}
          extra={item.kind === "file" && item.status !== "D" ? <RevealButton path={item.path} onReveal={props.onReveal} /> : undefined}
        >
          <ItemContent item={item} />
        </ResultRow>
      ))}
      {empty && query && (index || onlyChanges) && (
        <SearchEmpty icon="search_off">
          <p>
            {onlyChanges ? "Среди изменённых файлов" : "В проекте"} нет файлов по запросу «{query}».
          </p>
          {query.length >= TEXT_MIN && (
            <button className="btn ghost sm" onClick={props.onSearchText}>
              <Icon name="manage_search" size={16} />
              Искать в тексте файлов
            </button>
          )}
          {onlyChanges && (
            <button className="btn plain sm" onClick={props.onSearchAll}>
              Искать во всех файлах
            </button>
          )}
        </SearchEmpty>
      )}
      {empty && !query && onlyChanges && goto === null && (
        <SearchEmpty icon={props.isGitRepo ? "task_alt" : "account_tree"}>
          <p>{props.isGitRepo ? "Изменений нет: рабочая копия совпадает с последним коммитом." : "Папка проекта не под git — изменения не отслеживаются."}</p>
        </SearchEmpty>
      )}
      {empty && goto !== null && !active && (
        <SearchEmpty icon="format_line_spacing">
          <p>Откройте файл, чтобы перейти к строке.</p>
        </SearchEmpty>
      )}
      {indexError && !onlyChanges && <InlineError message={indexError} onRetry={props.onRetryIndex} />}
      {index?.truncated && !onlyChanges && query && (
        <p className="tree-note">Проект большой: поиск идёт по первым {formatInt(index.files.length)} файлам.</p>
      )}
    </>
  );
}
