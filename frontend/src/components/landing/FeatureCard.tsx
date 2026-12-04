import { Icon } from "@/components/ui/Icon";
import type { Feature } from "./content";

export function FeatureCard({ feature }: { feature: Feature }) {
  return (
    <article className="relative isolate flex h-[360px] flex-col gap-y-5 overflow-hidden rounded-lg bg-obsidian p-6 after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_var(--color-nebula)] sm:row-span-3 sm:grid sm:h-auto sm:grid-rows-subgrid sm:gap-y-6 sm:p-8">
      <img
        src={feature.bg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 block h-auto w-full select-none"
      />
      <h3 className="m-0 self-start font-mono text-[22px] leading-[26px] font-normal tracking-[0.04em] uppercase sm:text-[26px] sm:leading-[30px]">
        {feature.title}
      </h3>
      <p className="m-0 -mt-2 self-start text-base leading-6 text-moon">{feature.text}</p>
      <Icon
        name={feature.icon}
        size={48}
        className="mt-auto self-end text-silver drop-shadow-[0_2px_12px_rgba(9,9,16,0.6)] sm:mt-0 sm:justify-self-end"
      />
    </article>
  );
}
