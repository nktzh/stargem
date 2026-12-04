import type { SearchMatch } from "@shared/types";
import { fileIcon } from "../../lib/format";
import { findRanges } from "../../lib/fuzzy";
import { Icon } from "../ui/Icon";
import { clipAround } from "./clipAround";
import { Highlight } from "./Highlight";
import { InlineError } from "./InlineError";
import { PathLabel } from "./PathLabel";
import { ResultRow, rowKey } from "./ResultRow";
import { RevealButton } from "./RevealButton";
import { SearchEmpty } from "./SearchEmpty";
import type { TextGroup } from "./useExplorerSearch";
import { nameStartOf, TEXT_MAX, type NavItem } from "./types";

type TextResultsProps = {
  query: string;
  groups: TextGroup[];
  collapsed: Set<string>;
  current: boolean;
  capped: boolean;
  error: string;
  onlyChanges: boolean;
  caseSensitive: boolean;
  wholeWord: boolean;
  cursor: number;
  active: string | null;
  onHover: (index: number) => void;
  onOpen: (item: NavItem) => void;
  onReveal: (path: string) => void;
  onToggleGroup: (path: string) => void;
  onRetry: () => void;
  onResetFilters: () => void;
  onSearchFiles: () => void;
};

function GroupHeader({ path, count, collapsed, onToggle, onReveal }: { path: string; count: number; collapsed: boolean; onToggle: () => void; onReveal: (path: string) => void }) {
  return (
    <div className="hit-wrap">
      <button className="tree-row hit-file" aria-expanded={!collapsed} title={path} onClick={onToggle}>
        <Icon name={collapsed ? "chevron_right" : "expand_more"} size={16} className="chev" />
        <Icon name={fileIcon(path)} size={18} />
        <PathLabel path={path} nameStart={nameStartOf(path)} positions={[]} />
        <span className="count">{count}</span>
      </button>
      <RevealButton path={path} onReveal={onReveal} />
    </div>
  );
}

function MatchLine({ match, query, caseSensitive, wholeWord }: { match: SearchMatch; query: string; caseSensitive: boolean; wholeWord: boolean }) {
  const { shown, ranges } = clipAround(match.text, findRanges(match.text, query, { caseSensitive, wholeWord }));
  return (
    <>
      <span className="mono muted hit-ln">{match.line}</span>
      <span className="ellipsis code-line">
        <Highlight text={shown} ranges={ranges} />
      </span>
    </>
  );
}

export function TextResults(props: TextResultsProps) {
  const { query, groups, collapsed } = props;

  if (props.error) return <InlineError message={props.error} onRetry={props.onRetry} />;

  if (props.current && groups.length === 0) {
    return (
      <SearchEmpty icon="search_off">
        <p>
          «{query}» не найдено{props.onlyChanges ? " в изменённых файлах" : ""}.
        </p>
        {(props.caseSensitive || props.wholeWord) && (
          <button className="btn ghost sm" onClick={props.onResetFilters}>
            Искать без учёта регистра и границ слов
          </button>
        )}
        <button className="btn plain sm" onClick={props.onSearchFiles}>
          <Icon name="draft" size={16} />
          Искать среди имён файлов
        </button>
      </SearchEmpty>
    );
  }

  let index = -1;
  return (
    <>
      {groups.map(([path, matches]) => {
        const isCollapsed = collapsed.has(path);
        return (
          <div key={path} className="hit-group">
            <GroupHeader
              path={path}
              count={matches.length}
              collapsed={isCollapsed}
              onToggle={() => props.onToggleGroup(path)}
              onReveal={props.onReveal}
            />
            {!isCollapsed &&
              matches.map((m) => {
                index++;
                const item: NavItem = { kind: "match", path, line: m.line, text: m.text };
                return (
                  <ResultRow
                    key={rowKey(item, index)}
                    item={item}
                    index={index}
                    cursor={props.cursor}
                    active={props.active}
                    onHover={props.onHover}
                    onOpen={props.onOpen}
                  >
                    <MatchLine match={m} query={query} caseSensitive={props.caseSensitive} wholeWord={props.wholeWord} />
                  </ResultRow>
                );
              })}
          </div>
        );
      })}
      {props.current && props.capped && <p className="tree-note">Показаны первые {TEXT_MAX} совпадений — уточните запрос.</p>}
    </>
  );
}
