import type { AiModel } from "@shared/types";
import { STORAGE_KEYS } from "../../lib/storageKeys";

export function pickDefaultModel(models: AiModel[], guest: boolean): string | undefined {
  const saved = localStorage.getItem(STORAGE_KEYS.model);
  const usable = models.filter((m) => m.available && (!guest || m.free));
  return (
    usable.find((m) => m.id === saved)?.id ??
    (guest ? usable.find((m) => m.tools)?.id : usable.find((m) => !m.free && m.tools)?.id) ??
    usable[0]?.id ??
    models.find((m) => !guest || m.free)?.id
  );
}
