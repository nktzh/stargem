import { Icon } from "@/components/ui/Icon";
import { CARD_OUTLINE } from "@/components/ui/styles";
import type { Ability } from "./content";

export function AbilityCard({ ability }: { ability: Ability }) {
  return (
    <article className={`flex flex-col gap-4 rounded-xl bg-obsidian p-6 ${CARD_OUTLINE} sm:p-8`}>
      <Icon name={ability.icon} size={32} className="text-silver" />
      <h3 className="m-0 font-mono text-[22px] leading-[26px] font-normal tracking-[0.04em] uppercase">{ability.title}</h3>
      <p className="m-0 flex-1 text-base leading-6 text-moon">{ability.text}</p>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {ability.tools.map((tool) => (
          <li key={tool} className="rounded-sm bg-graphite px-2 py-1 font-code text-xs leading-4 text-silver">
            {tool}
          </li>
        ))}
      </ul>
    </article>
  );
}
