import { useState } from "react";
import type { AgentSession, AiModel } from "@shared/types";
import { api, errorText } from "../../lib/api";
import { formatInt } from "../../lib/format";
import { STORAGE_KEYS } from "../../lib/storageKeys";
import { Icon } from "../ui/Icon";
import { ModelIcon } from "../ui/ModelIcon";
import { ContextChips } from "./ContextChips";
import { ModelMenu } from "./ModelMenu";
import { useDismissable } from "./useDismissable";

type ComposerProps = {
  guest: boolean;
  session: AgentSession | null;
  model: AiModel | null;
  models: AiModel[];
  balances: Record<string, number>;
  activeFile: string | null;
  onSignIn: () => void;
  onOpenMarket: () => void;
};

function isBusy(session: AgentSession | null): boolean {
  return session?.status === "running" || session?.status === "waiting_approval";
}

function BalanceBadge({ balance }: { balance: number | null }) {
  return (
    <span className="mono muted row" style={{ fontSize: 13, gap: 4, paddingRight: 6 }} title="Баланс токенов модели">
      <Icon name={balance === null ? "money_off" : "toll"} size={16} />
      {balance === null ? "Бесплатно" : formatInt(balance)}
    </span>
  );
}

export function Composer({ guest, session, model, models, balances, activeFile, onSignIn, onOpenMarket }: ComposerProps) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useDismissable();
  const running = isBusy(session);
  const balance = model && !model.free ? (balances[model.id] ?? 0) : null;

  async function send() {
    if (!session || !text.trim() || running) return;
    setError("");
    const msg = text;
    setText("");
    try {
      await api.agent.send(session.id, msg, files);
      setFiles([]);
    } catch (e) {
      setText(msg);
      setError(errorText(e));
    }
  }

  function pickModel(next: AiModel, locked: boolean) {
    setMenuOpen(false);
    if (locked) return onSignIn();
    if (session) void api.agent.setModel(session.id, next.id);
    localStorage.setItem(STORAGE_KEYS.model, next.id);
  }

  return (
    <div className="composer">
      {menuOpen && (
        <ModelMenu
          guest={guest}
          models={models}
          balances={balances}
          selectedId={session?.modelId}
          onPick={pickModel}
          onSignIn={onSignIn}
          onOpenMarket={onOpenMarket}
        />
      )}
      {error && (
        <p className="err" role="alert" style={{ margin: "0 0 6px" }}>
          <Icon name="error" size={18} />
          {error}
        </p>
      )}
      <div className="card">
        <ContextChips
          files={files}
          activeFile={activeFile}
          onAdd={(path) => setFiles((l) => [...l, path])}
          onRemove={(path) => setFiles((l) => l.filter((x) => x !== path))}
        />
        <label htmlFor="agent-input" className="sr">
          Сообщение агенту
        </label>
        <textarea
          id="agent-input"
          rows={2}
          placeholder={session ? "Опишите задачу. Enter — отправить, Shift+Enter — новая строка" : "Создайте агента"}
          value={text}
          disabled={!session}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void send();
            }
          }}
        />
        <div className="row" style={{ gap: 2 }}>
          <button
            className="btn sm plain"
            aria-haspopup="listbox"
            aria-expanded={menuOpen}
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((o) => !o);
            }}
          >
            <ModelIcon lab={model?.lab} model={model?.id} size={16} />
            {model?.name ?? "Модель"}
            <Icon name={menuOpen ? "expand_less" : "expand_more"} size={16} />
          </button>
          <div className="grow" />
          <BalanceBadge balance={balance} />
          {running ? (
            <button className="stop" aria-label="Остановить агента" onClick={() => session && void api.agent.stop(session.id)}>
              <Icon name="stop" size={18} fill />
            </button>
          ) : (
            <button className="stop" aria-label="Отправить" disabled={!text.trim() || !session} onClick={() => void send()}>
              <Icon name="arrow_upward" size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
