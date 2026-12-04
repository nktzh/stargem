import type { KeyboardEvent } from "react";
import { Icon } from "../ui/Icon";
import { rowIndent } from "./types";

type DraftRowProps = {
  depth: number;
  icon: string;
  value: string;
  onChange: (value: string) => void;
  onCommit: () => void;
  onCancel: () => void;
};

export function DraftRow({ depth, icon, value, onChange, onCommit, onCancel }: DraftRowProps) {
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") onCommit();
    if (e.key === "Escape") onCancel();
  };

  return (
    <div className="tree-row" style={{ paddingLeft: rowIndent(depth) }}>
      <span className="chev" />
      <Icon name={icon} size={18} />
      <input
        className="tree-input"
        autoFocus
        value={value}
        aria-label="Имя"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKey}
        onBlur={onCommit}
      />
    </div>
  );
}
