import type { MarketModel } from "@shared/types";
import { Icon } from "../ui/Icon";
import { ModelIcon } from "../ui/ModelIcon";

export function ModelSummary({ model }: { model: MarketModel }) {
  return (
    <div>
      <div className="row label" style={{ fontSize: 12, gap: 6 }}>
        <ModelIcon lab={model.lab} model={model.id} size={16} />
        {model.lab}
      </div>
      <h2 style={{ margin: "4px 0 2px", fontFamily: "var(--font-display)", fontWeight: 400, fontSize: 28, lineHeight: "32px", textTransform: "uppercase" }}>
        {model.name}
      </h2>
      <p className="muted" style={{ margin: 0, fontSize: 13 }}>
        {model.purpose}
      </p>
      <p className="row muted" style={{ margin: "8px 0 0", gap: 6, fontSize: 13 }}>
        <Icon name="smart_toy" size={16} />
        Доступна агенту в редакторе · контекст {model.context_label}
      </p>
    </div>
  );
}
