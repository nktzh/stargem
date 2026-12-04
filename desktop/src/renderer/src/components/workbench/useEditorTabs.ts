import { useCallback, useState } from "react";
import { basename } from "../../lib/format";
import { closeDoc, isDirty, openPaths } from "../editor/documents";

function isInside(path: string, root: string): boolean {
  return path === root || path.startsWith(root + "/");
}

function moved(path: string, from: string, to: string): string {
  return isInside(path, from) ? to + path.slice(from.length) : path;
}

export function useEditorTabs() {
  const [tabs, setTabs] = useState<string[]>([]);
  const [active, setActive] = useState<string | null>(null);

  const addTab = useCallback((path: string) => {
    setTabs((t) => (t.includes(path) ? t : [...t, path]));
    setActive(path);
  }, []);

  function closeTab(path: string) {
    if (isDirty(path) && !window.confirm(`В «${basename(path)}» есть несохранённые изменения. Закрыть без сохранения?`)) return;
    closeDoc(path);
    setTabs((t) => {
      const i = t.indexOf(path);
      const next = t.filter((p) => p !== path);
      if (active === path) setActive(next[Math.min(i, next.length - 1)] ?? null);
      return next;
    });
  }

  function renamePath(from: string, to: string) {
    setTabs((t) => t.map((p) => moved(p, from, to)));
    for (const p of openPaths()) if (isInside(p, from)) closeDoc(p);
    if (active && isInside(active, from)) setActive(moved(active, from, to));
  }

  function deletePath(path: string) {
    for (const p of openPaths()) if (isInside(p, path)) closeDoc(p);
    setTabs((t) => t.filter((p) => !isInside(p, path)));
    if (active && isInside(active, path)) setActive(null);
  }

  return { tabs, active, setActive, addTab, closeTab, renamePath, deletePath };
}
