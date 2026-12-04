import { Icon } from "../ui/Icon";

type ExplorerToolbarProps = {
  onNewFile: () => void;
  onNewFolder: () => void;
  onRefresh: () => void;
  onCollapseAll: () => void;
};

function ToolButton({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button className="ib" aria-label={label} title={label} onClick={onClick}>
      <Icon name={icon} size={18} />
    </button>
  );
}

export function ExplorerToolbar({ onNewFile, onNewFolder, onRefresh, onCollapseAll }: ExplorerToolbarProps) {
  return (
    <div className="panel-head" style={{ justifyContent: "space-between" }}>
      <span className="label">Проводник</span>
      <div className="row" style={{ gap: 2 }}>
        <ToolButton icon="note_add" label="Новый файл" onClick={onNewFile} />
        <ToolButton icon="create_new_folder" label="Новая папка" onClick={onNewFolder} />
        <ToolButton icon="refresh" label="Обновить" onClick={onRefresh} />
        <ToolButton icon="unfold_less" label="Свернуть всё" onClick={onCollapseAll} />
      </div>
    </div>
  );
}
