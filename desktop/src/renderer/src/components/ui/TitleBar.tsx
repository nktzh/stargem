import type { ReactNode } from "react";
import { useWindowState } from "../../hooks/useWindowState";
import { WindowControls } from "./WindowControls";

export function TitleBar({ children, label = "Панель окна" }: { children?: ReactNode; label?: string }) {
  const w = useWindowState();
  const mac = w.platform === "darwin";
  const cls = ["header", "titlebar", mac && !w.fullscreen ? "is-mac" : "", w.focused ? "" : "is-blurred"].filter(Boolean).join(" ");
  return (
    <header className={cls} aria-label={label}>
      {children}
      {!mac && <WindowControls state={w} />}
    </header>
  );
}
