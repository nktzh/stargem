import { useEffect, useRef, useState, type FormEvent } from "react";
import type { AuthState } from "@shared/types";
import { api, errorText } from "../../lib/api";
import { checkEmail } from "../../lib/email";
import { Icon } from "../ui/Icon";
import { TitleBar } from "../ui/TitleBar";
import { EmailForm } from "./EmailForm";
import { GuestOffer } from "./GuestOffer";
import { LoginHeader } from "./LoginHeader";
import { WaitingForLink } from "./WaitingForLink";

export function Login({ state, onClose }: { state: AuthState; onClose?: () => void }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const dialog = !!onClose;
  const emailRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const waiting = state.status === "waiting";

  useEffect(() => {
    if (waiting) titleRef.current?.focus();
    else emailRef.current?.focus();
  }, [waiting]);

  useEffect(() => {
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, waiting]);

  function close() {
    if (waiting) void api.auth.cancel();
    onClose?.();
  }

  async function asGuest() {
    if (leaving) return;
    setLeaving(true);
    try {
      await api.auth.guest();
    } catch (e) {
      setError(errorText(e));
      setLeaving(false);
    }
  }

  function changeEmail(value: string) {
    setEmail(value);
    if (error) setError(checkEmail(value));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    const err = checkEmail(email);
    setError(err);
    if (err) return emailRef.current?.focus();
    setSending(true);
    try {
      await api.auth.start(email.trim());
    } catch (e) {
      setError(errorText(e));
    } finally {
      setSending(false);
    }
  }

  const card = (
    <section className={"login-card" + (dialog ? " pop" : "")} aria-labelledby="login-title" role={dialog ? "dialog" : undefined} aria-modal={dialog || undefined}>
      {dialog && (
        <button className="ib dialog-x" aria-label="Закрыть" onClick={close}>
          <Icon name="close" size={18} />
        </button>
      )}
      {state.status === "waiting" ? (
        <WaitingForLink titleRef={titleRef} email={state.email} showGuest={!dialog} onGuest={() => void asGuest()} />
      ) : (
        <>
          <LoginHeader dialog={dialog} />
          <EmailForm inputRef={emailRef} email={email} error={error} sending={sending} onEmail={changeEmail} onSubmit={onSubmit} />
          {!dialog && <GuestOffer leaving={leaving} onContinue={() => void asGuest()} />}
        </>
      )}
    </section>
  );

  if (dialog) {
    return (
      <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
        {card}
      </div>
    );
  }
  return (
    <div className="app">
      <TitleBar />
      <main className="login">{card}</main>
    </div>
  );
}
