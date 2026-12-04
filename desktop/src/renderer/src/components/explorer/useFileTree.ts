import { useCallback, useEffect, useRef, useState } from "react";
import type { DirEntry } from "@shared/types";
import { api, errorText } from "../../lib/api";
import { parentOf } from "./types";

const ROOT = "";

function ancestors(path: string): string[] {
  const parts = path.split("/");
  const chain = [ROOT];
  for (let i = 1; i < parts.length; i++) chain.push(parts.slice(0, i).join("/"));
  return chain;
}

export function useFileTree(onError: (message: string) => void, scrollPaused: boolean) {
  const [children, setChildren] = useState<Record<string, DirEntry[]>>({});
  const [expanded, setExpanded] = useState<Set<string>>(new Set([ROOT]));
  const [selected, setSelected] = useState<string | null>(null);
  const treeRef = useRef<HTMLDivElement>(null);
  const pendingScroll = useRef<string | null>(null);

  const load = useCallback(
    async (dir: string) => {
      try {
        const list = await api.project.list(dir);
        setChildren((c) => ({ ...c, [dir]: list }));
      } catch (e) {
        setExpanded((s) => {
          if (!s.has(dir) || dir === ROOT) return s;
          const next = new Set(s);
          next.delete(dir);
          return next;
        });
        if (dir === ROOT) onError(errorText(e));
      }
    },
    [onError],
  );

  function reloadExpanded() {
    for (const dir of expanded) void load(dir);
  }

  function toggle(dir: string) {
    setExpanded((s) => {
      const next = new Set(s);
      if (next.has(dir)) next.delete(dir);
      else {
        next.add(dir);
        if (!children[dir]) void load(dir);
      }
      return next;
    });
  }

  function expand(dir: string) {
    setExpanded((s) => new Set(s).add(dir));
    if (!children[dir]) void load(dir);
  }

  function collapseAll() {
    setExpanded(new Set([ROOT]));
  }

  async function reveal(path: string) {
    const chain = ancestors(path);
    for (const dir of chain) if (!children[dir]) await load(dir);
    setExpanded((s) => new Set([...s, ...chain]));
    setSelected(path);
    pendingScroll.current = path;
  }

  function isDir(path: string): boolean {
    return Object.values(children).some((list) => list.some((e) => e.path === path && e.kind === "dir"));
  }

  function targetDir(): string {
    if (!selected) return ROOT;
    return isDir(selected) ? selected : parentOf(selected);
  }

  useEffect(() => {
    const p = pendingScroll.current;
    if (!p || scrollPaused) return;
    const el = treeRef.current?.querySelector<HTMLElement>(`[data-path="${CSS.escape(p)}"]`);
    if (!el) return;
    pendingScroll.current = null;
    el.scrollIntoView({ block: "center" });
    el.focus({ preventScroll: true });
  });

  return {
    children,
    expanded,
    selected,
    setSelected,
    treeRef,
    load,
    reloadExpanded,
    toggle,
    expand,
    collapseAll,
    reveal,
    targetDir,
  };
}

export type FileTree = ReturnType<typeof useFileTree>;
