import { useEffect, useRef, useState } from "react";
import type { SearchMatch } from "@shared/types";
import { api, errorText } from "../../lib/api";
import { TEXT_DEBOUNCE, TEXT_MIN } from "./types";

type Options = { enabled: boolean; query: string; caseSensitive: boolean; wholeWord: boolean; version: number };

export function useTextSearch({ enabled, query, caseSensitive, wholeWord, version }: Options) {
  const [result, setResult] = useState<{ key: string; results: SearchMatch[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const seq = useRef(0);

  const key = `${query}\u0000${caseSensitive}\u0000${wholeWord}`;

  useEffect(() => {
    if (!enabled || query.length < TEXT_MIN) {
      seq.current++;
      setBusy(false);
      return;
    }
    const current = ++seq.current;
    setBusy(true);
    const t = setTimeout(async () => {
      try {
        const results = await api.project.search(query, { caseSensitive, wholeWord });
        if (current !== seq.current) return;
        setResult({ key, results });
        setError("");
      } catch (e) {
        if (current !== seq.current) return;
        setError(errorText(e));
      } finally {
        if (current === seq.current) setBusy(false);
      }
    }, TEXT_DEBOUNCE);
    return () => clearTimeout(t);
  }, [enabled, key, version, attempt]);

  return {
    result,
    busy,
    error,
    current: !!result && result.key === key,
    retry: () => setAttempt((n) => n + 1),
  };
}
