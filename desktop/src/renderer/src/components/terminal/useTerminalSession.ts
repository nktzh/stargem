import { useEffect, useRef, useState } from "react";
import { FitAddon } from "@xterm/addon-fit";
import { Terminal } from "@xterm/xterm";
import { api, errorText } from "../../lib/api";
import { EXIT_MESSAGE, TERMINAL_OPTIONS } from "./theme";

function safeFit(fit: FitAddon) {
  try {
    fit.fit();
  } catch {
    return;
  }
}

export function useTerminalSession() {
  const host = useRef<HTMLDivElement>(null);
  const [session, setSession] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    const term = new Terminal(TERMINAL_OPTIONS);
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(host.current!);
    fit.fit();

    let id: string | null = null;
    let disposed = false;
    const offData = api.terminal.onData((tid, data) => {
      if (tid === id) term.write(data);
    });
    const offExit = api.terminal.onExit((tid) => {
      if (tid === id) term.write(EXIT_MESSAGE);
    });
    api.terminal
      .create(term.cols, term.rows)
      .then((tid) => {
        if (disposed) return api.terminal.kill(tid);
        id = tid;
      })
      .catch((e) => setError(`Терминал не запустился: ${errorText(e)}`));
    const input = term.onData((d) => id && api.terminal.write(id, d));
    const resize = term.onResize(({ cols, rows }) => id && api.terminal.resize(id, cols, rows));
    const observer = new ResizeObserver(() => safeFit(fit));
    observer.observe(host.current!);

    return () => {
      disposed = true;
      observer.disconnect();
      input.dispose();
      resize.dispose();
      offData();
      offExit();
      if (id) api.terminal.kill(id);
      term.dispose();
    };
  }, [session]);

  return { host, error, restart: () => setSession((s) => s + 1) };
}
