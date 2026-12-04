import { Icon } from "../ui/Icon";

type TerminalHeaderProps = { expanded: boolean; onNew: () => void; onToggleExpand?: () => void; onClose: () => void };

export function TerminalHeader({ expanded, onNew, onToggleExpand, onClose }: TerminalHeaderProps) {
  return (
    <div className="row" data-dock-handle style={{ height: 44, flex: "none", gap: 2, padding: "0 8px" }}>
      <div className="row grow">
        <h2 className="ptab is-active" style={{ margin: 0, fontWeight: "inherit" }}>
          <Icon name="terminal" size={16} />
          Терминал
        </h2>
      </div>
      <button className="ib" aria-label="Новый терминал" title="Новый терминал" onClick={onNew}>
        <Icon name="add" size={18} />
      </button>
      {onToggleExpand && (
        <button className="ib" aria-label={expanded ? "Свернуть панель" : "Развернуть панель"} onClick={onToggleExpand}>
          <Icon name={expanded ? "collapse_content" : "expand_content"} size={18} />
        </button>
      )}
      <button className="ib" aria-label="Закрыть панель" onClick={onClose}>
        <Icon name="close" size={18} />
      </button>
    </div>
  );
}
