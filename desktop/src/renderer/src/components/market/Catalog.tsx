import { useMemo } from "react";
import type { Lab, MarketModel } from "@shared/types";
import { CatalogFilters } from "./CatalogFilters";
import { CatalogRow } from "./CatalogRow";
import { ALL_LABS } from "./constants";

type CatalogProps = {
  guest: boolean;
  labs: Lab[];
  models: MarketModel[];
  owned: Record<string, number>;
  selected: string | undefined;
  loading: boolean;
  error: string;
  lab: string;
  query: string;
  onLab: (lab: string) => void;
  onQuery: (query: string) => void;
  onSelect: (id: string) => void;
};

function matches(model: MarketModel, lab: string, query: string): boolean {
  if (lab !== ALL_LABS && model.lab_id !== lab) return false;
  return !query || `${model.name} ${model.lab} ${model.purpose}`.toLowerCase().includes(query);
}

function emptyText(models: MarketModel[], error: string): string {
  if (models.length > 0) return "Ничего не нашлось. Измените запрос или лабораторию.";
  return error ? "Каталог не загрузился." : "В каталоге пока нет моделей: их добавляет ai-gateway при запуске.";
}

export function Catalog({ guest, labs, models, owned, selected, loading, error, lab, query, onLab, onQuery, onSelect }: CatalogProps) {
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return models.filter((m) => matches(m, lab, q));
  }, [models, lab, query]);

  return (
    <div className="market-main">
      <CatalogFilters labs={labs} lab={lab} query={query} onLab={onLab} onQuery={onQuery} />
      <div className="mgrid label" style={{ fontSize: 12, height: 32 }}>
        <span>Модель</span>
        <span>Назначение</span>
        <span style={{ textAlign: "right" }}>Контекст</span>
        <span style={{ textAlign: "right" }}>За 1 млн</span>
        <span style={{ textAlign: "right" }}>На балансе</span>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: "auto", padding: "0 8px 8px" }}>
        {list.map((m) => (
          <CatalogRow key={m.id} model={m} selected={m.id === selected} owned={owned[m.id]} guest={guest} onSelect={() => onSelect(m.id)} />
        ))}
        {list.length === 0 && !loading && <p className="empty">{emptyText(models, error)}</p>}
      </div>
    </div>
  );
}
