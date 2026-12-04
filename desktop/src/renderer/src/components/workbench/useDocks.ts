import { useEffect, useState } from "react";
import { DEFAULT_DOCKS, parseDocks, type Docks } from "../../lib/docks";
import { STORAGE_KEYS } from "../../lib/storageKeys";

function loadDocks(): Docks {
  try {
    return parseDocks(localStorage.getItem(STORAGE_KEYS.docks));
  } catch {
    return { ...DEFAULT_DOCKS };
  }
}

export function useDocks() {
  const [docks, setDocks] = useState<Docks>(loadDocks);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.docks, JSON.stringify(docks));
    } catch {
      return;
    }
  }, [docks]);

  return [docks, setDocks] as const;
}
