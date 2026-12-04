import Link from "next/link";
import { DEMO_TOTAL_TOKENS } from "@/components/agent/demo/script";
import { BarList } from "@/components/ui/BarList";
import { Panel } from "@/components/ui/Panel";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatInt, formatRubPrecise } from "@/lib/format";
import { costOf, showcaseModels } from "@/lib/showcase";

const maxCost = Math.max(...showcaseModels.map((m) => costOf(m, DEMO_TOTAL_TOKENS)));

const rows = [...showcaseModels]
  .sort((a, b) => b.price - a.price)
  .map((model) => {
    const cost = costOf(model, DEMO_TOTAL_TOKENS);
    return {
      key: model.id,
      label: (
        <>
          {model.name}
          <span className="ml-3 text-moon max-sm:hidden">{model.purpose}</span>
        </>
      ),
      ratio: maxCost ? cost / maxCost : 0,
      value: cost ? formatRubPrecise(cost) : "бесплатно",
      note: model.price ? `${formatInt(model.price)} ₽` : "0 ₽",
    };
  });

export function CostTable() {
  return (
    <section aria-labelledby="cost-title" className="flex flex-col gap-8 sm:gap-10">
      <SectionHeading
        id="cost-title"
        eyebrow="Цена"
        title="Сколько стоит задача"
        lead={`Задача из демо агента — проверка почты с тестом — заняла ${formatInt(DEMO_TOTAL_TOKENS)} токенов. Так выглядит её цена на разных моделях: справа — цена за 1 млн токенов.`}
      />
      <Panel
        id="cost-panel"
        title="Одна задача, пять моделей"
        aside={
          <Link href="/agent" className="sg-label">
            Смотреть демо
          </Link>
        }
      >
        <BarList rows={rows} />
      </Panel>
    </section>
  );
}
