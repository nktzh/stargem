export type User = { id: string; email: string; display_name: string };

export type AuthState =
  | { status: "signed_out" }
  | { status: "guest" }
  | { status: "waiting"; email: string; expiresAt: string; guest: boolean }
  | { status: "signed_in"; user: User };

export type WindowState = { maximized: boolean; fullscreen: boolean; focused: boolean; platform: string };

export type ServiceError = { code: string; message: string };


export type Lab = { id: string; name: string; models_count: number };

export type MarketModel = {
  id: string;
  name: string;
  lab_id: string;
  lab: string;
  purpose: string;
  context_label: string;
  context_tokens: number;
  price_rub_per_million: number;
  is_free: boolean;
  agent_ready: boolean;
};

export type Balance = {
  model_id: string;
  model_name: string;
  tokens: number;
  value_rub: number;
  is_free: boolean;
  agent_ready: boolean;
};

export type Operation = {
  id: string;
  kind: "purchase" | "spend" | "bonus";
  model_id: string;
  title: string;
  tokens: number;
  amount_rub: number;
  created_at: string;
};

export type AiModel = {
  id: string;
  name: string;
  provider: string;
  lab: string;
  purpose: string;
  context_label: string;
  price_rub_per_million: number;
  free: boolean;
  tools: boolean;
  available: boolean;
};


export type DirEntry = { name: string; path: string; kind: "file" | "dir" };

export type GitInfo = { branch: string | null; changes: Record<string, string> };

export type SearchMatch = { path: string; line: number; text: string };

export type SearchOptions = { caseSensitive?: boolean; wholeWord?: boolean };

export type FileIndex = { files: string[]; truncated: boolean };

export type FsChange = { paths: string[] };


export type PlanItem = { title: string; status: "pending" | "in_progress" | "done" };

export type Proposal = {
  id: string;
  kind: "edit" | "command";
  path?: string;
  before?: string;
  after?: string;
  command?: string;
  status: "pending" | "accepted" | "rejected";
  added?: number;
  removed?: number;
  output?: string;
};

export type AgentItem =
  | { id: string; type: "user"; text: string; files: string[] }
  | { id: string; type: "assistant"; text: string; reasoning: string; streaming: boolean }
  | { id: string; type: "tool"; tool: string; label: string; detail: string; result?: string; ok?: boolean }
  | { id: string; type: "plan"; items: PlanItem[] }
  | { id: string; type: "proposal"; proposal: Proposal }
  | { id: string; type: "error"; text: string; code?: string }
  | { id: string; type: "usage"; charged: number; total: number; free: boolean; estimated: boolean };

export type AgentStatus = "idle" | "running" | "waiting_approval";

export type AgentSession = {
  id: string;
  title: string;
  modelId: string;
  status: AgentStatus;
  items: AgentItem[];
  tokensUsed: number;
};

export type AgentEvent =
  | { type: "session"; session: AgentSession }
  | { type: "balance"; modelId: string; balance: number };


export interface StargemApi {
  auth: {
    state(): Promise<AuthState>;
    start(email: string): Promise<AuthState>;
    guest(): Promise<AuthState>;
    cancel(): Promise<AuthState>;
    logout(): Promise<AuthState>;
    onChange(cb: (s: AuthState) => void): () => void;
  };
  market: {
    labs(): Promise<Lab[]>;
    models(): Promise<MarketModel[]>;
    balances(): Promise<{ balances: Balance[]; total_value_rub: number }>;
    operations(): Promise<Operation[]>;
    purchase(modelId: string, volumeMillions: number): Promise<{ balance: number; amount_rub: number }>;
  };
  ai: { models(): Promise<AiModel[]> };
  project: {
    current(): Promise<string | null>;
    recent(): Promise<string[]>;
    open(path?: string): Promise<string | null>;
    close(): Promise<void>;
    list(dir: string): Promise<DirEntry[]>;
    read(path: string): Promise<string>;
    write(path: string, content: string): Promise<void>;
    create(path: string, kind: "file" | "dir"): Promise<void>;
    rename(from: string, to: string): Promise<void>;
    remove(path: string): Promise<void>;
    search(query: string, options?: SearchOptions): Promise<SearchMatch[]>;
    files(): Promise<FileIndex>;
    git(): Promise<GitInfo>;
    onChange(cb: (c: FsChange) => void): () => void;
  };
  terminal: {
    create(cols: number, rows: number): Promise<string>;
    write(id: string, data: string): void;
    resize(id: string, cols: number, rows: number): void;
    kill(id: string): void;
    onData(cb: (id: string, data: string) => void): () => void;
    onExit(cb: (id: string, code: number) => void): () => void;
  };
  agent: {
    sessions(): Promise<AgentSession[]>;
    create(modelId: string): Promise<AgentSession>;
    send(sessionId: string, text: string, files: string[]): Promise<void>;
    stop(sessionId: string): Promise<void>;
    setModel(sessionId: string, modelId: string): Promise<void>;
    resolve(sessionId: string, proposalId: string, accept: boolean): Promise<void>;
    resolveAll(sessionId: string, accept: boolean): Promise<void>;
    close(sessionId: string): Promise<void>;
    onEvent(cb: (e: AgentEvent) => void): () => void;
  };
  app: { openExternal(url: string): Promise<void> };
  window: {
    state(): Promise<WindowState>;
    minimize(): void;
    toggleMaximize(): void;
    close(): void;
    onState(cb: (s: WindowState) => void): () => void;
  };
}
