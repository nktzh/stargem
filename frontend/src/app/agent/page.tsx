import type { Metadata } from "next";
import { AgentAbilities } from "@/components/agent/AgentAbilities";
import { AgentIntro } from "@/components/agent/AgentIntro";
import { AgentSafeguards } from "@/components/agent/AgentSafeguards";
import { AgentDemo } from "@/components/agent/demo/AgentDemo";
import { PageCta } from "@/components/layout/PageCta";
import { SitePage } from "@/components/layout/SitePage";

export const metadata: Metadata = {
  title: "Stargem — ИИ-агент",
};

export default function AgentPage() {
  return (
    <SitePage current="agent">
      <AgentIntro />
      <AgentDemo />
      <AgentAbilities />
      <AgentSafeguards />
      <PageCta
        title="Как устроена оплата"
        text="Агент тратит токены той модели, которую вы выбрали. Посмотрите, из чего складывается цена задачи и как сервисы Stargem работают вместе."
        primary={{ href: "/how-it-works", label: "Как это работает" }}
      />
    </SitePage>
  );
}
