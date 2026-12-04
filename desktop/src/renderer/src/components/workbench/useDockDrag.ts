import { useState, type PointerEvent as ReactPointerEvent } from "react";
import { dockAt, type Dock, type PanelId } from "../../lib/docks";

export type DockDrag = { panel: PanelId; x: number; y: number; target: Dock | null; moved: boolean };

type Area = { left: number; top: number; width: number; height: number };

const DRAG_THRESHOLD = 6;
const HANDLE = ".panel-head, [data-dock-handle]";
const INTERACTIVE = "button, input, textarea, select, a, [role=tab], [contenteditable=true]";

function canStartDrag(e: ReactPointerEvent): boolean {
  const target = e.target as HTMLElement;
  return e.button === 0 && !!target.closest(HANDLE) && !target.closest(INTERACTIVE);
}

export function useDockDrag(area: () => Area, onDrop: (panel: PanelId, to: Dock) => void) {
  const [drag, setDrag] = useState<DockDrag | null>(null);

  function startDock(e: ReactPointerEvent, panel: PanelId) {
    if (!canStartDrag(e)) return;
    const sx = e.clientX;
    const sy = e.clientY;
    let moved = false;

    const move = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < DRAG_THRESHOLD) return;
      if (!moved) document.body.classList.add("is-docking");
      moved = true;
      setDrag({ panel, x: ev.clientX, y: ev.clientY, target: dockAt(area(), ev.clientX, ev.clientY), moved });
    };
    const finish = (ev: PointerEvent | null) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("keydown", key, true);
      document.body.classList.remove("is-docking");
      setDrag(null);
      if (!moved || !ev) return;
      const to = dockAt(area(), ev.clientX, ev.clientY);
      if (to) onDrop(panel, to);
    };
    const up = (ev: PointerEvent) => finish(ev);
    const cancel = () => finish(null);
    const key = (ev: KeyboardEvent) => {
      if (ev.key !== "Escape") return;
      ev.preventDefault();
      ev.stopPropagation();
      finish(null);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", key, true);
  }

  return { drag, startDock };
}
