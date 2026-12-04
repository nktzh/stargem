import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CARD_OUTLINE } from "@/components/ui/styles";
import { services, type ServiceInfo } from "./content";

const NODE = `flex flex-col gap-3 rounded-xl bg-obsidian p-5 ${CARD_OUTLINE} sm:p-6`;

function Connector({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-3">
      <span aria-hidden="true" className="h-8 w-px bg-dusk" />
      <span className="sg-label text-xs leading-4 text-moon">{label}</span>
      <Icon name="south" size={16} className="text-stardust" />
    </div>
  );
}

function ServiceNode({ service }: { service: ServiceInfo }) {
  return (
    <div className={NODE}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-code text-lg leading-6 text-silver">{service.name}</span>
        <span className="sg-label text-xs leading-4 text-moon">{service.role}</span>
      </div>
      <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm leading-5 text-moon">
        {service.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <span className="mt-auto flex items-center gap-1.5 rounded-sm bg-graphite px-2.5 py-1.5 font-mono text-xs leading-4 text-silver">
        <Icon name="database" size={14} />
        PostgreSQL 17 · своя база
      </span>
    </div>
  );
}

export function Architecture() {
  return (
    <section aria-labelledby="arch-title" className="flex flex-col gap-8 sm:gap-10">
      <SectionHeading
        id="arch-title"
        eyebrow="Под капотом"
        title="Архитектура"
        lead="Три независимых сервиса на Rust (axum, SeaORM). Каждый собирается, разворачивается и масштабируется отдельно, а общаются они по REST без брокера сообщений."
      />
      <div className="flex flex-col">
        <div className={`${NODE} sm:flex-row sm:items-center sm:justify-between`}>
          <div className="flex items-center gap-3">
            <Icon name="desktop_windows" size={24} className="text-silver" />
            <span className="font-mono text-lg leading-6 tracking-[0.04em] uppercase">Desktop-клиент</span>
          </div>
          <span className="font-mono text-sm leading-5 text-moon">Electron · React · Monaco · xterm.js</span>
        </div>
        <Connector label="REST/JSON · JWT" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
          {services.map((service) => (
            <ServiceNode key={service.name} service={service} />
          ))}
        </div>
        <p className="sg-label m-0 py-3 text-center text-xs leading-4 text-stardust">
          ai-gateway ⇄ market: /internal/v1 · X-Service-Key
        </p>
        <Connector label="OpenAI-совместимый API" />
        <div className={`${NODE} sm:flex-row sm:items-center sm:justify-between`}>
          <div className="flex items-center gap-3">
            <Icon name="hub" size={24} className="text-silver" />
            <span className="font-mono text-lg leading-6 tracking-[0.04em] uppercase">Провайдеры моделей</span>
          </div>
          <span className="font-mono text-sm leading-5 text-moon">NVIDIA и другие · новая модель — пара строк в models.toml</span>
        </div>
      </div>
    </section>
  );
}
