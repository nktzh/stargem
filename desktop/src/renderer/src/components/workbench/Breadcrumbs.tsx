import { Icon } from "../ui/Icon";

export function Breadcrumbs({ path }: { path: string }) {
  const crumbs = path.split("/").filter(Boolean);
  return (
    <nav aria-label="Путь к файлу" className="crumbs">
      {crumbs.map((c, i) => (
        <span key={i} className="row" style={{ gap: 4 }}>
          {i > 0 && <Icon name="chevron_right" size={16} />}
          <span className={i === crumbs.length - 1 ? "last" : ""}>{c}</span>
        </span>
      ))}
    </nav>
  );
}
