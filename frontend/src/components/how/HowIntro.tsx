import { StatTile } from "@/components/ui/StatTile";
import { PAGE_TITLE } from "@/components/ui/styles";
import { showcaseModels } from "@/lib/showcase";

const labCount = new Set(showcaseModels.map((m) => m.lab)).size;
const freeCount = showcaseModels.filter((m) => !m.price).length;

export function HowIntro() {
  return (
    <section className="flex flex-col gap-10 sm:gap-14">
      <div className="flex flex-col gap-6 sm:gap-8">
        <span className="sg-label text-moon">Как это работает</span>
        <h1 className={`${PAGE_TITLE} max-w-[1100px] text-[clamp(40px,5vw,96px)]`}>От задачи до оплаты за шесть шагов</h1>
        <p className="m-0 max-w-[760px] text-lg leading-7 text-moon sm:text-xl sm:leading-8">
          Stargem объединяет среду разработки, ИИ-агента и маркетплейс токенов. Вы выбираете модель под задачу и платите только за
          то, что агент реально израсходовал.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:gap-5 lg:grid-cols-4">
        <StatTile label="Модели" value={showcaseModels.length} note={`от ${labCount} ИИ-лабораторий`} />
        <StatTile label="Бесплатные" value={freeCount} note="доступны без покупки" />
        <StatTile label="Бонус" value="1 млн" note="токенов при первом входе" />
        <StatTile label="Сервисы" value={3} note="на Rust, у каждого своя база" />
      </div>
    </section>
  );
}
