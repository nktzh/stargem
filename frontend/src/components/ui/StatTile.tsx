import type { ReactNode } from "react";
import { CARD_OUTLINE } from "./styles";

type StatTileProps = { label: string; value: ReactNode; note?: ReactNode };

export function StatTile({ label, value, note }: StatTileProps) {
  return (
    <div className={`flex min-w-0 flex-col gap-2 rounded-xl bg-obsidian p-4 ${CARD_OUTLINE} sm:gap-3 sm:p-6`}>
      <span className="sg-label text-moon max-sm:text-xs max-sm:leading-4 max-sm:tracking-[0.04em]">{label}</span>
      <span className="font-display text-[28px] leading-[1.05] font-normal tracking-[-0.01em] tabular-nums sm:text-[clamp(32px,2.4vw,44px)]">
        {value}
      </span>
      {note && <span className="font-mono text-xs leading-4 text-moon sm:text-sm sm:leading-[18px]">{note}</span>}
    </div>
  );
}
