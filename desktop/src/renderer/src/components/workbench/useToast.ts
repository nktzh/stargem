import { useCallback, useEffect, useState } from "react";

const TOAST_MS = 7000;

export function useToast() {
  const [toast, setToast] = useState("");
  const showError = useCallback((message: string) => setToast(message), []);
  const dismiss = useCallback(() => setToast(""), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), TOAST_MS);
    return () => clearTimeout(t);
  }, [toast]);

  return { toast, showError, dismiss };
}
