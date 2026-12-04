import type { Ref } from "react";
import { Icon } from "../ui/Icon";

const MAX_BADGE = 99;

type RailButtonProps = { icon: string; label: string; open: boolean; badge?: number; onClick: () => void };

function RailButton({ icon, label, open, badge = 0, onClick }: RailButtonProps) {
  return (
    <button className={"rail-btn" + (open ? " is-open" : "")} aria-label={label} aria-pressed={open} title={label} onClick={onClick}>
      <Icon name={icon} size={24} />
      {badge > 0 && (
        <span className="badge" aria-hidden="true">
          {badge > MAX_BADGE ? `${MAX_BADGE}+` : badge}
        </span>
      )}
    </button>
  );
}

type RailProps = {
  ref: Ref<HTMLElement>;
  branch: string | null;
  changes: number;
  explorerOpen: boolean;
  agentOpen: boolean;
  marketOpen: boolean;
  terminalOpen: boolean;
  onToggleExplorer: () => void;
  onShowChanges: () => void;
  onToggleAgent: () => void;
  onToggleMarket: () => void;
  onToggleTerminal: () => void;
};

export function Rail(props: RailProps) {
  return (
    <nav ref={props.ref} className="rail" aria-label="Разделы">
      <RailButton icon="folder_open" label="Проводник (Ctrl+B)" open={props.explorerOpen} onClick={props.onToggleExplorer} />
      <RailButton
        icon="account_tree"
        label={props.branch ? `Изменения в ветке ${props.branch}: ${props.changes}` : "Не git-репозиторий"}
        open={false}
        badge={props.changes}
        onClick={props.onShowChanges}
      />
      <RailButton icon="smart_toy" label="Агенты" open={props.agentOpen} onClick={props.onToggleAgent} />
      <RailButton icon="storefront" label="Маркетплейс токенов" open={props.marketOpen} onClick={props.onToggleMarket} />
      <RailButton icon="terminal" label="Терминал (Ctrl+`)" open={props.terminalOpen} onClick={props.onToggleTerminal} />
    </nav>
  );
}
