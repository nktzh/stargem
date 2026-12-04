import { exec } from "node:child_process";
import * as ws from "../workspace";

const SHELL_TIMEOUT_MS = 120_000;
const SHELL_MAX_BUFFER = 4 * 1024 * 1024;

export type ShellResult = { code: number; output: string };

function shellPath(): string {
  return process.platform === "win32" ? "powershell.exe" : "/bin/sh";
}

export function runShell(command: string, signal?: AbortSignal): Promise<ShellResult> {
  return new Promise((done) => {
    const cwd = ws.current() ?? undefined;
    const options = { cwd, shell: shellPath(), timeout: SHELL_TIMEOUT_MS, maxBuffer: SHELL_MAX_BUFFER, windowsHide: true, signal };
    const child = exec(command, options, (err, stdout, stderr) => {
      const output = (stdout + (stderr ? `\n${stderr}` : "")).trim();
      done({ code: err ? ((err as { code?: number }).code ?? 1) : 0, output });
    });
    child.stdin?.end();
  });
}
