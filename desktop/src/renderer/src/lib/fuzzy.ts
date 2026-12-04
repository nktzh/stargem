export type FuzzyHit = {
  path: string;
  score: number;
  positions: number[];
};

export type ParsedQuery = { text: string; line?: number };

const MAX_QUERY = 200;

export function parseQuery(raw: string): ParsedQuery {
  let text = raw.slice(0, MAX_QUERY).trim().replace(/\\/g, "/");
  let line: number | undefined;
  const m = /^(.*?):(\d+)(?::\d+)?$/.exec(text);
  if (m && m[1]) {
    text = m[1];
    line = Math.max(1, Number(m[2]));
  }
  text = text.replace(/^\.?\/+/, "");
  return { text, line };
}

const SEPARATORS = new Set(["/", ".", "-", "_", " "]);

function isBoundary(path: string, i: number): boolean {
  if (i === 0) return true;
  const prev = path[i - 1];
  if (SEPARATORS.has(prev)) return true;
  const ch = path[i];
  return prev === prev.toLowerCase() && ch !== ch.toLowerCase();
}

function subsequence(hay: string, lowerHay: string, q: string, from: number): number[] | null {
  return walkSubsequence(hay, lowerHay, q, from, true) ?? walkSubsequence(hay, lowerHay, q, from, false);
}

function walkSubsequence(hay: string, lowerHay: string, q: string, from: number, preferBoundary: boolean): number[] | null {
  const out: number[] = [];
  let pos = from;
  for (const ch of q) {
    const next = lowerHay.indexOf(ch, pos);
    if (next === -1) return null;
    let found = next;
    const continues = out.length > 0 && next === out[out.length - 1] + 1;
    if (preferBoundary && !continues && !isBoundary(hay, next)) {
      for (let i = next + 1; i < lowerHay.length; i++) {
        if (lowerHay[i] === ch && isBoundary(hay, i)) {
          found = i;
          break;
        }
      }
    }
    out.push(found);
    pos = found + 1;
  }
  return out;
}

function scorePositions(path: string, positions: number[], nameStart: number): number {
  let score = 0;
  for (let k = 0; k < positions.length; k++) {
    const i = positions[k];
    if (k > 0 && i === positions[k - 1] + 1) score += 8;
    if (isBoundary(path, i)) score += 6;
    if (i >= nameStart) score += 3;
  }
  score -= (positions[positions.length - 1] - positions[0] + 1 - positions.length) * 0.5;
  return score;
}

export function fuzzyMatch(path: string, query: string): FuzzyHit | null {
  const q = query.toLowerCase().replace(/\s+/g, "");
  if (!q) return null;
  const lower = path.toLowerCase();
  const nameStart = path.lastIndexOf("/") + 1;
  const name = lower.slice(nameStart);
  const range = (start: number, len: number) => Array.from({ length: len }, (_, k) => start + k);
  const lengthPenalty = path.length * 0.05;

  if (name === q) return { path, score: 2000 - lengthPenalty, positions: range(nameStart, q.length) };
  const extra = (name.length - q.length) * 2;
  if (name.startsWith(q)) return { path, score: 1600 - extra - lengthPenalty, positions: range(nameStart, q.length) };
  const inName = name.indexOf(q);
  if (inName !== -1) {
    const at = nameStart + inName;
    return { path, score: 1200 + (isBoundary(path, at) ? 100 : 0) - inName - extra - lengthPenalty, positions: range(at, q.length) };
  }
  const inPath = lower.indexOf(q);
  if (inPath !== -1) {
    return { path, score: 900 + (isBoundary(path, inPath) ? 60 : 0) - lengthPenalty, positions: range(inPath, q.length) };
  }
  if (!q.includes("/")) {
    const pos = subsequence(path, lower, q, nameStart);
    if (pos) return { path, score: 500 + scorePositions(path, pos, nameStart) - lengthPenalty, positions: pos };
  }
  const pos = subsequence(path, lower, q, 0);
  if (pos) return { path, score: 100 + scorePositions(path, pos, nameStart) - lengthPenalty, positions: pos };
  return null;
}

export function rankPaths(paths: readonly string[], query: string, limit = 100): { hits: FuzzyHit[]; total: number } {
  const hits: FuzzyHit[] = [];
  for (const p of paths) {
    const h = fuzzyMatch(p, query);
    if (h) hits.push(h);
  }
  hits.sort((a, b) => b.score - a.score || a.path.length - b.path.length || a.path.localeCompare(b.path, "ru"));
  return { hits: hits.slice(0, limit), total: hits.length };
}

export function dirsOf(files: readonly string[]): string[] {
  const set = new Set<string>();
  for (const f of files) {
    let i = f.lastIndexOf("/");
    while (i > 0) {
      const d = f.slice(0, i);
      if (set.has(d)) break;
      set.add(d);
      i = d.lastIndexOf("/");
    }
  }
  return [...set];
}

const WORD = /[\p{L}\p{N}_$]/u;

export function findRanges(text: string, query: string, opts: { caseSensitive?: boolean; wholeWord?: boolean } = {}): [number, number][] {
  const q = opts.caseSensitive ? query : query.toLowerCase();
  if (!q) return [];
  const hay = opts.caseSensitive ? text : text.toLowerCase();
  const out: [number, number][] = [];
  for (let i = hay.indexOf(q); i !== -1; i = hay.indexOf(q, i + q.length)) {
    if (opts.wholeWord) {
      const before = i > 0 ? hay[i - 1] : "";
      const after = hay[i + q.length] ?? "";
      if ((before && WORD.test(before)) || (after && WORD.test(after))) continue;
    }
    out.push([i, i + q.length]);
  }
  return out;
}

export function toRanges(positions: readonly number[]): [number, number][] {
  const out: [number, number][] = [];
  for (const p of positions) {
    const last = out[out.length - 1];
    if (last && last[1] === p) last[1] = p + 1;
    else out.push([p, p + 1]);
  }
  return out;
}
