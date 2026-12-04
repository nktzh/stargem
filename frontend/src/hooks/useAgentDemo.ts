"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { needsDecision, type DemoStep, type PlanItem } from "@/components/agent/demo/script";

export type Decision = "accepted" | "rejected";
export type DemoStatus = "idle" | "running" | "waiting" | "done" | "stopped";

type DemoState = { shown: number; status: DemoStatus; decisions: Record<number, Decision> };

const INITIAL: DemoState = { shown: 0, status: "idle", decisions: {} };

function nextStatus(steps: DemoStep[], shown: number): DemoStatus {
  if (needsDecision(steps[shown - 1])) return "waiting";
  return shown >= steps.length ? "done" : "running";
}

function lastPlan(visible: DemoStep[]): PlanItem[] | undefined {
  for (let i = visible.length - 1; i >= 0; i--) {
    const step = visible[i];
    if (step.kind === "plan") return step.items;
  }
  return undefined;
}

export function useAgentDemo(steps: DemoStep[]) {
  const [state, setState] = useState<DemoState>(INITIAL);

  useEffect(() => {
    if (state.status !== "running" || state.shown >= steps.length) return;
    const timer = setTimeout(() => {
      setState((s) => ({ ...s, shown: s.shown + 1, status: nextStatus(steps, s.shown + 1) }));
    }, steps[state.shown].pause);
    return () => clearTimeout(timer);
  }, [state.status, state.shown, steps]);

  const start = useCallback(() => setState({ ...INITIAL, status: "running" }), []);
  const reset = useCallback(() => setState(INITIAL), []);

  const decide = useCallback(
    (index: number, decision: Decision) =>
      setState((s) => {
        const decisions = { ...s.decisions, [index]: decision };
        if (decision === "rejected") return { ...s, decisions, status: "stopped" };
        return { ...s, decisions, status: s.shown >= steps.length ? "done" : "running" };
      }),
    [steps],
  );

  const visible = useMemo(() => steps.slice(0, state.shown), [steps, state.shown]);
  const tokens = useMemo(() => visible.reduce((sum, step) => sum + step.tokens, 0), [visible]);
  const plan = useMemo(() => lastPlan(visible), [visible]);

  return { ...state, visible, tokens, plan, start, reset, decide };
}

export type AgentDemo = ReturnType<typeof useAgentDemo>;
