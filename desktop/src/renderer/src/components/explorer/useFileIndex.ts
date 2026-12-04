import { useCallback, useRef, useState } from "react";
import type { FileIndex } from "@shared/types";
import { api, errorText } from "../../lib/api";

export function useFileIndex() {
  const [index, setIndex] = useState<FileIndex | null>(null);
  const [error, setError] = useState("");
  const stale = useRef(true);
  const loading = useRef<Promise<void> | null>(null);

  const ensureIndex = useCallback(async () => {
    if (!stale.current) return;
    if (loading.current) return loading.current;
    loading.current = (async () => {
      try {
        const next = await api.project.files();
        stale.current = false;
        setIndex(next);
        setError("");
      } catch (e) {
        setError(errorText(e));
      } finally {
        loading.current = null;
      }
    })();
    return loading.current;
  }, []);

  const markStale = useCallback(() => {
    stale.current = true;
  }, []);

  return { index, error, ensureIndex, markStale };
}
