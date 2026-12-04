import { useCallback, useMemo, useRef, useState } from "react";
import type { AgentSession, Proposal, User } from "@shared/types";
import { api } from "../../lib/api";
import { moveTo, panelAt, type Dock, type PanelId } from "../../lib/docks";
import { usePresence } from "../../lib/motion";
import { STORAGE_KEYS } from "../../lib/storageKeys";
import { useStoredSize } from "../../hooks/useStoredSize";
import { AgentPanel } from "../agent/AgentPanel";
import type { RevealTarget } from "../editor/CodeEditor";
import { Explorer, type ExplorerRequest } from "../explorer/Explorer";
import { Market } from "../market/Market";
import { TerminalPanel } from "../terminal/TerminalPanel";
import { Splitter } from "../ui/Splitter";
import { DockCell } from "./DockCell";
import { DockOverlay } from "./DockOverlay";
import { EditorView } from "./EditorView";
import { BOTTOM_H, CENTER_MIN, EDITOR_MIN, LEFT_W, PANEL_LABEL, RIGHT_W, gridColumns, gridRows } from "./layout";
import { Rail } from "./Rail";
import { StatusBar, agentActivity } from "./StatusBar";
import { Toast } from "./Toast";
import { useDockDrag } from "./useDockDrag";
import { useDocks } from "./useDocks";
import { useEditorTabs } from "./useEditorTabs";
import { useShortcuts } from "./useShortcuts";
import { useToast } from "./useToast";
import { useWorkspace } from "./useWorkspace";
import { WorkbenchTitleBar } from "./WorkbenchTitleBar";

type WorkbenchProps = {
  user: User | null;
  root: string;
  onSwitchProject: (path: string | null) => Promise<void>;
  onSignIn: () => void;
};

type DiffRef = { sessionId: string; proposalId: string };
type MarketView = { model?: string };

const SPLIT_MIN = 200;
const SPLIT_MAX = 800;
const BOTTOM_MIN = 120;
const BOTTOM_MAX = 2000;
const OPEN_AFTER_ACCEPT_MS = 150;

function findProposal(sessions: AgentSession[], diff: DiffRef | null): Proposal | null {
  if (!diff) return null;
  const session = sessions.find((s) => s.id === diff.sessionId);
  for (const item of session?.items ?? []) {
    if (item.type === "proposal" && item.proposal.id === diff.proposalId) return item.proposal;
  }
  return null;
}

function projectNameOf(root: string): string {
  return root.split(/[\\/]/).pop() || root;
}

export function Workbench({ user, root, onSwitchProject, onSignIn }: WorkbenchProps) {
  const guest = user === null;
  const projectName = projectNameOf(root);

  const [, setDirtyTick] = useState(0);
  const bumpDirty = useCallback(() => setDirtyTick((t) => t + 1), []);
  const { toast, showError, dismiss } = useToast();
  const workspace = useWorkspace({ guest, showError, onDocsReloaded: bumpDirty });
  const editorTabs = useEditorTabs();
  const { active } = editorTabs;

  const [cursor, setCursor] = useState<{ line: number; col: number } | null>(null);
  const [reveal, setReveal] = useState<RevealTarget | null>(null);
  const [diff, setDiff] = useState<DiffRef | null>(null);
  const [market, setMarket] = useState<MarketView | null>(null);

  const [showExplorer, setShowExplorer] = useState(true);
  const [explorerRequest, setExplorerRequest] = useState<ExplorerRequest | null>(null);
  const [showTerminal, setShowTerminal] = useState(true);
  const [termExpanded, setTermExpanded] = useState(false);
  const [showAgent, setShowAgent] = useState(true);

  const [docks, setDocks] = useDocks();
  const [leftW, setLeftW] = useStoredSize(STORAGE_KEYS.leftSize, LEFT_W);
  const [rightW, setRightW] = useStoredSize(STORAGE_KEYS.rightSize, RIGHT_W);
  const [bottomH, setBottomH] = useStoredSize(STORAGE_KEYS.bottomSize, BOTTOM_H);

  const middleRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const centerRoom = () => (centerRef.current?.offsetWidth ?? CENTER_MIN) - CENTER_MIN;

  const dockArea = () => {
    const m = middleRef.current!.getBoundingClientRect();
    const r = railRef.current!.getBoundingClientRect();
    return { left: r.right, top: m.top, width: m.right - r.right, height: m.height };
  };
  const { drag, startDock } = useDockDrag(dockArea, (panel: PanelId, to: Dock) => {
    setDocks((d) => moveTo(d, panel, to));
    setTermExpanded(false);
  });

  const searchExplorer = useCallback((mode: ExplorerRequest["mode"], seed?: string) => {
    setShowExplorer(true);
    setExplorerRequest({ mode, seed, nonce: Date.now() });
  }, []);

  useShortcuts({
    searchText: useCallback((seed?: string) => searchExplorer("text", seed), [searchExplorer]),
    searchFiles: useCallback(() => searchExplorer("files"), [searchExplorer]),
    toggleExplorer: useCallback(() => setShowExplorer((v) => !v), []),
    toggleTerminal: useCallback(() => setShowTerminal((v) => !v), []),
  });

  const { addTab } = editorTabs;
  const openFile = useCallback(
    (path: string, line?: number) => {
      addTab(path);
      setDiff(null);
      setMarket(null);
      if (line) setReveal({ path, line, nonce: Date.now() });
    },
    [addTab],
  );

  async function newSession() {
    if (await workspace.newSession()) setShowAgent(true);
  }

  function resolveDiff(proposal: Proposal, accept: boolean) {
    void api.agent.resolve(diff!.sessionId, proposal.id, accept);
    if (proposal.path && accept) setTimeout(() => openFile(proposal.path!), OPEN_AFTER_ACCEPT_MS);
    else setDiff(null);
  }

  const { sessions, models, git } = workspace;
  const session = sessions.find((s) => s.id === workspace.activeSession) ?? null;
  const sessionModel = models.find((m) => m.id === session?.modelId) ?? null;
  const diffProposal = useMemo(() => findProposal(sessions, diff), [diff, sessions]);
  const changes = Object.keys(git.changes).length;
  const terminal = usePresence(showTerminal);

  const isOpen: Record<PanelId, boolean> = { explorer: showExplorer, agent: showAgent, terminal: showTerminal };
  const leftOpen = isOpen[panelAt(docks, "left")];
  const rightOpen = isOpen[panelAt(docks, "right")];
  const bottomOpen = isOpen[panelAt(docks, "bottom")];
  const bottomExpanded = termExpanded && docks.terminal === "bottom";
  const grid = { leftOpen, rightOpen, bottomOpen, bottomExpanded, leftW, rightW, bottomH };

  const cell = (panel: PanelId) => ({
    ref: docks[panel] === "bottom" ? bottomRef : undefined,
    dock: docks[panel],
    open: isOpen[panel],
    dragged: !!drag?.moved && drag.panel === panel,
    width: docks[panel] === "left" ? leftW : rightW,
    onPointerDown: (e: React.PointerEvent) => startDock(e, panel),
  });

  return (
    <div className="app">
      <WorkbenchTitleBar
        user={user}
        root={root}
        projectName={projectName}
        recent={workspace.recent}
        path={diffProposal?.path ?? active ?? ""}
        model={sessionModel}
        balances={workspace.balances}
        onSwitchProject={onSwitchProject}
        onSignIn={onSignIn}
        onOpenMarket={(model) => setMarket(model ? { model } : {})}
      />

      <div ref={middleRef} className="middle" style={{ gridTemplateColumns: gridColumns(grid), gridTemplateRows: gridRows(grid) }}>
        <Rail
          ref={railRef}
          branch={git.branch}
          changes={changes}
          explorerOpen={showExplorer}
          agentOpen={showAgent}
          marketOpen={!!market}
          terminalOpen={showTerminal}
          onToggleExplorer={() => setShowExplorer((v) => !v)}
          onShowChanges={() => searchExplorer("changes")}
          onToggleAgent={() => setShowAgent((v) => !v)}
          onToggleMarket={() => setMarket(market ? null : {})}
          onToggleTerminal={() => setShowTerminal((v) => !v)}
        />

        <DockCell {...cell("explorer")}>
          <Explorer
            projectName={projectName}
            version={workspace.treeVersion}
            active={active}
            git={git.changes}
            isGitRepo={!!git.branch}
            request={explorerRequest}
            onOpen={openFile}
            onError={showError}
            onRenamed={editorTabs.renamePath}
            onDeleted={editorTabs.deletePath}
          />
        </DockCell>
        <DockCell {...cell("agent")}>
          <AgentPanel
            guest={guest}
            onSignIn={onSignIn}
            sessions={sessions}
            activeId={workspace.activeSession}
            models={models}
            balances={workspace.balances}
            activeFile={active}
            onSelect={workspace.setActiveSession}
            onNew={() => void newSession()}
            onCloseSession={(id) => void workspace.closeSession(id)}
            onClosePanel={() => setShowAgent(false)}
            onOpenDiff={(sessionId, p) => {
              setMarket(null);
              setDiff({ sessionId, proposalId: p.id });
            }}
            onOpenFile={(p) => openFile(p)}
            onOpenMarket={(model) => setMarket({ model })}
          />
        </DockCell>
        <DockCell {...cell("terminal")}>
          {terminal.mounted && (
            <TerminalPanel
              phase={terminal.phase}
              onClose={() => setShowTerminal(false)}
              expanded={bottomExpanded}
              onToggleExpand={docks.terminal === "bottom" ? () => setTermExpanded((v) => !v) : undefined}
            />
          )}
        </DockCell>

        {leftOpen && (
          <Splitter
            className="split-left"
            axis="x"
            sign={1}
            value={leftW}
            min={SPLIT_MIN}
            max={SPLIT_MAX}
            fallback={LEFT_W}
            room={centerRoom}
            label={`Ширина: ${PANEL_LABEL[panelAt(docks, "left")]}`}
            onChange={setLeftW}
          />
        )}
        {rightOpen && (
          <Splitter
            className="split-right"
            axis="x"
            sign={-1}
            value={rightW}
            min={SPLIT_MIN}
            max={SPLIT_MAX}
            fallback={RIGHT_W}
            room={centerRoom}
            label={`Ширина: ${PANEL_LABEL[panelAt(docks, "right")]}`}
            onChange={setRightW}
          />
        )}
        {bottomOpen && (
          <Splitter
            className="split-bottom"
            axis="y"
            sign={-1}
            value={bottomH}
            min={BOTTOM_MIN}
            max={BOTTOM_MAX}
            fallback={BOTTOM_H}
            room={() => (centerRef.current?.offsetHeight ?? EDITOR_MIN) - EDITOR_MIN}
            measure={() => bottomRef.current?.offsetHeight ?? bottomH}
            label={`Высота: ${PANEL_LABEL[panelAt(docks, "bottom")]}`}
            onChange={(h) => {
              setTermExpanded(false);
              setBottomH(h);
            }}
          />
        )}

        {market ? (
          <div key="market" ref={centerRef} className="view-swap dock-center" style={{ display: "flex" }}>
            <Market
              guest={guest}
              initialModel={market.model}
              onClose={() => setMarket(null)}
              onBalancesChanged={() => void workspace.loadBalances()}
              onSignIn={onSignIn}
            />
          </div>
        ) : (
          <div key="editor" ref={centerRef} className="view-swap dock-center" style={{ display: "flex", flexDirection: "column" }}>
            <EditorView
              tabs={editorTabs.tabs}
              active={active}
              diff={diffProposal}
              reveal={reveal}
              onSelectTab={(p) => {
                editorTabs.setActive(p);
                setDiff(null);
              }}
              onCloseTab={editorTabs.closeTab}
              onCloseDiff={() => setDiff(null)}
              onResolveDiff={(accept) => diffProposal && resolveDiff(diffProposal, accept)}
              onDocChanged={bumpDirty}
              onCursor={(line, col) => setCursor({ line, col })}
              onError={showError}
            />
          </div>
        )}

        {drag && <DockOverlay drag={drag} />}
      </div>

      <StatusBar
        guest={guest}
        branch={git.branch}
        changes={changes}
        agentActivity={agentActivity(sessions)}
        session={session}
        model={sessionModel}
        file={active}
        cursor={!diffProposal ? cursor : null}
        onSignIn={onSignIn}
      />

      {toast && <Toast message={toast} onClose={dismiss} />}
    </div>
  );
}
