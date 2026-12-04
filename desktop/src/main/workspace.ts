import { app, dialog, type BrowserWindow } from "electron";
import { execFile } from "node:child_process";
import { existsSync, readFileSync, watch, writeFileSync, type FSWatcher } from "node:fs";
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { DirEntry, FileIndex, GitInfo, SearchMatch, SearchOptions } from "@shared/types";
import { makeMatcher } from "./match";
import { IGNORED_DIRS, resolveInside, toRel } from "./paths";

let root: string | null = null;
let watcher: FSWatcher | null = null;
let changeListener: ((paths: string[]) => void) | null = null;

const recentFile = () => join(app.getPath("userData"), "recent.json");

export function current() {
  return root;
}

export function requireRoot(): string {
  if (!root) throw new Error("Проект не открыт.");
  return root;
}

export function recent(): string[] {
  try {
    return (JSON.parse(readFileSync(recentFile(), "utf8")) as string[]).filter((p) => existsSync(p));
  } catch {
    return [];
  }
}

function remember(path: string) {
  const list = [path, ...recent().filter((p) => p !== path)].slice(0, 8);
  writeFileSync(recentFile(), JSON.stringify(list));
}

export function onChange(cb: (paths: string[]) => void) {
  changeListener = cb;
}

export async function open(win: BrowserWindow, path?: string): Promise<string | null> {
  let target = path;
  if (!target) {
    const r = await dialog.showOpenDialog(win, { title: "Открыть проект", properties: ["openDirectory", "createDirectory"] });
    if (r.canceled || !r.filePaths[0]) return null;
    target = r.filePaths[0];
  }
  if (!(await stat(target)).isDirectory()) throw new Error("Это не папка.");
  close();
  root = target;
  remember(target);
  startWatch(target);
  return root;
}

export function close() {
  watcher?.close();
  watcher = null;
  root = null;
}

function startWatch(dir: string) {
  let pending = new Set<string>();
  let timer: NodeJS.Timeout | undefined;
  try {
    watcher = watch(dir, { recursive: true }, (_event, file) => {
      if (!file) return;
      const rel = String(file).split(/[\\/]/);
      if (rel.some((part) => IGNORED_DIRS.has(part) && part !== ".git")) return;
      pending.add(rel.join("/"));
      clearTimeout(timer);
      timer = setTimeout(() => {
        const paths = [...pending];
        pending = new Set();
        changeListener?.(paths);
      }, 250);
    });
  } catch {
    watcher = null; 
  }
}

export async function list(rel: string): Promise<DirEntry[]> {
  const r = requireRoot();
  const dir = resolveInside(r, rel);
  const entries = await readdir(dir, { withFileTypes: true });
  return entries
    .filter((e) => e.name !== ".git")
    .map((e) => ({ name: e.name, path: toRel(r, join(dir, e.name)), kind: e.isDirectory() ? ("dir" as const) : ("file" as const) }))
    .sort((a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name, "ru") : a.kind === "dir" ? -1 : 1));
}

const MAX_READ = 2 * 1024 * 1024;

export async function read(rel: string): Promise<string> {
  const abs = resolveInside(requireRoot(), rel);
  const s = await stat(abs);
  if (s.size > MAX_READ) throw new Error(`Файл слишком большой (${Math.round(s.size / 1024)} КБ).`);
  const buf = await readFile(abs);
  if (buf.subarray(0, 8000).includes(0)) throw new Error("Двоичный файл — открыть в редакторе нельзя.");
  return buf.toString("utf8");
}

export async function exists(rel: string): Promise<boolean> {
  try {
    await stat(resolveInside(requireRoot(), rel));
    return true;
  } catch {
    return false;
  }
}

export async function write(rel: string, content: string) {
  const abs = resolveInside(requireRoot(), rel);
  await mkdir(dirname(abs), { recursive: true });
  await writeFile(abs, content, "utf8");
}

export async function create(rel: string, kind: "file" | "dir") {
  const abs = resolveInside(requireRoot(), rel);
  if (existsSync(abs)) throw new Error("Такой файл или папка уже есть.");
  if (kind === "dir") await mkdir(abs, { recursive: true });
  else {
    await mkdir(dirname(abs), { recursive: true });
    await writeFile(abs, "", "utf8");
  }
}

export async function move(from: string, to: string) {
  const r = requireRoot();
  const dst = resolveInside(r, to);
  if (existsSync(dst)) throw new Error("Такой файл или папка уже есть.");
  await rename(resolveInside(r, from), dst);
}

export async function remove(rel: string) {
  if (!rel) throw new Error("Нельзя удалить корень проекта.");
  await rm(resolveInside(requireRoot(), rel), { recursive: true, force: true });
}

export async function* walk(rel = "", limit = 20_000): AsyncGenerator<string> {
  const r = requireRoot();
  const stack = [resolveInside(r, rel)];
  let count = 0;
  while (stack.length) {
    const dir = stack.pop()!;
    let entries;
    try {
      entries = await readdir(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      if (e.isDirectory()) {
        if (!IGNORED_DIRS.has(e.name)) stack.push(join(dir, e.name));
      } else if (e.isFile()) {
        if (++count > limit) return;
        yield toRel(r, join(dir, e.name));
      }
    }
  }
}

const FILE_INDEX_LIMIT = 20_000;

export async function files(): Promise<FileIndex> {
  const list: string[] = [];
  for await (const rel of walk("", FILE_INDEX_LIMIT + 1)) list.push(rel);
  const truncated = list.length > FILE_INDEX_LIMIT;
  if (truncated) list.length = FILE_INDEX_LIMIT;
  return { files: list, truncated };
}

export async function search(query: string, opts: SearchOptions = {}, max = 300): Promise<SearchMatch[]> {
  const q = query.trim().slice(0, 500);
  if (!q) return [];
  const matches = makeMatcher(q, opts);
  const r = requireRoot();
  const out: SearchMatch[] = [];
  for await (const rel of walk()) {
    const abs = resolveInside(r, rel);
    let s;
    try {
      s = await stat(abs);
    } catch {
      continue;
    }
    if (s.size > 1024 * 1024) continue;
    const buf = await readFile(abs).catch(() => null);
    if (!buf || buf.subarray(0, 8000).includes(0)) continue;
    const lines = buf.toString("utf8").split("\n");
    for (let i = 0; i < lines.length; i++) {
      if (matches(lines[i])) {
        out.push({ path: rel, line: i + 1, text: lines[i].trim().slice(0, 240) });
        if (out.length >= max) return out;
      }
    }
  }
  return out;
}

function git(args: string[], cwd: string): Promise<string> {
  return new Promise((ok) => {
    execFile("git", args, { cwd, timeout: 5000, windowsHide: true, maxBuffer: 8 * 1024 * 1024 }, (err, stdout) => ok(err ? "" : stdout));
  });
}

export async function gitInfo(): Promise<GitInfo> {
  const r = root;
  if (!r) return { branch: null, changes: {} };
  const branch = (await git(["rev-parse", "--abbrev-ref", "HEAD"], r)).trim() || null;
  const changes: Record<string, string> = {};
  if (branch) {
    const prefix = (await git(["rev-parse", "--show-prefix"], r)).trim();
    for (const line of (await git(["status", "--porcelain", "-uall"], r)).split("\n")) {
      if (line.length < 4) continue;
      const code = line.slice(0, 2);
      let file = line.slice(3).trim();
      if (file.includes(" -> ")) file = file.split(" -> ")[1];
      file = file.replace(/^"|"$/g, "");
      if (prefix && !file.startsWith(prefix)) continue;
      file = file.slice(prefix.length);
      changes[file] = code.includes("?") ? "U" : code.includes("A") ? "A" : code.includes("D") ? "D" : "M";
    }
  }
  return { branch, changes };
}
