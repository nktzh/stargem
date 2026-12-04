import type { Range } from "./types";

const CLIP_AFTER = 36;
const CLIP_CONTEXT = 20;

export function clipAround(text: string, ranges: Range[]): { shown: string; ranges: Range[] } {
  const first = ranges[0]?.[0] ?? 0;
  if (first <= CLIP_AFTER) return { shown: text, ranges };
  const offset = first - CLIP_CONTEXT;
  return { shown: "…" + text.slice(offset), ranges: ranges.map(([a, b]): Range => [a - offset + 1, b - offset + 1]) };
}
