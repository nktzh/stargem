import type { User } from "@shared/types";
import { api } from "../../lib/api";
import { initials } from "../../lib/format";
import { Icon } from "../ui/Icon";

export function WelcomeAccount({ user, onSignIn }: { user: User | null; onSignIn: () => void }) {
  if (!user) {
    return (
      <>
        <span className="muted" style={{ fontSize: 13 }}>
          Гостевой режим
        </span>
        <button className="btn plain sm" onClick={onSignIn}>
          <Icon name="login" size={16} />
          Войти
        </button>
        <span className="avatar is-guest" aria-hidden="true">
          <Icon name="person" size={18} />
        </span>
      </>
    );
  }
  return (
    <>
      <span className="muted" style={{ fontSize: 13 }}>
        {user.email}
      </span>
      <button className="btn plain sm" onClick={() => void api.auth.logout()}>
        <Icon name="logout" size={16} />
        Выйти
      </button>
      <span className="avatar" aria-hidden="true">
        {initials(user.display_name)}
      </span>
    </>
  );
}
