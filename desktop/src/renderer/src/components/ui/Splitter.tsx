import { useState, type KeyboardEvent, type PointerEvent } from "react";

const STEP = 16;
const STEP_LARGE = 64;
const RESIZE_CLASSES = ["is-resizing", "is-resizing-x", "is-resizing-y"];

type Axis = "x" | "y";

function arrowKeys(axis: Axis, sign: 1 | -1): { grow: string; shrink: string } {
  if (axis === "x") return sign > 0 ? { grow: "ArrowRight", shrink: "ArrowLeft" } : { grow: "ArrowLeft", shrink: "ArrowRight" };
  return sign > 0 ? { grow: "ArrowDown", shrink: "ArrowUp" } : { grow: "ArrowUp", shrink: "ArrowDown" };
}

export function Splitter({
  axis,
  sign,
  value,
  min,
  max,
  room,
  fallback,
  label,
  measure,
  className = "",
  onChange,
}: {
  axis: Axis;
  sign: 1 | -1;
  value: number;
  min: number;
  max: number;
  room: () => number;
  fallback: number;
  label: string;
  measure?: () => number;
  className?: string;
  onChange: (v: number) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const limit = (v: number, extra: number) => Math.round(Math.min(Math.max(v, min), Math.max(min, Math.min(max, extra))));

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    e.preventDefault();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const start = axis === "x" ? e.clientX : e.clientY;
    const startValue = measure ? measure() : value;
    const upper = startValue + room();
    setDragging(true);
    document.body.classList.add("is-resizing", axis === "x" ? "is-resizing-x" : "is-resizing-y");

    const move = (ev: globalThis.PointerEvent) => {
      const pos = axis === "x" ? ev.clientX : ev.clientY;
      onChange(limit(startValue + sign * (pos - start), upper));
    };
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      setDragging(false);
      document.body.classList.remove(...RESIZE_CLASSES);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const { grow, shrink } = arrowKeys(axis, sign);
    const step = e.shiftKey ? STEP_LARGE : STEP;
    const current = measure ? measure() : value;
    let next: number | null = null;
    if (e.key === grow) next = current + step;
    else if (e.key === shrink) next = current - step;
    else if (e.key === "Home") next = min;
    else if (e.key === "End") next = max;
    if (next === null) return;
    e.preventDefault();
    onChange(limit(next, current + room()));
  }

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-orientation={axis === "x" ? "vertical" : "horizontal"}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      title={`${label}. Двойной щелчок — исходный размер`}
      className={`splitter splitter-${axis} ${className}` + (dragging ? " is-dragging" : "")}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      onDoubleClick={() => onChange(limit(fallback, value + room()))}
    />
  );
}
