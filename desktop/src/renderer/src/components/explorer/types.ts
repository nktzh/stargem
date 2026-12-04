export type Mode = "files" | "text";

export type ExplorerRequest = { mode: Mode | "changes"; nonce: number; seed?: string };

export type Draft = { parent: string; kind: "file" | "dir" } | { rename: string };

export type NavItem =
  | { kind: "file"; path: string; positions?: number[]; line?: number; status?: string }
  | { kind: "dir"; path: string; positions: number[] }
  | { kind: "match"; path: string; line: number; text: string }
  | { kind: "goto"; path: string; line: number };

export type Range = [number, number];

export const TEXT_MIN = 2;
export const TEXT_DEBOUNCE = 280;
export const TEXT_MAX = 300;
export const FILES_SHOWN = 100;
export const DIRS_SHOWN = 5;
export const DIR_SCORE_MIN = 900;
export const QUERY_MAX = 200;
export const PAGE_STEP = 10;
export const INDENT = 14;
export const INDENT_BASE = 8;
export const MAX_CHANGES_BADGE = 999;

export const STATUS_LABEL: Record<string, string> = { M: "Изменён", A: "Добавлен", D: "Удалён", U: "Новый, не в git" };

export function parentOf(path: string): string {
  return path.split("/").slice(0, -1).join("/");
}

export function joinPath(parent: string, name: string): string {
  return parent ? `${parent}/${name}` : name;
}

export function nameStartOf(path: string): number {
  return path.lastIndexOf("/") + 1;
}

export function gotoLine(query: string): number | null {
  const m = /^:(\d+)$/.exec(query.trim());
  return m ? Number(m[1]) : null;
}

export function rowIndent(depth: number): number {
  return INDENT_BASE + depth * INDENT;
}
