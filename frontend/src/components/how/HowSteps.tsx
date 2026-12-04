import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CARD_OUTLINE } from "@/components/ui/styles";
import { howSteps } from "./content";

export function HowSteps() {
  return (
    <section aria-labelledby="steps-title" className="flex flex-col gap-8 sm:gap-10">
      <SectionHeading id="steps-title" eyebrow="Путь пользователя" title="Шаг за шагом" />
      <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-4 p-0 sm:gap-6">
        {howSteps.map((step, i) => (
          <li key={step.title} className={`flex flex-col gap-4 rounded-xl bg-obsidian p-6 ${CARD_OUTLINE} sm:p-8`}>
            <div className="flex items-center justify-between">
              <span className="sg-label text-moon">{String(i + 1).padStart(2, "0")}</span>
              <Icon name={step.icon} size={28} className="text-silver" />
            </div>
            <h3 className="m-0 font-mono text-[22px] leading-[26px] font-normal tracking-[0.04em] uppercase">{step.title}</h3>
            <p className="m-0 text-base leading-6 text-moon">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
