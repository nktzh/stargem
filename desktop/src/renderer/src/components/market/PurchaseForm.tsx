import { formatRub } from "../../lib/format";
import { Icon } from "../ui/Icon";
import { VolumeSlider } from "./VolumeSlider";

type PurchaseFormProps = {
  guest: boolean;
  volume: number;
  total: number;
  paying: boolean;
  onVolume: (volume: number) => void;
  onPay: () => void;
};

function PayLabel({ guest, paying }: { guest: boolean; paying: boolean }) {
  if (guest) {
    return (
      <>
        <Icon name="login" size={18} />
        Войти, чтобы купить
      </>
    );
  }
  return <>{paying ? "Оплачиваем…" : "Оплатить"}</>;
}

export function PurchaseForm({ guest, volume, total, paying, onVolume, onPay }: PurchaseFormProps) {
  return (
    <>
      <VolumeSlider volume={volume} onChange={onVolume} />
      <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
        <span className="label">К оплате</span>
        <span className="num" style={{ fontSize: 22 }}>
          {formatRub(total)}
        </span>
      </div>
      <button className="btn primary block tall" onClick={onPay} aria-busy={paying || undefined}>
        <PayLabel guest={guest} paying={paying} />
      </button>
      <p className="muted" style={{ margin: 0, fontSize: 12 }}>
        {guest ? "Покупка токенов привязана к аккаунту — войдите по почте." : "Демо-режим: оплата имитируется, токены зачисляются сразу."}
      </p>
    </>
  );
}
