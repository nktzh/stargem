import type { Lab } from "@shared/types";
import { Icon } from "../ui/Icon";
import { ModelIcon } from "../ui/ModelIcon";
import { ALL_LABS } from "./constants";

type CatalogFiltersProps = { labs: Lab[]; lab: string; query: string; onLab: (lab: string) => void; onQuery: (query: string) => void };

export function CatalogFilters({ labs, lab, query, onLab, onQuery }: CatalogFiltersProps) {
  return (
    <div className="row" style={{ gap: 8, padding: "12px 16px 8px", flexWrap: "wrap" }}>
      <div className="row" style={{ gap: 2, overflowX: "auto" }}>
        <button className={"lab-chip" + (lab === ALL_LABS ? " is-active" : "")} onClick={() => onLab(ALL_LABS)}>
          Все
        </button>
        {labs.map((l) => (
          <button key={l.id} className={"lab-chip row" + (lab === l.id ? " is-active" : "")} style={{ gap: 6 }} onClick={() => onLab(l.id)}>
            <ModelIcon lab={l.name} model={l.id} size={16} />
            {l.name}
          </button>
        ))}
      </div>
      <div className="grow" />
      <label className="search-box" style={{ width: 280 }}>
        <Icon name="search" size={18} />
        <span className="sr">Поиск модели</span>
        <input value={query} placeholder="Модель, лаборатория, задача" onChange={(e) => onQuery(e.target.value)} />
      </label>
    </div>
  );
}
