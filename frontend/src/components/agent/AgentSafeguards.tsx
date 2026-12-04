import { SectionHeading } from "@/components/ui/SectionHeading";
import { DIVIDER_TOP } from "@/components/ui/styles";
import { safeguards } from "./content";

export function AgentSafeguards() {
  return (
    <section aria-labelledby="safeguards-title" className="flex flex-col gap-8 sm:gap-10">
      <SectionHeading id="safeguards-title" eyebrow="Безопасность" title="Вы всегда в контроле" />
      <ol className="m-0 grid list-none grid-cols-1 gap-x-12 p-0 md:grid-cols-2">
        {safeguards.map((item, i) => (
          <li key={item.title} className={`grid grid-cols-[48px_minmax(0,1fr)] gap-x-4 gap-y-2 py-6 sm:py-8 ${DIVIDER_TOP}`}>
            <span className="sg-label row-span-2 text-moon">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="m-0 text-xl leading-7 font-normal text-silver">{item.title}</h3>
            <p className="m-0 text-base leading-6 text-moon">{item.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
