import { useEffect, useState } from "react";
import type { User } from "@shared/types";
import { api, errorText } from "../../lib/api";
import mark from "../../mark.svg";
import { Icon } from "../ui/Icon";
import { TitleBar } from "../ui/TitleBar";
import { RecentProjects } from "./RecentProjects";
import { WelcomeAccount } from "./WelcomeAccount";

type WelcomeProps = { user: User | null; onOpen: (path: string) => void; onSignIn: () => void };

export function Welcome({ user, onOpen, onSignIn }: WelcomeProps) {
  const [recent, setRecent] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    void api.project.recent().then(setRecent);
  }, []);

  async function open(path?: string) {
    setError("");
    try {
      const p = await api.project.open(path);
      if (p) onOpen(p);
    } catch (e) {
      setError(errorText(e));
    }
  }

  return (
    <div className="app">
      <TitleBar>
        <img src={mark} alt="Stargem" width={20} height={24} />
        <div className="grow" />
        <WelcomeAccount user={user} onSignIn={onSignIn} />
      </TitleBar>
      <main className="login" style={{ alignItems: "start", paddingTop: "12vh" }}>
        <section className="login-card" style={{ maxWidth: 520, borderColor: "var(--graphite)", borderRadius: 16 }}>
          <header style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <h1 className="login-title">Проекты</h1>
            <p className="lead">Откройте папку проекта — агент будет работать с её файлами.</p>
          </header>
          <button className="btn primary block tall" onClick={() => void open()}>
            <Icon name="folder_open" size={18} />
            Открыть папку
          </button>
          {error && (
            <p className="err" role="alert" style={{ margin: 0 }}>
              <Icon name="error" size={18} />
              {error}
            </p>
          )}
          {recent.length > 0 && <RecentProjects paths={recent} onOpen={(p) => void open(p)} />}
        </section>
      </main>
    </div>
  );
}
