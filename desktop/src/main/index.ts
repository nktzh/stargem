import { BrowserWindow, app, ipcMain, shell } from "electron";
import { join } from "node:path";
import type { AiModel, Balance, Lab, MarketModel, Operation, SearchOptions, WindowState } from "@shared/types";
import * as agent from "./agent";
import * as auth from "./auth";
import { config } from "./config";
import * as terminal from "./terminal";
import * as ws from "./workspace";

let win: BrowserWindow | null = null;
const toolModels = new Map<string, boolean>();

function send(channel: string, ...args: unknown[]) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, ...args);
}

function windowState(): WindowState {
  return {
    maximized: !!win && !win.isDestroyed() && win.isMaximized(),
    fullscreen: !!win && !win.isDestroyed() && win.isFullScreen(),
    focused: !!win && !win.isDestroyed() && win.isFocused(),
    platform: process.platform,
  };
}

const appIcon = join(__dirname, "../../resources", process.platform === "win32" ? "icon.ico" : "icon.png");

function createWindow() {
  const mac = process.platform === "darwin";
  win = new BrowserWindow({
    width: 1600,
    height: 960,
    minWidth: 1100,
    minHeight: 680,
    backgroundColor: "#090910",
    title: "Stargem",
    icon: appIcon,
    autoHideMenuBar: true,
    ...(mac ? { titleBarStyle: "hiddenInset" as const, trafficLightPosition: { x: 14, y: 18 } } : { frame: false }),
    show: false,
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.once("ready-to-show", () => win?.show());
  const pushState = () => send("window:state", windowState());
  for (const ev of ["maximize", "unmaximize", "enter-full-screen", "leave-full-screen", "focus", "blur", "restore"] as const) {
    win.on(ev as "maximize", pushState);
  }
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) void shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!url.startsWith("http://localhost:5173") && !url.startsWith("file:")) e.preventDefault();
  });

  if (process.env.ELECTRON_RENDERER_URL) void win.loadURL(process.env.ELECTRON_RENDERER_URL);
  else void win.loadFile(join(__dirname, "../renderer/index.html"));
}

function handle<A extends unknown[], R>(channel: string, fn: (...args: A) => R | Promise<R>) {
  ipcMain.handle(channel, async (_e, ...args) => {
    try {
      return { ok: true, value: await fn(...(args as A)) };
    } catch (err) {
      const e = err as auth.ServiceError;
      return { ok: false, error: { code: e.code ?? "error", message: e.message ?? String(err) } };
    }
  });
}

function registerIpc() {
  handle("auth:state", () => auth.state());
  handle("auth:start", (email: string) => auth.start(email));
  handle("auth:guest", () => auth.continueAsGuest());
  handle("auth:cancel", () => auth.cancel());
  handle("auth:logout", () => auth.logout());
  auth.onChange((s) => send("auth:changed", s));

  handle("market:labs", () => auth.publicJson<Lab[]>(`${config.marketUrl}/v1/market/labs`));
  handle("market:models", () => auth.publicJson<MarketModel[]>(`${config.marketUrl}/v1/market/models`));
  handle("market:balances", () =>
    auth.authedJson<{ balances: Balance[]; total_value_rub: number }>(`${config.marketUrl}/v1/market/me/balances`),
  );
  handle("market:operations", () => auth.authedJson<Operation[]>(`${config.marketUrl}/v1/market/me/operations?limit=100`));
  handle("market:purchase", (modelId: string, volume: number) =>
    auth.authedJson(`${config.marketUrl}/v1/market/purchases`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ model_id: modelId, volume_millions: volume }),
    }),
  );

  handle("ai:models", async () => {
    const list = await auth.publicJson<AiModel[]>(`${config.aiUrl}/v1/ai/models`);
    for (const m of list) toolModels.set(m.id, m.tools);
    return list;
  });

  handle("project:current", () => ws.current());
  handle("project:recent", () => ws.recent());
  handle("project:open", (path?: string) => ws.open(win!, path));
  handle("project:close", () => {
    terminal.killAll();
    ws.close();
  });
  handle("project:list", (dir: string) => ws.list(dir));
  handle("project:read", (p: string) => ws.read(p));
  handle("project:write", (p: string, c: string) => ws.write(p, c));
  handle("project:create", (p: string, kind: "file" | "dir") => ws.create(p, kind));
  handle("project:rename", (a: string, b: string) => ws.move(a, b));
  handle("project:remove", (p: string) => ws.remove(p));
  handle("project:search", (q: string, o?: SearchOptions) => ws.search(String(q ?? ""), { caseSensitive: !!o?.caseSensitive, wholeWord: !!o?.wholeWord }));
  handle("project:files", () => ws.files());
  handle("project:git", () => ws.gitInfo());
  ws.onChange((paths) => send("project:changed", { paths }));

  handle("terminal:create", (cols: number, rows: number) =>
    terminal.create(ws.current(), cols, rows, (id, d) => send("terminal:data", id, d), (id, code) => send("terminal:exit", id, code)),
  );
  ipcMain.on("terminal:write", (_e, id: string, data: string) => terminal.write(id, data));
  ipcMain.on("terminal:resize", (_e, id: string, c: number, r: number) => terminal.resize(id, c, r));
  ipcMain.on("terminal:kill", (_e, id: string) => terminal.kill(id));

  agent.init((e) => send("agent:event", e), (id) => toolModels.get(id) ?? true);
  handle("agent:sessions", () => agent.list());
  handle("agent:create", (modelId: string) => agent.create(modelId));
  handle("agent:send", (id: string, text: string, files: string[]) => agent.send(id, text, files));
  handle("agent:stop", (id: string) => agent.stop(id));
  handle("agent:setModel", (id: string, modelId: string) => agent.setModel(id, modelId));
  handle("agent:resolve", (id: string, pid: string, accept: boolean) => agent.resolve(id, pid, accept));
  handle("agent:resolveAll", (id: string, accept: boolean) => agent.resolveAll(id, accept));
  handle("agent:close", (id: string) => agent.close(id));

  handle("window:state", () => windowState());
  ipcMain.on("window:minimize", () => win?.minimize());
  ipcMain.on("window:toggleMaximize", () => {
    if (!win) return;
    if (win.isFullScreen()) win.setFullScreen(false);
    else if (win.isMaximized()) win.unmaximize();
    else win.maximize();
  });
  ipcMain.on("window:close", () => win?.close());

  handle("app:openExternal", (url: string) => {
    if (/^https?:\/\//.test(url)) return shell.openExternal(url);
  });
}

app.whenReady().then(async () => {
  app.setAppUserModelId("dev.stargem.desktop");
  if (process.platform === "darwin") app.dock?.setIcon(appIcon);
  registerIpc();
  await auth.restore();
  createWindow();
});

app.on("window-all-closed", () => {
  terminal.killAll();
  app.quit();
});
