import type { AgentSession, AiModel } from "@shared/types";
import { formatInt, languageLabel } from "../../lib/format";
import { Icon } from "../ui/Icon";
import { ModelIcon } from "../ui/ModelIcon";

export type AgentActivity = "waiting" | "running" | null;

type StatusBarProps = {
  guest: boolean;
  branch: string | null;
  changes: number;
  agentActivity: AgentActivity;
  session: AgentSession | null;
  model: AiModel | null;
  file: string | null;
  cursor: { line: number; col: number } | null;
  onSignIn: () => void;
};

export function agentActivity(sessions: AgentSession[]): AgentActivity {
  if (sessions.find((s) => s.status === "waiting_approval")) return "waiting";
  return sessions.some((s) => s.status === "running") ? "running" : null;
}

export function StatusBar({ guest, branch, changes, agentActivity, session, model, file, cursor, onSignIn }: StatusBarProps) {
  return (
    <footer className="footer">
      {guest && (
        <button className="status" onClick={onSignIn} title="Войти в аккаунт">
          <Icon name="person" size={16} />
          Гостевой режим
        </button>
      )}
      {branch && (
        <span className="status">
          <Icon name="account_tree" size={16} />
          {branch}
        </span>
      )}
      {changes > 0 && (
        <span className="status">
          <Icon name="edit_note" size={16} />
          {changes}
        </span>
      )}
      <div className="grow" />
      {agentActivity && (
        <span className="status">
          <Icon name="smart_toy" size={16} />
          <span style={{ color: "var(--silver)" }}>{agentActivity === "waiting" ? "Агент ждёт подтверждения" : "Агент работает"}</span>
        </span>
      )}
      {session && model && (
        <span className="status" title="Токены, израсходованные в этой сессии агента">
          <ModelIcon lab={model.lab} model={model.id} size={16} />
          {model.free ? "Бесплатная модель" : `${formatInt(session.tokensUsed)} за сессию`}
        </span>
      )}
      {file && cursor && (
        <span className="status">
          Стр {cursor.line}, стлб {cursor.col}
        </span>
      )}
      {file && <span className="status">UTF-8</span>}
      {file && <span className="status">{languageLabel(file)}</span>}
    </footer>
  );
}
