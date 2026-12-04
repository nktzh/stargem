import type { Metadata } from "next";
import { Architecture } from "@/components/how/Architecture";
import { CostTable } from "@/components/how/CostTable";
import { HowIntro } from "@/components/how/HowIntro";
import { HowSteps } from "@/components/how/HowSteps";
import { RequestFlow } from "@/components/how/RequestFlow";
import { PageCta } from "@/components/layout/PageCta";
import { SitePage } from "@/components/layout/SitePage";

export const metadata: Metadata = {
  title: "Stargem — как это работает",
};

export default function HowItWorksPage() {
  return (
    <SitePage current="how">
      <HowIntro />
      <HowSteps />
      <CostTable />
      <Architecture />
      <RequestFlow />
      <PageCta
        title="Посмотрите агента в деле"
        text="Демо проводит агента через реальную задачу: план, поиск по коду, правки в виде diff, запуск тестов и итоговая цена."
        primary={{ href: "/agent", label: "Открыть демо" }}
      />
    </SitePage>
  );
}
