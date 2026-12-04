import type { PointerEvent, ReactNode, Ref } from "react";
import type { Dock } from "../../lib/docks";

type DockCellProps = {
  ref?: Ref<HTMLDivElement>;
  dock: Dock;
  open: boolean;
  dragged: boolean;
  width: number;
  onPointerDown: (e: PointerEvent) => void;
  children: ReactNode;
};

export function DockCell({ ref, dock, open, dragged, width, onPointerDown, children }: DockCellProps) {
  return (
    <div
      ref={ref}
      className={`dock-cell dock-${dock}` + (open ? "" : " is-closed") + (dragged ? " is-dragged" : "")}
      style={{ ["--w" as string]: `${width}px` }}
      inert={!open}
      aria-hidden={!open || undefined}
      onPointerDown={onPointerDown}
    >
      {children}
    </div>
  );
}
