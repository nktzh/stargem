import { randomUUID } from "node:crypto";
import { homedir } from "node:os";
import * as pty from "node-pty";

const terms = new Map<string, pty.IPty>();

function shell(): { file: string; args: string[] } {
  if (process.platform === "win32") return { file: "powershell.exe", args: ["-NoLogo"] };
  return { file: process.env.SHELL || "/bin/bash", args: ["-l"] };
}

export function create(
  cwd: string | null,
  cols: number,
  rows: number,
  onData: (id: string, data: string) => void,
  onExit: (id: string, code: number) => void,
): string {
  const id = randomUUID();
  const { file, args } = shell();
  const p = pty.spawn(file, args, {
    name: "xterm-256color",
    cols: Math.max(cols, 20),
    rows: Math.max(rows, 5),
    cwd: cwd ?? homedir(),
    env: { ...process.env, TERM_PROGRAM: "Stargem" } as Record<string, string>,
  });
  p.onData((d) => onData(id, d));
  p.onExit(({ exitCode }) => {
    terms.delete(id);
    onExit(id, exitCode);
  });
  terms.set(id, p);
  return id;
}

export function write(id: string, data: string) {
  terms.get(id)?.write(data);
}

export function resize(id: string, cols: number, rows: number) {
  try {
    terms.get(id)?.resize(Math.max(cols, 20), Math.max(rows, 5));
  } catch {
  }
}

export function kill(id: string) {
  terms.get(id)?.kill();
  terms.delete(id);
}

export function killAll() {
  for (const id of [...terms.keys()]) kill(id);
}
