import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { basename } from "../../lib/format";
import { FileResults } from "./FileResults";
import { FileTree } from "./FileTree";
import { ExplorerToolbar } from "./ExplorerToolbar";
import { SearchBox } from "./SearchBox";
import { SearchFilters } from "./SearchFilters";
import { searchSummary } from "./searchSummary";
import { TextResults } from "./TextResults";
import { TreeContextMenu } from "./TreeContextMenu";
import { useContextMenu } from "./useContextMenu";
import { useExplorerSearch } from "./useExplorerSearch";
import { useFileIndex } from "./useFileIndex";
import { useFileTree } from "./useFileTree";
import { useTreeEdits } from "./useTreeEdits";
import { PAGE_STEP, TEXT_MAX, TEXT_MIN, type ExplorerRequest, type Mode, type NavItem } from "./types";

export type { ExplorerRequest } from "./types";

type ExplorerProps = {
  projectName: string;
  version: number;
  active: string | null;
  git: Record<string, string>;
  isGitRepo: boolean;
  request: ExplorerRequest | null;
  onOpen: (path: string, line?: number) => void;
  onError: (message: string) => void;
  onRenamed: (from: string, to: string) => void;
  onDeleted: (path: string) => void;
};

function isKey(e: KeyboardEvent, ...keys: string[]): boolean {
  return keys.includes(e.key);
}

export function Explorer({ projectName, version, active, git, isGitRepo, request, onOpen, onError, onRenamed, onDeleted }: ExplorerProps) {
  const fileIndex = useFileIndex();
  const search = useExplorerSearch({ git, active, index: fileIndex.index, version });
  const tree = useFileTree(onError, search.showResults);
  const edits = useTreeEdits({ tree, beforeCreate: search.clear, onOpen, onError, onRenamed, onDeleted });
  const { menu, openAt } = useContextMenu();
  const [searchFocused, setSearchFocused] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const { query, mode, parsed, onlyChanges, textSearch, navItems, cursor, showResults } = search;
  const { ensureIndex } = fileIndex;
  const changeCount = search.changedPaths.length;

  useEffect(() => {
    tree.reloadExpanded();
    fileIndex.markStale();
    if (query.trim() && mode === "files") void ensureIndex();
  }, [version]);

  useEffect(() => {
    if (!request) return;
    if (request.mode === "changes") {
      search.setOnlyChanges(true);
      search.setMode("files");
      search.setQuery("");
    } else {
      search.setMode(request.mode);
      if (request.seed !== undefined) search.setQuery(request.seed);
      if (request.mode === "files") void ensureIndex();
    }
    requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.select();
    });
  }, [request, ensureIndex]);

  async function revealInTree(path: string) {
    search.clear();
    await tree.reveal(path);
  }

  function openItem(item: NavItem | undefined) {
    if (!item) return;
    if (item.kind === "dir") return void revealInTree(item.path);
    if (item.kind === "file" && item.status === "D") return onError(`«${basename(item.path)}» удалён — открыть нельзя.`);
    onOpen(item.path, item.line);
  }

  function switchMode(next: Mode) {
    search.setMode(next);
    if (next === "files") void ensureIndex();
    input.current?.focus();
  }

  function onSearchKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.altKey && isKey(e, "c", "с")) {
      e.preventDefault();
      search.setCaseSensitive((v) => !v);
      search.setMode("text");
    } else if (e.altKey && isKey(e, "w", "ц")) {
      e.preventDefault();
      search.setWholeWord((v) => !v);
      search.setMode("text");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      search.moveCursor(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      search.moveCursor(-1);
    } else if (e.key === "PageDown") {
      e.preventDefault();
      search.moveCursor(PAGE_STEP);
    } else if (e.key === "PageUp") {
      e.preventDefault();
      search.moveCursor(-PAGE_STEP);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (e.ctrlKey && mode === "files" && parsed.text) return switchMode("text");
      openItem(navItems[cursor]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (query) search.setQuery("");
      else if (onlyChanges) search.setOnlyChanges(false);
      else input.current?.blur();
    }
  }

  function refresh() {
    tree.reloadExpanded();
    fileIndex.markStale();
    if (showResults && mode === "files") void ensureIndex();
    if (mode === "text") textSearch.retry();
  }

  const textShort = mode === "text" && parsed.text.length > 0 && parsed.text.length < TEXT_MIN;
  const textCapped = (textSearch.result?.results.length ?? 0) >= TEXT_MAX;
  const showFilters = searchFocused || query.length > 0 || onlyChanges;
  const busy = (mode === "text" && textSearch.busy) || (mode === "files" && !!parsed.text && !fileIndex.index && !fileIndex.error && !onlyChanges);

  const summary = searchSummary({
    mode,
    query: parsed.text,
    goto: search.goto,
    active,
    onlyChanges,
    changeCount,
    hasIndex: !!fileIndex.index,
    indexError: fileIndex.error,
    fileTotal: search.fileHits.total,
    textShort,
    textCurrent: textSearch.current,
    textBusy: textSearch.busy,
    textGroups: search.textGroups,
    textResults: textSearch.result?.results.length ?? 0,
  });

  const rowEvents = { cursor, active, onHover: search.setCursor, onOpen: openItem, onReveal: (p: string) => void revealInTree(p) };

  return (
    <aside className="panel explorer" aria-label="Проводник">
      <ExplorerToolbar
        onNewFile={() => edits.startCreate("file")}
        onNewFolder={() => edits.startCreate("dir")}
        onRefresh={refresh}
        onCollapseAll={tree.collapseAll}
      />

      <div
        className="explorer-search"
        onFocus={() => setSearchFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setSearchFocused(false);
        }}
      >
        <SearchBox
          inputRef={input}
          query={query}
          mode={mode}
          onlyChanges={onlyChanges}
          busy={busy}
          showToggles={showFilters}
          expanded={showResults}
          activeDescendant={showResults && navItems.length ? `hit-${cursor}` : undefined}
          caseSensitive={search.caseSensitive}
          wholeWord={search.wholeWord}
          onFocus={() => mode === "files" && void ensureIndex()}
          onChange={search.setQuery}
          onKeyDown={onSearchKey}
          onToggleCase={() => search.setCaseSensitive((v) => !v)}
          onToggleWord={() => search.setWholeWord((v) => !v)}
          onClear={() => {
            search.setQuery("");
            input.current?.focus();
          }}
        />
        {showFilters && (
          <SearchFilters
            mode={mode}
            onlyChanges={onlyChanges}
            isGitRepo={isGitRepo}
            changeCount={changeCount}
            onMode={switchMode}
            onToggleChanges={() => search.setOnlyChanges((v) => !v)}
          />
        )}
      </div>

      <div className="explorer-body">
        <div className={"tree pane" + (showResults ? " is-hidden" : "")} ref={tree.treeRef} aria-hidden={showResults || undefined} inert={showResults}>
          <FileTree
            projectName={projectName}
            tree={tree}
            edits={edits}
            active={active}
            git={git}
            changedPaths={search.changedPaths}
            onOpen={(p) => onOpen(p)}
            onContextMenu={openAt}
          />
        </div>
        <div
          className={"tree pane results" + (showResults ? "" : " is-hidden")}
          id="explorer-results"
          role="listbox"
          aria-label="Результаты поиска"
          ref={search.resultsRef}
          inert={!showResults}
        >
          {showResults && (
            <>
              <p className="search-summary" role="status">
                {summary}
              </p>
              {mode === "files" ? (
                <FileResults
                  {...rowEvents}
                  items={search.fileHits.items}
                  query={parsed.text}
                  goto={search.goto}
                  onlyChanges={onlyChanges}
                  isGitRepo={isGitRepo}
                  index={fileIndex.index}
                  indexError={fileIndex.error}
                  onSearchText={() => switchMode("text")}
                  onSearchAll={() => search.setOnlyChanges(false)}
                  onRetryIndex={() => void ensureIndex()}
                />
              ) : (
                !textShort && (
                  <TextResults
                    {...rowEvents}
                    query={parsed.text}
                    groups={search.textGroups}
                    collapsed={search.collapsed}
                    current={textSearch.current}
                    capped={textCapped}
                    error={textSearch.error}
                    onlyChanges={onlyChanges}
                    caseSensitive={search.caseSensitive}
                    wholeWord={search.wholeWord}
                    onToggleGroup={search.toggleCollapsed}
                    onRetry={textSearch.retry}
                    onResetFilters={() => {
                      search.setCaseSensitive(false);
                      search.setWholeWord(false);
                    }}
                    onSearchFiles={() => switchMode("files")}
                  />
                )
              )}
            </>
          )}
        </div>
      </div>

      {menu && <TreeContextMenu menu={menu} onRename={() => edits.startRename(menu.entry)} onRemove={() => void edits.remove(menu.entry)} />}
    </aside>
  );
}
