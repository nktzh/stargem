import { Icon } from "../ui/Icon";

export function InlineError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="err" role="alert" style={{ margin: "4px 0" }}>
      <Icon name="error" size={18} />
      <span className="grow">{message}</span>
      <button className="btn plain sm" onClick={onRetry}>
        Повторить
      </button>
    </div>
  );
}
