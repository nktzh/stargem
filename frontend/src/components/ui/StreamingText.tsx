"use client";

import { useEffect, useState } from "react";

const CHARS_PER_TICK = 3;
const TICK_MS = 16;

export function StreamingText({ text }: { text: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(text.length);
      return;
    }
    const timer = setInterval(() => {
      setCount((c) => {
        if (c >= text.length) clearInterval(timer);
        return Math.min(c + CHARS_PER_TICK, text.length);
      });
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [text]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{text.slice(0, count)}</span>
    </>
  );
}
