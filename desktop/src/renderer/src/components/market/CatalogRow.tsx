import type { MarketModel } from "@shared/types";
import { formatRub, formatTokens } from "../../lib/format";
import { ModelIcon } from "../ui/ModelIcon";

type CatalogRowProps = { model: MarketModel; selected: boolean; owned: number | undefined; guest: boolean; onSelect: () => void };

function ownedLabel(model: MarketModel, owned: number | undefined, guest: boolean): string {
  if (model.is_free || guest || !owned) return "—";
  return formatTokens(owned);
}

export function CatalogRow({ model, selected, owned, guest, onSelect }: CatalogRowProps) {
  return (
    <button className={"mrow mgrid" + (selected ? " is-sel" : "")} onClick={onSelect} style={{ paddingLeft: 8, paddingRight: 8 }}>
      <span className="row" style={{ gap: 10, minWidth: 0 }}>
        <span className="model-badge">
          <ModelIcon lab={model.lab} model={model.id} size={18} />
        </span>
        <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
          <span className="ellipsis" style={{ color: "var(--silver)", fontSize: 14, fontWeight: 500 }}>
            {model.name}
          </span>
          <span className="ellipsis" style={{ fontSize: 12 }}>
            {model.lab}
          </span>
        </span>
      </span>
      <span>{model.purpose}</span>
      <span className="num" style={{ fontSize: 14, color: "var(--moon)" }}>
        {model.context_label}
      </span>
      <span className="num">{model.is_free ? "Бесплатно" : formatRub(model.price_rub_per_million)}</span>
      <span className="num">{ownedLabel(model, owned, guest)}</span>
    </button>
  );
}
