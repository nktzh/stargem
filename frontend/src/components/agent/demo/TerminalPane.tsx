"use client";

import { useEffect, useRef, useState } from "react";
import { DEMO_PROJECT } from "./script";

const LINE_DELAY_MS = 260;
const PROMPT = `PS C:\\projects\\${DEMO_PROJECT}>`;

function useRevealedCount(total: number): number {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setCount((c) => {
        if (c + 1 >= total) clearInterval(timer);
        return Math.min(c + 1, total);
      });
    }, LINE_DELAY_MS);
    return () => clearInterval(timer);
  }, [total]);
  return count;
}

function CommandRun({ command, output }: { command: string; output: string[] }) {
  const count = useRevealedCount(output.length);
  const finished = count >= output.length;
  return (
    <>
      <p className="m-0 text-silver">
        <span className="text-stardust">{PROMPT}</span> {command}
      </p>
      {output.slice(0, count).map((line) => (
        <p key={line} className="m-0 text-moon">
          {line}
        </p>
      ))}
      {finished && <p className="m-0 text-stardust">{PROMPT}</p>}
    </>
  );
}

function useFollowOutput() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scroller = ref.current;
    const content = scroller?.firstElementChild;
    if (!scroller || !content) return;
    const observer = new ResizeObserver(() => scroller.scrollTo({ top: scroller.scrollHeight }));
    observer.observe(content);
    return () => observer.disconnect();
  }, []);
  return ref;
}

export function TerminalPane({ run }: { run?: { command: string; output: string[] } }) {
  const scrollRef = useFollowOutput();
  return (
    <div className="flex h-full min-h-0 flex-col border-t border-nebula">
      <span className="sg-label flex h-8 flex-none items-center px-4 text-xs leading-4 text-moon">Терминал</span>
      <div ref={scrollRef} className="sg-scroll min-h-0 flex-1 overflow-auto px-4 pb-3 font-code text-xs leading-5">
        <div>
          {run ? <CommandRun command={run.command} output={run.output} /> : <p className="m-0 text-stardust">{PROMPT}</p>}
        </div>
      </div>
    </div>
  );
}
