import { useEffect, useRef, type UIEvent } from "react";

const STICK_DISTANCE = 60;

export function useStickyScroll<T>(dependency: T) {
  const ref = useRef<HTMLDivElement>(null);
  const stick = useRef(true);

  useEffect(() => {
    const el = ref.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [dependency]);

  function onScroll(e: UIEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < STICK_DISTANCE;
  }

  return { ref, onScroll };
}
