import { contextBridge, ipcRenderer, type IpcRendererEvent } from "electron";
import type { StargemApi } from "@shared/types";

type Reply<T> = { ok: true; value: T } | { ok: false; error: { code: string; message: string } };

class RemoteError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

async function invoke<T>(channel: string, ...args: unknown[]): Promise<T> {
  const r = (await ipcRenderer.invoke(channel, ...args)) as Reply<T>;
  if (r.ok) return r.value;
  throw new RemoteError(r.error.code, r.error.message);
}

function on<A extends unknown[]>(channel: string, cb: (...args: A) => void) {
  const listener = (_e: IpcRendererEvent, ...args: unknown[]) => cb(...(args as A));
  ipcRenderer.on(channel, listener);
  return () => {
    ipcRenderer.removeListener(channel, listener);
  };
}

const api: StargemApi = {
  auth: {
    state: () => invoke("auth:state"),
    start: (email) => invoke("auth:start", email),
    guest: () => invoke("auth:guest"),
    cancel: () => invoke("auth:cancel"),
    logout: () => invoke("auth:logout"),
    onChange: (cb) => on("auth:changed", cb),
  },
  market: {
    labs: () => invoke("market:labs"),
    models: () => invoke("market:models"),
    balances: () => invoke("market:balances"),
    operations: () => invoke("market:operations"),
    purchase: (modelId, volume) => invoke("market:purchase", modelId, volume),
  },
  ai: { models: () => invoke("ai:models") },
  project: {
    current: () => invoke("project:current"),
    recent: () => invoke("project:recent"),
    open: (path) => invoke("project:open", path),
    close: () => invoke("project:close"),
    list: (dir) => invoke("project:list", dir),
    read: (p) => invoke("project:read", p),
    write: (p, c) => invoke("project:write", p, c),
    create: (p, kind) => invoke("project:create", p, kind),
    rename: (a, b) => invoke("project:rename", a, b),
    remove: (p) => invoke("project:remove", p),
    search: (q, o) => invoke("project:search", q, o),
    files: () => invoke("project:files"),
    git: () => invoke("project:git"),
    onChange: (cb) => on("project:changed", cb),
  },
  terminal: {
    create: (cols, rows) => invoke("terminal:create", cols, rows),
    write: (id, data) => ipcRenderer.send("terminal:write", id, data),
    resize: (id, cols, rows) => ipcRenderer.send("terminal:resize", id, cols, rows),
    kill: (id) => ipcRenderer.send("terminal:kill", id),
    onData: (cb) => on("terminal:data", cb),
    onExit: (cb) => on("terminal:exit", cb),
  },
  agent: {
    sessions: () => invoke("agent:sessions"),
    create: (modelId) => invoke("agent:create", modelId),
    send: (id, text, files) => invoke("agent:send", id, text, files),
    stop: (id) => invoke("agent:stop", id),
    setModel: (id, modelId) => invoke("agent:setModel", id, modelId),
    resolve: (id, pid, accept) => invoke("agent:resolve", id, pid, accept),
    resolveAll: (id, accept) => invoke("agent:resolveAll", id, accept),
    close: (id) => invoke("agent:close", id),
    onEvent: (cb) => on("agent:event", cb),
  },
  app: { openExternal: (url) => invoke("app:openExternal", url) },
  window: {
    state: () => invoke("window:state"),
    minimize: () => ipcRenderer.send("window:minimize"),
    toggleMaximize: () => ipcRenderer.send("window:toggleMaximize"),
    close: () => ipcRenderer.send("window:close"),
    onState: (cb) => on("window:state", cb),
  },
};

contextBridge.exposeInMainWorld("stargem", api);
