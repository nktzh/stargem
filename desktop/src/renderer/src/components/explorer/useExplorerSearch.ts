import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import type { FileIndex, SearchMatch } from "@shared/types";
import { dirsOf, parseQuery, rankPaths, type FuzzyHit } from "../../lib/fuzzy";
import { useTextSearch } from "./useTextSearch";
import { DIR_SCORE_MIN, DIRS_SHOWN, FILES_SHOWN, gotoLine, type Mode, type NavItem } from "./types";

type Options = {
  git: Record<string, string>;
  active: string | null;
  index: FileIndex | null;
  version: number;
};

export type TextGroup = [path: string, matches: SearchMatch[]];
export type FileHits = { items: NavItem[]; total: number };

const NO_HITS: FileHits = { items: [], total: 0 };

function rankFiles(pool: string[], query: string, line: number | undefined, git: Record<string, string>, withDirs: boolean): FileHits {
  const files = rankPaths(pool, query, FILES_SHOWN);
  const dirs = withDirs ? rankPaths(dirsOf(pool), query, DIRS_SHOWN) : { hits: [] as FuzzyHit[] };
  const items: NavItem[] = [
    ...dirs.hits.filter((d) => d.score >= DIR_SCORE_MIN).map((d): NavItem => ({ kind: "dir", path: d.path, positions: d.positions })),
    ...files.hits.map((h): NavItem => ({ kind: "file", path: h.path, positions: h.positions, line, status: git[h.path] })),
  ];
  return { items, total: files.total };
}

export function useExplorerSearch({ git, active, index, version }: Options) {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<Mode>("files");
  const [onlyChanges, setOnlyChanges] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [cursor, setCursor] = useState(0);
  const resultsRef = useRef<HTMLDivElement>(null);

  const deferredQuery = useDeferredValue(query);
  const parsed = useMemo(() => parseQuery(deferredQuery), [deferredQuery]);
  const goto = gotoLine(query);
  const searching = parsed.text.length > 0 || goto !== null;
  const changedPaths = useMemo(() => Object.keys(git).sort((a, b) => a.localeCompare(b, "ru")), [git]);

  const textSearch = useTextSearch({ enabled: mode === "text", query: parsed.text, caseSensitive, wholeWord, version });

  const fileHits = useMemo((): FileHits => {
    if (mode !== "files") return NO_HITS;
    if (goto !== null) return active ? { items: [{ kind: "goto", path: active, line: goto }], total: 1 } : NO_HITS;
    if (!parsed.text) {
      if (!onlyChanges) return NO_HITS;
      return { items: changedPaths.map((p) => ({ kind: "file", path: p, status: git[p] })), total: changedPaths.length };
    }
    const pool = onlyChanges ? changedPaths : (index?.files ?? []);
    return rankFiles(pool, parsed.text, parsed.line, git, !onlyChanges);
  }, [mode, goto, parsed, onlyChanges, changedPaths, index, git, active]);

  const textGroups = useMemo((): TextGroup[] => {
    if (mode !== "text" || !textSearch.result) return [];
    const groups = new Map<string, SearchMatch[]>();
    for (const r of textSearch.result.results) {
      if (onlyChanges && !git[r.path]) continue;
      groups.set(r.path, [...(groups.get(r.path) ?? []), r]);
    }
    return [...groups.entries()];
  }, [mode, textSearch.result, onlyChanges, git]);

  const navItems = useMemo((): NavItem[] => {
    if (mode === "files") return fileHits.items;
    const out: NavItem[] = [];
    for (const [path, matches] of textGroups) {
      if (collapsed.has(path)) continue;
      for (const m of matches) out.push({ kind: "match", path, line: m.line, text: m.text });
    }
    return out;
  }, [mode, fileHits, textGroups, collapsed]);

  useEffect(() => setCursor(0), [deferredQuery, mode, onlyChanges, caseSensitive, wholeWord]);
  useEffect(() => {
    if (cursor >= navItems.length && navItems.length) setCursor(navItems.length - 1);
  }, [navItems, cursor]);
  useEffect(() => {
    resultsRef.current?.querySelector<HTMLElement>(`[data-idx="${cursor}"]`)?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  function moveCursor(delta: number) {
    setCursor((c) => Math.min(Math.max(c + delta, 0), Math.max(navItems.length - 1, 0)));
  }

  function toggleCollapsed(path: string) {
    setCollapsed((s) => {
      const next = new Set(s);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  function clear() {
    setQuery("");
    setOnlyChanges(false);
  }

  return {
    query,
    setQuery,
    mode,
    setMode,
    onlyChanges,
    setOnlyChanges,
    caseSensitive,
    setCaseSensitive,
    wholeWord,
    setWholeWord,
    collapsed,
    toggleCollapsed,
    cursor,
    setCursor,
    moveCursor,
    resultsRef,
    parsed,
    goto,
    searching,
    changedPaths,
    textSearch,
    fileHits,
    textGroups,
    navItems,
    showResults: searching || onlyChanges,
    clear,
  };
}

export type ExplorerSearch = ReturnType<typeof useExplorerSearch>;
