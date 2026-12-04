import type { AiModel } from "@shared/types";
import { Icon } from "../ui/Icon";
import { ModelOption } from "./ModelOption";

type ModelMenuProps = {
  guest: boolean;
  models: AiModel[];
  balances: Record<string, number>;
  selectedId: string | undefined;
  onPick: (model: AiModel, locked: boolean) => void;
  onSignIn: () => void;
  onOpenMarket: () => void;
};

type Group = { title: string; models: AiModel[] };

function groupsFor(models: AiModel[], guest: boolean): Group[] {
  const free = { title: "Бесплатные", models: models.filter((m) => m.free) };
  const paid = { title: guest ? "Платные — после входа" : "Оплата токенами модели", models: models.filter((m) => !m.free) };
  return (guest ? [free, paid] : [paid, free]).filter((g) => g.models.length > 0);
}

export function ModelMenu({ guest, models, balances, selectedId, onPick, onSignIn, onOpenMarket }: ModelMenuProps) {
  return (
    <div
      role="listbox"
      aria-label="Выбор модели"
      className="menu pop-up"
      style={{ left: 8, bottom: "calc(100% - 4px)", width: 400, maxHeight: "min(70vh, 560px)", overflow: "auto" }}
      onClick={(e) => e.stopPropagation()}
    >
      {groupsFor(models, guest).map((group, gi) => (
        <div key={group.title}>
          <div className="label" style={{ fontSize: 12, padding: gi ? "10px 8px 4px" : "8px 8px 4px" }}>
            {group.title}
          </div>
          {group.models.map((m) => {
            const locked = guest && !m.free;
            return (
              <ModelOption
                key={m.id}
                model={m}
                selected={m.id === selectedId}
                locked={locked}
                balance={balances[m.id] ?? 0}
                onPick={() => onPick(m, locked)}
              />
            );
          })}
        </div>
      ))}
      {models.length === 0 && (
        <p className="muted" style={{ margin: 0, padding: "10px 8px", fontSize: 13 }}>
          Список моделей не загрузился. Проверьте, что ai-gateway запущен.
        </p>
      )}
      <div aria-hidden="true" style={{ height: 1, background: "var(--graphite)", margin: 4 }} />
      {guest ? (
        <button className="opt" onClick={onSignIn}>
          <Icon name="login" size={18} />
          Войти, чтобы открыть платные модели
        </button>
      ) : (
        <button className="opt" onClick={onOpenMarket}>
          <Icon name="storefront" size={18} />
          Токены для моделей — в маркетплейсе
        </button>
      )}
    </div>
  );
}
