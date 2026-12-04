import type { Proposal } from "@shared/types";
import { basename, fileIcon } from "../../lib/format";
import { isDirty } from "../editor/documents";
import { Icon } from "../ui/Icon";

const MIDDLE_BUTTON = 1;

type EditorTabsProps = {
  tabs: string[];
  active: string | null;
  diff: Proposal | null;
  onSelect: (path: string) => void;
  onClose: (path: string) => void;
  onCloseDiff: () => void;
};

function DiffTab({ proposal, onClose }: { proposal: Proposal; onClose: () => void }) {
  return (
    <div className="tab is-active" role="tab" aria-selected="true">
      <Icon name="difference" size={16} />
      {basename(proposal.path ?? "")} · дифф
      <button className="x" aria-label="Закрыть дифф" onClick={onClose}>
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}

function FileTab({ path, selected, onSelect, onClose }: { path: string; selected: boolean; onSelect: () => void; onClose: () => void }) {
  const name = basename(path);
  return (
    <div
      role="tab"
      aria-selected={selected}
      className={"tab" + (selected ? " is-active" : "")}
      title={path}
      onClick={onSelect}
      onAuxClick={(e) => e.button === MIDDLE_BUTTON && onClose()}
    >
      <Icon name={fileIcon(path)} size={16} />
      {name}
      {isDirty(path) && <span className="dot" aria-label="Изменён" />}
      <button
        className="x"
        aria-label={`Закрыть ${name}`}
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
      >
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}

export function EditorTabs({ tabs, active, diff, onSelect, onClose, onCloseDiff }: EditorTabsProps) {
  return (
    <div role="tablist" aria-label="Открытые файлы" className="tabs">
      {diff && <DiffTab proposal={diff} onClose={onCloseDiff} />}
      {tabs.map((p) => (
        <FileTab key={p} path={p} selected={!diff && p === active} onSelect={() => onSelect(p)} onClose={() => onClose(p)} />
      ))}
    </div>
  );
}
