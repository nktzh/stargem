import type { AgentItem } from "@shared/types";
import { Icon } from "../ui/Icon";

type ErrorItem = Extract<AgentItem, { type: "error" }>;

const SIGN_IN_CODES = new Set(["sign_in_required", "unauthorized"]);

function ErrorAction({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <div style={{ marginTop: 8 }}>
      <button className="btn primary sm" onClick={onClick}>
        <Icon name={icon} size={16} />
        {label}
      </button>
    </div>
  );
}

export function ErrorMessage({ item, onSignIn, onOpenMarket }: { item: ErrorItem; onSignIn: () => void; onOpenMarket: () => void }) {
  return (
    <div className="err" role="alert">
      <Icon name="error" size={18} />
      <div className="grow">
        {item.text}
        {item.code && SIGN_IN_CODES.has(item.code) && <ErrorAction icon="login" label="Войти" onClick={onSignIn} />}
        {item.code === "insufficient_tokens" && <ErrorAction icon="add" label="Купить токены" onClick={onOpenMarket} />}
      </div>
    </div>
  );
}
