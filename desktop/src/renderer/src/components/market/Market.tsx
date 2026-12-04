import { useMemo, useState } from "react";
import { api, errorText } from "../../lib/api";
import { Catalog } from "./Catalog";
import { ALL_LABS, VOLUME_DEFAULT, type MarketTab } from "./constants";
import { MarketHeader } from "./MarketHeader";
import { OperationsList } from "./OperationsList";
import { PurchasePanel } from "./PurchasePanel";
import { useMarketData } from "./useMarketData";

type MarketProps = {
  guest: boolean;
  initialModel?: string;
  onClose: () => void;
  onBalancesChanged: () => void;
  onSignIn: () => void;
};

export function Market({ guest, initialModel, onClose, onBalancesChanged, onSignIn }: MarketProps) {
  const data = useMarketData(guest, initialModel);
  const [volume, setVolume] = useState(VOLUME_DEFAULT);
  const [tab, setTab] = useState<MarketTab>("catalog");
  const [paying, setPaying] = useState(false);
  const [notice, setNotice] = useState("");
  const [lab, setLab] = useState(ALL_LABS);
  const [query, setQuery] = useState("");

  const owned = useMemo(() => Object.fromEntries(data.balances.map((b) => [b.model_id, b.tokens])), [data.balances]);
  const model = data.models.find((m) => m.id === data.selected);

  async function pay() {
    if (guest) return onSignIn();
    if (!model || paying) return;
    setPaying(true);
    data.setError("");
    setNotice("");
    try {
      await api.market.purchase(model.id, volume);
      setNotice(`Зачислено ${volume} млн токенов модели ${model.name}.`);
      await data.reload();
      onBalancesChanged();
    } catch (e) {
      data.setError(errorText(e));
    } finally {
      setPaying(false);
    }
  }

  return (
    <section className="panel" aria-label="Маркетплейс токенов" style={{ flex: 1 }}>
      <MarketHeader tab={tab} onTab={setTab} onClose={onClose} />
      <div className="market">
        {tab === "catalog" ? (
          <Catalog
            guest={guest}
            labs={data.labs}
            models={data.models}
            owned={owned}
            selected={data.selected}
            loading={data.loading}
            error={data.error}
            lab={lab}
            query={query}
            onLab={setLab}
            onQuery={setQuery}
            onSelect={data.setSelected}
          />
        ) : (
          <OperationsList operations={data.operations} guest={guest} onSignIn={onSignIn} />
        )}
        <PurchasePanel
          guest={guest}
          model={model}
          owned={model ? (owned[model.id] ?? 0) : 0}
          volume={volume}
          paying={paying}
          notice={notice}
          error={data.error}
          onVolume={setVolume}
          onPay={() => void pay()}
        />
      </div>
    </section>
  );
}
