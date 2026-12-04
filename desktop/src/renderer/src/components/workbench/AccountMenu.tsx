import type { User } from "@shared/types";
import { api } from "../../lib/api";
import { initials } from "../../lib/format";
import { Icon } from "../ui/Icon";

type AccountMenuProps = {
  user: User | null;
  open: boolean;
  onToggle: () => void;
  onSignIn: () => void;
  onOpenMarket: () => void;
};

async function signOut() {
  await api.project.close();
  await api.auth.logout();
}

function AccountSummary({ user }: { user: User | null }) {
  if (!user) {
    return (
      <div style={{ padding: "8px 8px 10px" }}>
        <div style={{ fontWeight: 500 }}>Гостевой режим</div>
        <div className="muted" style={{ fontSize: 13 }}>
          Без входа доступны бесплатные модели. Войдите, чтобы покупать токены и работать с платными моделями.
        </div>
      </div>
    );
  }
  return (
    <div style={{ padding: "8px 8px 10px" }}>
      <div style={{ fontWeight: 500 }}>{user.display_name}</div>
      <div className="muted ellipsis" style={{ fontSize: 13 }}>
        {user.email}
      </div>
    </div>
  );
}

export function AccountMenu({ user, open, onToggle, onSignIn, onOpenMarket }: AccountMenuProps) {
  const guest = user === null;

  return (
    <div style={{ position: "relative" }}>
      <button
        className={"avatar" + (guest ? " is-guest" : "")}
        aria-label={guest ? "Гостевой режим" : "Профиль"}
        title={user ? user.display_name : "Гостевой режим — без входа"}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
      >
        {user ? initials(user.display_name) : <Icon name="person" size={18} />}
      </button>
      {open && (
        <div className="menu pop" role="menu" style={{ top: 40, right: 0, width: 300 }}>
          <AccountSummary user={user} />
          {guest && (
            <button className="opt" role="menuitem" onClick={onSignIn}>
              <Icon name="login" size={18} />
              Войти
            </button>
          )}
          <button className="opt" role="menuitem" onClick={onOpenMarket}>
            <Icon name="storefront" size={18} />
            {guest ? "Маркетплейс" : "Маркетплейс и баланс"}
          </button>
          {!guest && (
            <button className="opt" role="menuitem" onClick={() => void signOut()}>
              <Icon name="logout" size={18} />
              Выйти
            </button>
          )}
        </div>
      )}
    </div>
  );
}
