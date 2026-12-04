import { Icon } from "../ui/Icon";

export function ThreadEmpty() {
  return (
    <div className="empty" style={{ gap: 8 }}>
      <Icon name="smart_toy" size={24} />
      <p style={{ margin: 0, fontSize: 14, color: "var(--silver)" }}>Опишите задачу — агент изучит проект и предложит правки.</p>
      <p style={{ margin: 0, fontSize: 13 }}>Каждую правку и команду вы подтверждаете сами.</p>
    </div>
  );
}
