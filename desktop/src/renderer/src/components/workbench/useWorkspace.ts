import { useCallback, useEffect, useState } from "react";
import type { AgentSession, AiModel, GitInfo } from "@shared/types";
import { api, errorText } from "../../lib/api";
import { closeAllDocs, openPaths, reloadDoc } from "../editor/documents";
import { pickDefaultModel } from "./defaultModel";

type Options = { guest: boolean; showError: (message: string) => void; onDocsReloaded: () => void };

export function useWorkspace({ guest, showError, onDocsReloaded }: Options) {
  const [treeVersion, setTreeVersion] = useState(0);
  const [git, setGit] = useState<GitInfo>({ branch: null, changes: {} });
  const [recent, setRecent] = useState<string[]>([]);
  const [models, setModels] = useState<AiModel[]>([]);
  const [balances, setBalances] = useState<Record<string, number>>({});
  const [sessions, setSessions] = useState<AgentSession[]>([]);
  const [activeSession, setActiveSession] = useState<string | null>(null);

  const loadBalances = useCallback(async () => {
    if (guest) return setBalances({});
    try {
      const b = await api.market.balances();
      setBalances(Object.fromEntries(b.balances.map((x) => [x.model_id, x.tokens])));
    } catch (e) {
      showError(errorText(e));
    }
  }, [showError, guest]);

  const refreshGit = useCallback(() => void api.project.git().then(setGit), []);

  useEffect(() => {
    refreshGit();
    void api.project.recent().then(setRecent);
    (async () => {
      let list: AiModel[] = [];
      try {
        list = await api.ai.models();
        setModels(list);
      } catch (e) {
        showError(errorText(e));
      }
      const existing = await api.agent.sessions();
      if (existing.length) {
        setSessions(existing);
        setActiveSession(existing[0].id);
        return;
      }
      const model = pickDefaultModel(list, guest);
      if (!model) return;
      const s = await api.agent.create(model);
      setSessions([s]);
      setActiveSession(s.id);
    })();
    return () => closeAllDocs();
  }, [refreshGit, showError]);

  useEffect(() => {
    void loadBalances();
  }, [loadBalances]);

  useEffect(() => {
    const offAgent = api.agent.onEvent((e) => {
      if (e.type === "session") setSessions((list) => list.map((s) => (s.id === e.session.id ? e.session : s)));
      if (e.type === "balance") setBalances((b) => ({ ...b, [e.modelId]: e.balance }));
    });
    const offFs = api.project.onChange(async ({ paths }) => {
      setTreeVersion((v) => v + 1);
      refreshGit();
      const open = new Set(openPaths());
      for (const p of paths) if (open.has(p)) await reloadDoc(p);
      onDocsReloaded();
    });
    return () => {
      offAgent();
      offFs();
    };
  }, [refreshGit, onDocsReloaded]);

  async function newSession(): Promise<boolean> {
    const current = sessions.find((s) => s.id === activeSession);
    const model = current?.modelId ?? pickDefaultModel(models, guest);
    if (!model) {
      showError("Нет доступных моделей. Проверьте ai-gateway.");
      return false;
    }
    const s = await api.agent.create(model);
    setSessions((l) => [...l, s]);
    setActiveSession(s.id);
    return true;
  }

  async function closeSession(id: string) {
    await api.agent.close(id);
    setSessions((l) => {
      const next = l.filter((s) => s.id !== id);
      if (activeSession === id) setActiveSession(next[next.length - 1]?.id ?? null);
      return next;
    });
  }

  return {
    treeVersion,
    git,
    recent,
    models,
    balances,
    loadBalances,
    sessions,
    activeSession,
    setActiveSession,
    newSession,
    closeSession,
  };
}
