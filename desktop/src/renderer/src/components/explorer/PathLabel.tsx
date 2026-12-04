import { toRanges } from "../../lib/fuzzy";
import { Highlight } from "./Highlight";
import type { Range } from "./types";

function shift(ranges: Range[], from: number, to: number): Range[] {
  return ranges.filter(([a, b]) => b > from && a < to).map(([a, b]): Range => [Math.max(a, from) - from, Math.min(b, to) - from]);
}

export function PathLabel({ path, nameStart, positions }: { path: string; nameStart: number; positions: number[] }) {
  const ranges = toRanges(positions);
  const name = path.slice(nameStart);
  const dir = path.slice(0, Math.max(0, nameStart - 1));
  return (
    <span className="hit-path">
      <span className="hit-name">
        <Highlight text={name} ranges={shift(ranges, nameStart, path.length)} />
      </span>
      {dir && (
        <span className="hit-dir">
          <Highlight text={dir} ranges={shift(ranges, 0, dir.length)} />
        </span>
      )}
    </span>
  );
}
