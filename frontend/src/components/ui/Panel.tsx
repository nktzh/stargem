import type { ReactNode } from "react";
import { CARD_OUTLINE, SECTION_TITLE_RESPONSIVE } from "./styles";

type PanelProps = {
  id: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Panel({ id, title, aside, children, className = "" }: PanelProps) {
  return (
    <section
      aria-labelledby={id}
      className={`flex min-w-0 flex-col gap-5 rounded-xl bg-obsidian p-4 ${CARD_OUTLINE} sm:gap-6 sm:p-8 ${className}`}
    >
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h2 id={id} className={SECTION_TITLE_RESPONSIVE}>
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
