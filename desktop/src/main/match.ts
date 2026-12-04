import type { SearchOptions } from "@shared/types";

const WORD = /[\p{L}\p{N}_$]/u;

export function makeMatcher(query: string, opts: SearchOptions = {}): (line: string) => boolean {
  const q = opts.caseSensitive ? query : query.toLowerCase();
  if (!q) return () => false;
  return (line) => {
    const hay = opts.caseSensitive ? line : line.toLowerCase();
    if (!opts.wholeWord) return hay.includes(q);
    for (let i = hay.indexOf(q); i !== -1; i = hay.indexOf(q, i + 1)) {
      const before = i > 0 ? hay[i - 1] : "";
      const after = hay[i + q.length] ?? "";
      if (!(before && WORD.test(before)) && !(after && WORD.test(after))) return true;
    }
    return false;
  };
}
