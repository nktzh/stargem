import { app, safeStorage } from "electron";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { AuthState, User } from "@shared/types";
import { config } from "./config";

export class ServiceError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

type Tokens = { access: string; accessExp: number; refresh: string; user: User };
type Pending = { requestId: string; pollSecret: string; email: string; expiresAt: string; interval: number };

let tokens: Tokens | null = null;
let pending: Pending | null = null;
let pollTimer: NodeJS.Timeout | undefined;
let refreshing: Promise<boolean> | null = null;
let guest = false;
const listeners = new Set<(s: AuthState) => void>();

const sessionFile = () => join(app.getPath("userData"), "session.bin");
const guestFile = () => join(app.getPath("userData"), "guest.flag");

function setGuest(value: boolean) {
  guest = value;
  try {
    if (value) writeFileSync(guestFile(), "1");
    else rmSync(guestFile(), { force: true });
  } catch {
  }
}

function persist() {
  if (!tokens) {
    rmSync(sessionFile(), { force: true });
    return;
  }
  const data = JSON.stringify({ refresh: tokens.refresh, user: tokens.user });
  const bytes = safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(data) : Buffer.from(data, "utf8");
  writeFileSync(sessionFile(), bytes);
}

export async function restore(): Promise<void> {
  guest = existsSync(guestFile());
  if (!existsSync(sessionFile())) return;
  try {
    const raw = readFileSync(sessionFile());
    const text = safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(raw) : raw.toString("utf8");
    const saved = JSON.parse(text) as { refresh: string; user: User };
    tokens = { access: "", accessExp: 0, refresh: saved.refresh, user: saved.user };
    if (!(await refresh())) {
      if (!tokens) return;
    }
  } catch {
    tokens = null;
    persist();
  }
}

export function state(): AuthState {
  if (tokens) return { status: "signed_in", user: tokens.user };
  if (pending) return { status: "waiting", email: pending.email, expiresAt: pending.expiresAt, guest };
  if (guest) return { status: "guest" };
  return { status: "signed_out" };
}

export function onChange(cb: (s: AuthState) => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function emit() {
  const s = state();
  listeners.forEach((cb) => cb(s));
}

async function json<T>(res: Response): Promise<T> {
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const err = body?.error ?? { code: "http_" + res.status, message: `Сервис ответил ${res.status}` };
    throw new ServiceError(res.status, err.code, err.message);
  }
  return body as T;
}

async function call(url: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    const host = new URL(url).host;
    throw new ServiceError(0, "unreachable", `Сервис ${host} недоступен. Проверьте, что backend запущен.`);
  }
}

type TokenResponse = { access_token: string; refresh_token: string; expires_in: number; user: User };

function accept(t: TokenResponse) {
  tokens = {
    access: t.access_token,
    accessExp: Date.now() + t.expires_in * 1000,
    refresh: t.refresh_token,
    user: t.user,
  };
  persist();
  if (guest) setGuest(false);
}


export async function start(email: string): Promise<AuthState> {
  cancel();
  const res = await call(`${config.authUrl}/v1/auth/magic-link`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email }),
  });
  const r = await json<{ request_id: string; poll_secret: string; expires_at: string; poll_interval_secs: number }>(res);
  pending = { requestId: r.request_id, pollSecret: r.poll_secret, email: email.trim(), expiresAt: r.expires_at, interval: r.poll_interval_secs };
  schedulePoll();
  emit();
  return state();
}

function schedulePoll() {
  clearTimeout(pollTimer);
  if (!pending) return;
  pollTimer = setTimeout(poll, pending.interval * 1000);
}

async function poll() {
  const p = pending;
  if (!p) return;
  try {
    const res = await call(`${config.authUrl}/v1/auth/magic-link/poll`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ request_id: p.requestId, poll_secret: p.pollSecret }),
    });
    if (pending !== p) return; 
    if (res.status === 202) return schedulePoll();
    const body = await json<TokenResponse & { status: string }>(res);
    pending = null;
    accept(body);
    emit();
  } catch (e) {
    if (pending !== p) return;
    if (e instanceof ServiceError && (e.status === 410 || e.status === 404 || e.status === 409)) {
      pending = null;
      emit();
    } else {
      schedulePoll(); 
    }
  }
}

export function continueAsGuest(): AuthState {
  clearTimeout(pollTimer);
  pending = null;
  setGuest(true);
  emit();
  return state();
}

export function isSignedIn(): boolean {
  return tokens !== null;
}

export function cancel(): AuthState {
  clearTimeout(pollTimer);
  pending = null;
  emit();
  return state();
}

export async function logout(): Promise<AuthState> {
  const t = tokens;
  tokens = null;
  setGuest(false);
  persist();
  emit();
  if (t) {
    await call(`${config.authUrl}/v1/auth/logout`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ refresh_token: t.refresh }),
    }).catch(() => undefined);
  }
  return state();
}

async function refresh(): Promise<boolean> {
  if (!tokens) return false;
  refreshing ??= (async () => {
    const t = tokens!;
    try {
      const res = await call(`${config.authUrl}/v1/auth/refresh`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ refresh_token: t.refresh }),
      });
      accept(await json<TokenResponse>(res));
      emit();
      return true;
    } catch (e) {
      if (e instanceof ServiceError && e.status === 401) {
        tokens = null;
        persist();
        emit();
      }
      return false;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

async function accessToken(): Promise<string> {
  if (!tokens) throw new ServiceError(401, "unauthorized", "Нужен вход в аккаунт.");
  if (Date.now() > tokens.accessExp - 30_000) {
    if (!(await refresh()) && !tokens?.access) {
      throw new ServiceError(401, "unauthorized", "Сессия истекла. Войдите снова.");
    }
  }
  return tokens!.access;
}

export async function authed(url: string, init: RequestInit = {}): Promise<Response> {
  const send = async () =>
    call(url, { ...init, headers: { ...(init.headers ?? {}), authorization: `Bearer ${await accessToken()}` } });
  let res = await send();
  if (res.status === 401 && (await refresh())) res = await send();
  return res;
}

export async function maybeAuthed(url: string, init: RequestInit = {}): Promise<Response> {
  return tokens ? authed(url, init) : call(url, init);
}

export async function authedJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  return json<T>(await authed(url, init));
}

export async function publicJson<T>(url: string): Promise<T> {
  return json<T>(await call(url));
}

export { json as readJson };
