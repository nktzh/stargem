import type { ReactNode } from "react";
import type { NavItem } from "./types";

type ResultRowProps = {
  item: NavItem;
  index: number;
  cursor: number;
  active: string | null;
  onHover: (index: number) => void;
  onOpen: (item: NavItem) => void;
  extra?: ReactNode;
  children: ReactNode;
};

export function rowKey(item: NavItem, index: number): string {
  return `${item.kind}:${item.path}:${"line" in item ? item.line : ""}:${index}`;
}

export function ResultRow({ item, index, cursor, active, onHover, onOpen, extra, children }: ResultRowProps) {
  const deleted = item.kind === "file" && item.status === "D";
  const current = index === cursor;
  const className =
    "tree-row hit" +
    (current ? " is-cursor" : "") +
    (item.path === active && item.kind !== "dir" ? " is-active" : "") +
    (deleted ? " is-deleted" : "");

  return (
    <div className="hit-wrap">
      <button
        id={`hit-${index}`}
        data-idx={index}
        role="option"
        aria-selected={current}
        aria-disabled={deleted || undefined}
        className={className}
        onMouseMove={() => !current && onHover(index)}
        onClick={() => onOpen(item)}
        title={deleted ? `${item.path} — удалён` : item.path}
      >
        {children}
      </button>
      {extra}
    </div>
  );
}

