import { Icon } from "../ui/Icon";

export function EmptyEditor() {
  return (
    <div className="empty">
      <Icon name="code" size={24} />
      <p style={{ margin: 0, color: "var(--silver)" }}>Откройте файл в проводнике или поручите задачу агенту.</p>
      <p style={{ margin: 0, fontSize: 13 }}>
        <kbd>Ctrl K</kbd> — поиск · <kbd>Ctrl S</kbd> — сохранить · <kbd>Ctrl `</kbd> — терминал
      </p>
    </div>
  );
}
