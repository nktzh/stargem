import type { Operation } from "@shared/types";
import { formatDate, formatInt, formatRub } from "../../lib/format";
import { Icon } from "../ui/Icon";

const KIND_ICON: Record<string, string> = { purchase: "add_shopping_cart", bonus: "redeem" };
const DEFAULT_KIND_ICON = "smart_toy";

function OperationRow({ op }: { op: Operation }) {
  return (
    <div className="mrow row" style={{ gap: 12, padding: "0 8px", minHeight: 48 }}>
      <Icon name={KIND_ICON[op.kind] ?? DEFAULT_KIND_ICON} size={18} />
      <span className="grow" style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <span className="ellipsis" style={{ color: "var(--silver)" }}>
          {op.title}
        </span>
        <span style={{ fontSize: 12 }}>{formatDate(op.created_at)}</span>
      </span>
      <span className="num" style={{ minWidth: 120 }}>
        {op.tokens > 0 ? "+" : "−"}
        {formatInt(Math.abs(op.tokens))}
      </span>
      <span className="num" style={{ minWidth: 90, color: "var(--moon)" }}>
        {op.amount_rub ? formatRub(op.amount_rub) : "—"}
      </span>
    </div>
  );
}

function SignInPrompt({ onSignIn }: { onSignIn: () => void }) {
  return (
    <div className="empty">
      <Icon name="lock" size={24} />
      <p style={{ margin: 0 }}>История операций доступна после входа.</p>
      <button className="btn primary sm" onClick={onSignIn}>
        <Icon name="login" size={16} />
        Войти
      </button>
    </div>
  );
}

export function OperationsList({ operations, guest, onSignIn }: { operations: Operation[]; guest: boolean; onSignIn: () => void }) {
  return (
    <div className="market-main" style={{ overflow: "auto", padding: "8px 8px 12px" }}>
      {operations.map((op) => (
        <OperationRow key={op.id} op={op} />
      ))}
      {guest ? <SignInPrompt onSignIn={onSignIn} /> : operations.length === 0 && <p className="empty">Операций пока нет.</p>}
    </div>
  );
}
