"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Segmented } from "@/components/ui/Segmented";
import { useAgentDemo } from "@/hooks/useAgentDemo";
import { findShowcaseModel, showcaseModels } from "@/lib/showcase";
import { DemoWindow } from "./DemoWindow";
import { demoScript } from "./script";

const DEMO_MODEL_IDS = ["kimi-k3.1-pro", "mistral-large-4", "glm-5.3-flash"];
const modelOptions = showcaseModels
  .filter((m) => DEMO_MODEL_IDS.includes(m.id))
  .map((m) => ({ id: m.id, label: m.name }));

export function AgentDemo() {
  const demo = useAgentDemo(demoScript);
  const [modelId, setModelId] = useState(DEMO_MODEL_IDS[0]);
  const model = findShowcaseModel(modelId);

  return (
    <section aria-labelledby="demo-title" className="flex flex-col gap-6 sm:gap-8">
      <SectionHeading
        id="demo-title"
        eyebrow="Демо"
        title="Одна задача от начала до конца"
        lead="Нажмите «Отправить» в окне агента. Он составит план, изучит проект, предложит правки и попросит разрешения запустить тесты. Решения принимаете вы."
      />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-full overflow-x-auto">
          <Segmented label="Модель для демо" options={modelOptions} value={modelId} onChange={setModelId} />
        </div>
        <button
          type="button"
          onClick={demo.reset}
          disabled={demo.status === "idle"}
          className="sg-secondary sg-label inline-flex h-10 items-center gap-2 rounded-sm border-0 px-4 disabled:cursor-default disabled:opacity-40"
        >
          <Icon name="restart_alt" size={18} />
          Сначала
        </button>
      </div>
      <DemoWindow demo={demo} model={model} />
      <p className="m-0 max-w-[760px] text-sm leading-5 text-moon">
        Переключите модель — счётчик пересчитает стоимость той же задачи по ценам маркетплейса. Демо воспроизводит записанный
        сценарий и не расходует токены.
      </p>
    </section>
  );
}
