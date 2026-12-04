import { Icon } from "../ui/Icon";
import type { TreeMenu } from "./useContextMenu";

export function TreeContextMenu({ menu, onRename, onRemove }: { menu: TreeMenu; onRename: () => void; onRemove: () => void }) {
  return (
    <div className="menu pop" style={{ left: menu.x, top: menu.y, position: "fixed", minWidth: 180 }} role="menu">
      <button className="opt" role="menuitem" onClick={onRename}>
        <Icon name="edit" size={18} />
        Переименовать
      </button>
      <button className="opt" role="menuitem" onClick={onRemove}>
        <Icon name="delete" size={18} />
        Удалить
      </button>
    </div>
  );
}
