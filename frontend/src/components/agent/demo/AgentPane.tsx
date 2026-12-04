"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@/components/ui/Icon";
import type { AgentDemo } from "@/hooks/useAgentDemo";
import { formatInt, formatRubPrecise } from "@/lib/format";
import { costOf, type ShowcaseModel } from "@/lib/showcase";
import { Composer } from "./Composer";
import { CostMeter } from "./CostMeter";
import { PlanCard } from "./PlanCard";
import { ThreadItem } from "./ThreadItem";

function useStickToBottom() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scroller = scrollRef.current;
    const content = contentRef.current;
    if (!scroller || !content) return;
    const observer = new ResizeObserver(() => scroller.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" }));
    observer.observe(content);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, []);
  return { scrollRef, contentRef };
}

function EmptyThread() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center text-sm leading-5 text-moon">
      <Icon name="auto_awesome" size={32} className="text-silver" />
      Задача уже в поле ввода. Нажмите «Отправить» и посмотрите, как агент её решит.
    </div>
  );
}

function Summary({ model, tokens }: { model: ShowcaseModel; tokens: number }) {
  const cost = model.price ? formatRubPrecise(costOf(model, tokens)) : "бесплатно";
  return (
    <p className="sg-label m-0 rounded-md bg-graphite px-3 py-2 text-xs leading-4 text-silver">
      Итог: {formatInt(tokens)} токенов · {cost} · {model.name}
    </p>
  );
}

export function AgentPane({ demo, model }: { demo: AgentDemo; model: ShowcaseModel }) {
  const { scrollRef, contentRef } = useStickToBottom();
  const thread = demo.visible.map((step, index) => ({ step, index })).filter(({ step }) => step.kind !== "plan");

  return (
    <div className="flex h-full min-h-0 flex-col bg-obsidian">
      <div className="flex h-14 flex-none items-center justify-between gap-3 border-b border-nebula px-4">
        <div className="flex min-w-0 flex-col">
          <span className="sg-label text-xs leading-4 text-silver">Агент</span>
          <span className="truncate font-mono text-xs leading-4 text-moon">{model.name}</span>
        </div>
        <CostMeter model={model} tokens={demo.tokens} />
      </div>
      {demo.plan && (
        <div className="flex-none px-3 pt-3">
          <PlanCard items={demo.plan} />
        </div>
      )}
      <div ref={scrollRef} className="sg-scroll min-h-0 flex-1 overflow-auto">
        <div ref={contentRef} className="flex min-h-full flex-col gap-3 px-4 py-3">
          {demo.status === "idle" && <EmptyThread />}
          {thread.map(({ step, index }) => (
            <ThreadItem key={index} step={step} decision={demo.decisions[index]} onDecide={(d) => demo.decide(index, d)} />
          ))}
          {demo.status === "stopped" && (
            <p className="m-0 text-sm leading-5 text-silver">Правку не вношу. Подскажите, что изменить, — предложу другой вариант.</p>
          )}
          {demo.status === "done" && <Summary model={model} tokens={demo.tokens} />}
        </div>
      </div>
      <Composer status={demo.status} onSend={demo.start} />
    </div>
  );
}
