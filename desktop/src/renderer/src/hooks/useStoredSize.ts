import { useCallback, useState } from "react";

export function useStoredSize(key: string, fallback: number): [number, (v: number) => void] {
  const [size, setSize] = useState(() => {
    try {
      const v = Number(localStorage.getItem(key));
      return Number.isFinite(v) && v > 0 ? v : fallback;
    } catch {
      return fallback;
    }
  });
  const set = useCallback(
    (v: number) => {
      setSize(v);
      try {
        localStorage.setItem(key, String(Math.round(v)));
      } catch {
      }
    },
    [key],
  );
  return [size, set];
}
