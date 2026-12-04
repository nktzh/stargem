import type { ReactNode } from "react";
import { Credits } from "@/components/landing/Credits";
import { PAGE_GUTTER } from "@/components/landing/content";
import { SiteHeader, type SiteSection } from "@/components/landing/SiteHeader";

export function SitePage({ current, children }: { current: SiteSection; children: ReactNode }) {
  return (
    <div
      className={`relative flex min-h-screen w-full flex-col overflow-hidden bg-[linear-gradient(180deg,rgba(35,34,44,1)_0%,rgba(0,0,0,1)_100%)] ${PAGE_GUTTER} font-sans text-silver`}
    >
      <SiteHeader current={current} />
      <main className="relative z-[3] flex flex-col gap-[clamp(88px,7.5vw,144px)] pt-[clamp(48px,5vw,96px)]">{children}</main>
      <Credits />
    </div>
  );
}
