import type { Metadata } from "next";
import { PAGE_GUTTER } from "@/components/landing/content";
import { Credits } from "@/components/landing/Credits";
import { FeatureGrid } from "@/components/landing/FeatureGrid";
import { HandIllustration } from "@/components/landing/HandIllustration";
import { Hero } from "@/components/landing/Hero";
import { Manifesto } from "@/components/landing/Manifesto";
import { SiteHeader } from "@/components/landing/SiteHeader";

export const metadata: Metadata = {
  title: "Stargem — главная",
};

export default function HomePage() {
  return (
    <div
      className={`relative flex w-full flex-col overflow-hidden bg-[linear-gradient(180deg,rgba(35,34,44,1)_0%,rgba(0,0,0,1)_100%)] ${PAGE_GUTTER} font-sans text-silver`}
    >
      <HandIllustration />
      <SiteHeader />
      <Hero />
      <section className="relative mt-[clamp(80px,8.33vw,160px)] flex flex-col gap-10 sm:gap-14">
        <Manifesto />
        <FeatureGrid />
      </section>
      <Credits />
    </div>
  );
}
