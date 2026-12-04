import type { Ref } from "react";
import { api } from "../../lib/api";
import { Icon } from "../ui/Icon";

type WaitingForLinkProps = {
  titleRef: Ref<HTMLHeadingElement>;
  email: string;
  showGuest: boolean;
  onGuest: () => void;
};

export function WaitingForLink({ titleRef, email, showGuest, onGuest }: WaitingForLinkProps) {
  return (
    <>
      <header style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <h1 ref={titleRef} className="login-title" id="login-title" tabIndex={-1}>
          Проверьте почту
        </h1>
        <p className="lead">
          Отправили ссылку для входа на{" "}
          <span style={{ color: "var(--silver)", fontWeight: 500, overflowWrap: "anywhere" }}>{email}</span>. Откройте
          ссылку — приложение войдёт само.
        </p>
      </header>
      <div className="card row" style={{ gap: 10, padding: "10px 12px", fontSize: 13, color: "var(--moon)" }}>
        <Icon name="terminal" size={18} />
        <span>Пока почта не подключена, ссылка выводится в консоль сервиса авторизации.</span>
      </div>
      <div className="row" style={{ gap: 8, fontSize: 13, color: "var(--moon)" }} role="status">
        <Icon name="progress_activity" size={18} className="spin" />
        Ждём подтверждения…
      </div>
      <button className="btn ghost block tall" type="button" onClick={() => void api.auth.cancel()}>
        Указать другую почту
      </button>
      {showGuest && (
        <button className="btn plain block" type="button" onClick={onGuest}>
          Пока продолжить без входа
        </button>
      )}
    </>
  );
}
