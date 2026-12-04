import type { AiModel } from "@shared/types";
import { formatInt } from "../../lib/format";
import { Icon } from "../ui/Icon";
import { ModelIcon } from "../ui/ModelIcon";

type BalancePillProps = {
  model: AiModel;
  balance: number;
  guest: boolean;
  onSignIn: () => void;
  onBuy: () => void;
};

const PILL_BUTTON = { borderRadius: 8, height: 26 };

function PaidBalance({ balance, guest, onSignIn, onBuy }: Omit<BalancePillProps, "model">) {
  return (
    <>
      <Icon name="toll" size={16} className="muted" />
      <span className="mono" style={{ fontSize: 13, fontWeight: 700, margin: "0 4px 0 0" }}>
        {formatInt(balance)}
      </span>
      {guest ? (
        <button className="btn primary sm" style={PILL_BUTTON} onClick={onSignIn}>
          <Icon name="login" size={16} />
          Войти
        </button>
      ) : (
        <button className="btn primary sm" style={PILL_BUTTON} onClick={onBuy}>
          <Icon name="add" size={16} />
          Купить токены
        </button>
      )}
    </>
  );
}

export function BalancePill({ model, balance, guest, onSignIn, onBuy }: BalancePillProps) {
  return (
    <div className="pill" aria-label="Баланс выбранной модели">
      <ModelIcon lab={model.lab} model={model.id} size={16} className="muted" />
      <span className="mono muted" style={{ fontSize: 13 }}>
        {model.name}
      </span>
      <span className="sep" aria-hidden="true" />
      {model.free ? (
        <>
          <Icon name="money_off" size={16} className="muted" />
          <span className="mono" style={{ fontSize: 13, fontWeight: 700, margin: "0 6px 0 0" }}>
            Бесплатно
          </span>
        </>
      ) : (
        <PaidBalance balance={balance} guest={guest} onSignIn={onSignIn} onBuy={onBuy} />
      )}
    </div>
  );
}
