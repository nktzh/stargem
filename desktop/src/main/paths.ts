import { isAbsolute, relative, resolve, sep } from "node:path";

export const IGNORED_DIRS = new Set([".git", "node_modules", "target", ".next", "dist", "out", ".turbo", "coverage", ".venv", "__pycache__"]);

export class PathError extends Error {}

export function resolveInside(root: string, rel: string): string {
  const cleaned = (rel ?? "").replace(/\\/g, "/").replace(/^\/+/, "");
  if (isAbsolute(cleaned) || /^[a-zA-Z]:/.test(cleaned)) throw new PathError(`Путь должен быть относительным: ${rel}`);
  const abs = resolve(root, cleaned || ".");
  const back = relative(root, abs);
  if (back.startsWith("..") || isAbsolute(back)) throw new PathError(`Путь вне проекта: ${rel}`);
  return abs;
}

export function toRel(root: string, abs: string): string {
  return relative(root, abs).split(sep).join("/");
}

export function lineStats(before: string, after: string): { added: number; removed: number } {
  const a = before === "" ? [] : before.split("\n");
  const b = after === "" ? [] : after.split("\n");
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const midA = a.slice(start, endA);
  const midB = b.slice(start, endB);
  if (midA.length * midB.length > 4_000_000) {
    return { added: midB.length, removed: midA.length };
  }
  let prev = new Array<number>(midB.length + 1).fill(0);
  for (let i = 1; i <= midA.length; i++) {
    const cur = new Array<number>(midB.length + 1).fill(0);
    for (let j = 1; j <= midB.length; j++) {
      cur[j] = midA[i - 1] === midB[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    }
    prev = cur;
  }
  const common = prev[midB.length];
  return { added: midB.length - common, removed: midA.length - common };
}
