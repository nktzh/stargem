import type { MarketModel } from "@shared/types";
import { formatInt } from "../../lib/format";
import { Icon } from "../ui/Icon";
import { ModelSummary } from "./ModelSummary";
import { PurchaseForm } from "./PurchaseForm";

type PurchasePanelProps = {
  guest: boolean;
  model: MarketModel | undefined;
  owned: number;
  volume: number;
  paying: boolean;
  notice: string;
  error: string;
  onVolume: (volume: number) => void;
  onPay: () => void;
};

function OwnedBalance({ tokens }: { tokens: number }) {
  return (
    <div className="card" style={{ padding: 12, display: "flex", justifyContent: "space-between" }}>
      <span className="muted" style={{ fontSize: 13 }}>
        На балансе
      </span>
      <span className="num">{formatInt(tokens)}</span>
    </div>
  );
}

export function PurchasePanel({ guest, model, owned, volume, paying, notice, error, onVolume, onPay }: PurchasePanelProps) {
  if (!model) {
    return (
      <aside className="market-side" aria-label="Покупка токенов">
        {error && (
          <p className="err" style={{ margin: 16 }}>
            {error}
          </p>
        )}
      </aside>
    );
  }

  return (
    <aside className="market-side" aria-label="Покупка токенов">
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        <ModelSummary model={model} />
        {!guest && !model.is_free && <OwnedBalance tokens={owned} />}
        {model.is_free ? (
          <p className="muted" style={{ margin: 0, fontSize: 13 }}>
            Модель бесплатная — токены покупать не нужно{guest ? ", вход тоже не нужен" : ""}.
          </p>
        ) : (
          <PurchaseForm
            guest={guest}
            volume={volume}
            total={volume * model.price_rub_per_million}
            paying={paying}
            onVolume={onVolume}
            onPay={onPay}
          />
        )}
        {notice && (
          <p className="card row" role="status" style={{ margin: 0, gap: 8, padding: "10px 12px", fontSize: 13 }}>
            <Icon name="check_circle" size={18} />
            {notice}
          </p>
        )}
        {error && (
          <p className="err" role="alert" style={{ margin: 0 }}>
            <Icon name="error" size={18} />
            {error}
          </p>
        )}
      </div>
    </aside>
  );
}
