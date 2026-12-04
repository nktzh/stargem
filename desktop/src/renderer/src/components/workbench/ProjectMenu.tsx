import { api } from "../../lib/api";
import { Icon } from "../ui/Icon";

type ProjectMenuProps = {
  projectName: string;
  root: string;
  recent: string[];
  open: boolean;
  onToggle: () => void;
  onSwitchProject: (path: string | null) => Promise<void>;
};

function folderName(path: string): string | undefined {
  return path.split(/[\\/]/).pop();
}

export function ProjectMenu({ projectName, root, recent, open, onToggle, onSwitchProject }: ProjectMenuProps) {
  const others = recent.filter((p) => p !== root);

  function openFolder() {
    void api.project.open().then((p) => {
      if (p) void onSwitchProject(p);
    });
  }

  return (
    <div style={{ position: "relative" }}>
      <button
        className="btn plain"
        style={{ padding: "0 8px" }}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
      >
        <Icon name="deployed_code" size={18} />
        {projectName}
        <Icon name="unfold_more" size={16} className="muted" />
      </button>
      {open && (
        <div className="menu pop" role="menu" style={{ top: 38, left: 0, width: 360 }}>
          <button className="opt" role="menuitem" onClick={openFolder}>
            <Icon name="folder_open" size={18} />
            Открыть папку…
          </button>
          {others.length > 0 && (
            <div className="label" style={{ fontSize: 12, padding: "8px 8px 4px" }}>
              Недавние
            </div>
          )}
          {others.map((p) => (
            <button key={p} className="opt" role="menuitem" title={p} onClick={() => void onSwitchProject(p)}>
              <Icon name="deployed_code" size={18} />
              <span className="ellipsis">{folderName(p)}</span>
              <span className="muted ellipsis grow" style={{ fontSize: 12 }}>
                {p}
              </span>
            </button>
          ))}
          <div aria-hidden="true" style={{ height: 1, background: "var(--graphite)", margin: 4 }} />
          <button className="opt" role="menuitem" onClick={() => void onSwitchProject(null)}>
            <Icon name="close" size={18} />
            Закрыть проект
          </button>
        </div>
      )}
    </div>
  );
}
