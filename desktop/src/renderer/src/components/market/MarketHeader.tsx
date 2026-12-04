import { Icon } from "../ui/Icon";
import type { MarketTab } from "./constants";

const TABS: { id: MarketTab; label: string }[] = [
  { id: "catalog", label: "Каталог" },
  { id: "history", label: "Операции" },
];

export function MarketHeader({ tab, onTab, onClose }: { tab: MarketTab; onTab: (tab: MarketTab) => void; onClose: () => void }) {
  return (
    <div className="row" style={{ height: 48, flex: "none", gap: 4, padding: "0 8px 0 16px", borderBottom: "1px solid var(--graphite)" }}>
      <Icon name="storefront" size={18} />
      <span className="label" style={{ color: "var(--silver)", marginLeft: 6 }}>
        Маркетплейс токенов
      </span>
      <div role="tablist" className="row" style={{ gap: 2, marginLeft: 16 }}>
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={"ptab" + (tab === t.id ? " is-active" : "")} onClick={() => onTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="grow" />
      <button className="ib" aria-label="Закрыть маркетплейс" onClick={onClose}>
        <Icon name="close" size={18} />
      </button>
    </div>
  );
}
