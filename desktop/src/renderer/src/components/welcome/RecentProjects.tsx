import { Icon } from "../ui/Icon";

function folderName(path: string): string | undefined {
  return path.split(/[\\/]/).pop();
}

export function RecentProjects({ paths, onOpen }: { paths: string[]; onOpen: (path: string) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span className="label">Недавние</span>
      <div className="card" style={{ padding: 4 }}>
        {paths.map((p) => (
          <button key={p} className="opt" onClick={() => onOpen(p)} title={p}>
            <Icon name="deployed_code" size={18} />
            <span style={{ fontWeight: 500 }}>{folderName(p)}</span>
            <span className="muted ellipsis grow" style={{ fontSize: 12 }}>
              {p}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
