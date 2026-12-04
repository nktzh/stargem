import type { AiModel } from "@shared/types";
import { formatInt } from "../../lib/format";
import { Icon } from "../ui/Icon";
import { ModelIcon } from "../ui/ModelIcon";

type ModelOptionProps = { model: AiModel; selected: boolean; locked: boolean; balance: number; onPick: () => void };

function OptionBadge({ model, locked, balance }: { model: AiModel; locked: boolean; balance: number }) {
  if (locked && model.available) {
    return (
      <span className="tag row" style={{ gap: 4 }}>
        <Icon name="lock" size={16} />
        Войти
      </span>
    );
  }
  if (model.free && model.available) return <span className="tag">Бесплатно</span>;
  const note = !model.available ? "нет ключа" : locked || model.free ? "" : `${formatInt(balance)} ток.`;
  return (
    <span className="mono muted" style={{ fontSize: 13 }}>
      {note}
    </span>
  );
}

export function ModelOption({ model, selected, locked, balance, onPick }: ModelOptionProps) {
  return (
    <button
      role="option"
      aria-selected={selected}
      className={"opt" + (selected ? " is-sel" : "")}
      disabled={!model.available}
      title={locked ? `${model.purpose}. Нужен вход в аккаунт.` : model.purpose}
      onClick={onPick}
    >
      <ModelIcon lab={model.lab} model={model.id} size={18} />
      <span className="grow ellipsis" style={{ textAlign: "left", display: "flex", flexDirection: "column", lineHeight: "17px", padding: "5px 0" }}>
        <span className="ellipsis">
          {model.name}
          {!model.tools && <span className="muted"> · только чат</span>}
        </span>
        <span className="muted ellipsis" style={{ fontSize: 12 }}>
          {model.lab}
        </span>
      </span>
      <OptionBadge model={model} locked={locked} balance={balance} />
      <Icon name={selected ? "check" : ""} size={18} />
    </button>
  );
}
