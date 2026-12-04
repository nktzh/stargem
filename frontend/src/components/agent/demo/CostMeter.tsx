import { RollingNumber } from "@/components/ui/RollingNumber";
import { formatInt, formatRubPrecise } from "@/lib/format";
import { costOf, type ShowcaseModel } from "@/lib/showcase";

export function CostMeter({ model, tokens }: { model: ShowcaseModel; tokens: number }) {
  return (
    <div className="flex flex-col items-end gap-0.5 font-mono text-xs leading-4 tabular-nums" aria-live="polite">
      <span className="text-silver">
        <RollingNumber value={formatInt(tokens)} /> токенов
      </span>
      <span className="text-moon">{model.price ? formatRubPrecise(costOf(model, tokens)) : "бесплатно"}</span>
    </div>
  );
}
