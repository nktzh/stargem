import { useEffect, useState } from "react";
import type { Balance, Lab, MarketModel, Operation } from "@shared/types";
import { api, errorText } from "../../lib/api";

const EMPTY_BALANCES = { balances: [] as Balance[], total_value_rub: 0 };

function defaultSelection(models: MarketModel[], current: string | undefined): string | undefined {
  if (current && models.some((m) => m.id === current)) return current;
  return models.find((m) => !m.is_free)?.id ?? models[0]?.id;
}

export function useMarketData(guest: boolean, initialModel: string | undefined) {
  const [labs, setLabs] = useState<Lab[]>([]);
  const [models, setModels] = useState<MarketModel[]>([]);
  const [balances, setBalances] = useState<Balance[]>([]);
  const [operations, setOperations] = useState<Operation[]>([]);
  const [selected, setSelected] = useState<string | undefined>(initialModel);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function reload() {
    try {
      const [l, m, b, o] = await Promise.all([
        api.market.labs(),
        api.market.models(),
        guest ? Promise.resolve(EMPTY_BALANCES) : api.market.balances(),
        guest ? Promise.resolve([] as Operation[]) : api.market.operations(),
      ]);
      setLabs(l.filter((x) => x.models_count > 0));
      setModels(m);
      setBalances(b.balances);
      setOperations(o);
      setSelected((s) => defaultSelection(m, s));
      setError("");
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void reload();
  }, [guest]);

  useEffect(() => {
    if (initialModel) setSelected(initialModel);
  }, [initialModel]);

  return { labs, models, balances, operations, selected, setSelected, error, setError, loading, reload };
}
