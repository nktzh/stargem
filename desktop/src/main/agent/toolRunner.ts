import { randomUUID } from "node:crypto";
import type { PlanItem } from "@shared/types";
import { applyEdit, parseArgs, type ToolCall } from "../stream";
import * as ws from "../workspace";
import { MAX_FOUND_FILES, MAX_LIST_ENTRIES, MAX_READ_LINES, MAX_SEARCH_MATCHES } from "./limits";
import { propose } from "./proposals";
import { push, snapshot, type Runtime } from "./runtime";

type Args = Record<string, unknown>;
type Tool = (rt: Runtime, args: Args, name: string) => Promise<string>;

const PLAN_STATUSES: PlanItem["status"][] = ["pending", "in_progress", "done"];

function text(args: Args, key: string): string {
  return typeof args[key] === "string" ? (args[key] as string) : "";
}

function toolItem(rt: Runtime, tool: string, label: string, detail: string, result: string, ok = true) {
  push(rt, { id: randomUUID(), type: "tool", tool, label, detail, result, ok });
}

async function listDir(rt: Runtime, args: Args, name: string) {
  const path = text(args, "path");
  const entries = await ws.list(path);
  toolItem(rt, name, "Папка", path || "/", `${entries.length} элементов`);
  return entries.slice(0, MAX_LIST_ENTRIES).map((e) => (e.kind === "dir" ? e.path + "/" : e.path)).join("\n") || "(пусто)";
}

async function findFiles(rt: Runtime, args: Args, name: string) {
  const pattern = text(args, "pattern");
  const needle = pattern.toLowerCase().replace(/\*/g, "");
  const found: string[] = [];
  for await (const f of ws.walk()) {
    if (f.toLowerCase().includes(needle)) found.push(f);
    if (found.length >= MAX_FOUND_FILES) break;
  }
  toolItem(rt, name, "Поиск файлов", pattern, `${found.length} файлов`);
  return found.join("\n") || "Ничего не найдено.";
}

async function readFile(rt: Runtime, args: Args, name: string) {
  const path = text(args, "path");
  const lines = (await ws.read(path)).split("\n");
  const from = Math.max(1, Number(args.start_line) || 1);
  const to = Math.min(lines.length, Number(args.end_line) || lines.length, from + MAX_READ_LINES - 1);
  toolItem(rt, name, "Чтение", path, `строки ${from}–${to}`);
  const header = `Файл ${path}, строки ${from}–${to} из ${lines.length}:\n`;
  return header + lines.slice(from - 1, to).join("\n");
}

async function search(rt: Runtime, args: Args, name: string) {
  const query = text(args, "query");
  const matches = await ws.search(query, {}, MAX_SEARCH_MATCHES);
  toolItem(rt, name, "Поиск", query, `${matches.length} совпадений`);
  return matches.map((m) => `${m.path}:${m.line}: ${m.text}`).join("\n") || "Ничего не найдено.";
}

async function editFile(rt: Runtime, args: Args, name: string) {
  const path = text(args, "path");
  const before = await ws.read(path);
  const edit = applyEdit(before, text(args, "old_string"), text(args, "new_string"));
  if (!edit.ok) {
    toolItem(rt, name, "Правка", path, "не применена", false);
    return `Ошибка: ${edit.error}`;
  }
  return propose(rt, { kind: "edit", path, before, after: edit.result });
}

async function writeFile(rt: Runtime, args: Args) {
  const path = text(args, "path");
  const before = (await ws.exists(path)) ? await ws.read(path) : "";
  return propose(rt, { kind: "edit", path, before, after: text(args, "content") });
}

async function runCommand(rt: Runtime, args: Args) {
  return propose(rt, { kind: "command", command: text(args, "command") });
}

function cleanPlan(raw: unknown): PlanItem[] {
  const items = (Array.isArray(raw) ? raw : []) as PlanItem[];
  return items.map((i) => ({ title: String(i.title ?? ""), status: PLAN_STATUSES.includes(i.status) ? i.status : "pending" }));
}

async function updatePlan(rt: Runtime, args: Args) {
  const items = cleanPlan(args.items);
  const plan = rt.session.items.findLast((i) => i.type === "plan");
  if (plan && plan.type === "plan") plan.items = items;
  else push(rt, { id: randomUUID(), type: "plan", items });
  snapshot(rt);
  return "План обновлён.";
}

const TOOL_HANDLERS: Record<string, Tool> = {
  list_dir: listDir,
  find_files: findFiles,
  read_file: readFile,
  search,
  edit_file: editFile,
  write_file: writeFile,
  run_command: runCommand,
  update_plan: updatePlan,
};

export async function runTool(rt: Runtime, call: ToolCall): Promise<string> {
  const handler = TOOL_HANDLERS[call.name];
  if (!handler) return `Неизвестный инструмент ${call.name}.`;
  try {
    return await handler(rt, parseArgs(call.arguments), call.name);
  } catch (e) {
    toolItem(rt, call.name, "Ошибка", (e as Error).message, "", false);
    return `Ошибка: ${(e as Error).message}`;
  }
}
