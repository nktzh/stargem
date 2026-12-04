import type { FormEvent, Ref } from "react";
import { Icon } from "../ui/Icon";

type EmailFormProps = {
  inputRef: Ref<HTMLInputElement>;
  email: string;
  error: string;
  sending: boolean;
  onEmail: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
};

export function EmailForm({ inputRef, email, error, sending, onEmail, onSubmit }: EmailFormProps) {
  return (
    <form noValidate onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <label className="label" htmlFor="email">
          Почта
        </label>
        <input
          ref={inputRef}
          id="email"
          className="input"
          type="email"
          autoComplete="email"
          spellCheck={false}
          placeholder="name@mail.ru"
          aria-describedby="email-error"
          aria-invalid={error ? true : undefined}
          value={email}
          onChange={(e) => onEmail(e.target.value)}
        />
        <p id="email-error" className="row" style={{ margin: 0, gap: 8, fontSize: 14, alignItems: "flex-start" }} hidden={!error}>
          <Icon name="error" />
          <span>{error}</span>
        </p>
      </div>
      <button className="btn primary block tall" type="submit" aria-busy={sending || undefined}>
        {sending ? "Отправляем…" : "Получить ссылку"}
      </button>
    </form>
  );
}
