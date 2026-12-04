import { SectionHeading } from "@/components/ui/SectionHeading";
import { AbilityCard } from "./AbilityCard";
import { abilities } from "./content";

export function AgentAbilities() {
  return (
    <section aria-labelledby="abilities-title" className="flex flex-col gap-8 sm:gap-10">
      <SectionHeading
        id="abilities-title"
        eyebrow="Инструменты"
        title="Что умеет агент"
        lead="У агента восемь инструментов. Модель сама решает, какой вызвать, а клиент Stargem выполняет вызов на вашем компьютере и возвращает результат."
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-4 sm:gap-6">
        {abilities.map((ability) => (
          <AbilityCard key={ability.title} ability={ability} />
        ))}
      </div>
    </section>
  );
}
