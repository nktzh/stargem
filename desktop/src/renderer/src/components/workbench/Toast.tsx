import { Icon } from "../ui/Icon";

export function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div
      className="err"
      role="alert"
      style={{
        position: "fixed",
        right: 16,
        bottom: 48,
        maxWidth: 440,
        zIndex: 50,
        boxShadow: "0 12px 32px rgba(9,9,16,.7)",
        border: "1px solid var(--nebula)",
      }}
    >
      <Icon name="error" size={18} />
      <span className="grow">{message}</span>
      <button className="ib" style={{ width: 24, height: 24 }} aria-label="Закрыть уведомление" onClick={onClose}>
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}
