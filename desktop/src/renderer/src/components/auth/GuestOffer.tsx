import { Icon } from "../ui/Icon";

export function GuestOffer({ leaving, onContinue }: { leaving: boolean; onContinue: () => void }) {
  return (
    <div className="guest-offer">
      <div className="or" aria-hidden="true">
        <span>или</span>
      </div>
      <button className="btn ghost block tall" type="button" onClick={onContinue} aria-busy={leaving || undefined}>
        <Icon name="arrow_forward" size={18} />
        Продолжить без входа
      </button>
      <p className="muted" style={{ margin: 0, fontSize: 13, lineHeight: "19px" }}>
        Без аккаунта работают бесплатные модели. Платные модели и покупка токенов — после входа.
      </p>
    </div>
  );
}
