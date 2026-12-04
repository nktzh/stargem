import { Icon } from "../ui/Icon";

export function AgentHeader({ count, onNew, onClose }: { count: number; onNew: () => void; onClose: () => void }) {
  return (
    <div className="panel-head" style={{ gap: 8 }}>
      <span className="label" style={{ color: "var(--silver)" }}>
        Агенты
      </span>
      <span className="mono" style={{ fontSize: 12, fontWeight: 700, background: "var(--nebula)", borderRadius: 4, padding: "1px 6px" }}>
        {count}
      </span>
      <div className="grow" />
      <button className="btn ghost sm" style={{ borderRadius: 8 }} onClick={onNew}>
        <Icon name="add" size={16} />
        Новый агент
      </button>
      <button className="ib" aria-label="Закрыть панель агента" onClick={onClose}>
        <Icon name="right_panel_close" size={18} />
      </button>
    </div>
  );
}
