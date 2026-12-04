import { useEffect } from "react";

export type ShortcutHandlers = {
  searchText: (seed?: string) => void;
  searchFiles: () => void;
  toggleExplorer: () => void;
  toggleTerminal: () => void;
};

const MAX_SEED = 120;

function selectedText(): string | undefined {
  const t = window.getSelection()?.toString() ?? "";
  return t && !t.includes("\n") && t.length <= MAX_SEED ? t : undefined;
}

function matches(key: string, ...variants: string[]): boolean {
  return variants.includes(key);
}

export function useShortcuts({ searchText, searchFiles, toggleExplorer, toggleTerminal }: ShortcutHandlers) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      if (mod && e.shiftKey && matches(key, "f", "а")) {
        e.preventDefault();
        searchText(selectedText());
      } else if (mod && !e.shiftKey && matches(key, "k", "p", "л", "з")) {
        e.preventDefault();
        searchFiles();
      } else if (mod && !e.shiftKey && matches(key, "b", "и")) {
        e.preventDefault();
        toggleExplorer();
      } else if (mod && e.key === "`") {
        e.preventDefault();
        toggleTerminal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchText, searchFiles, toggleExplorer, toggleTerminal]);
}
