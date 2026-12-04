import { useEffect, useState } from "react";
import type { WindowState } from "@shared/types";
import { api } from "../lib/api";

const INITIAL: WindowState = { maximized: false, fullscreen: false, focused: true, platform: "win32" };

export function useWindowState(): WindowState {
  const [state, setState] = useState<WindowState>(INITIAL);
  useEffect(() => {
    let alive = true;
    void api.window.state().then((s) => alive && setState(s));
    const off = api.window.onState(setState);
    return () => {
      alive = false;
      off();
    };
  }, []);
  return state;
}
