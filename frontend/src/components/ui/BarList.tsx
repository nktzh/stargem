import type { ReactNode } from "react";

export type BarRow = { key: string; label: ReactNode; ratio: number; value: string; note?: string };

function barWidth(ratio: number): string {
  return `${Math.max(ratio * 100, ratio > 0 ? 1 : 0)}%`;
}

export function BarList({ rows }: { rows: BarRow[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-4 p-0">
      {rows.map((row) => (
        <li key={row.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-2">
          <span className="min-w-0 truncate text-base leading-6">{row.label}</span>
          <span className="font-mono text-base leading-5 tabular-nums">
            {row.value}
            {row.note && <span className="ml-3 inline-block min-w-[3.5ch] text-right text-moon">{row.note}</span>}
          </span>
          <span aria-hidden="true" className="col-span-2 block h-1.5 rounded-xs bg-graphite">
            <span className="block h-full rounded-xs bg-moon" style={{ width: barWidth(row.ratio) }} />
          </span>
        </li>
      ))}
    </ul>
  );
}
