export function formatTokens(n: number): string {
  if (!n) return "0";
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toLocaleString("ru-RU", { maximumFractionDigits: 1 }) + " млн";
  if (Math.abs(n) >= 1000) return (n / 1000).toLocaleString("ru-RU", { maximumFractionDigits: 1 }) + " тыс.";
  return n.toLocaleString("ru-RU");
}

export function formatInt(n: number): string {
  return Math.round(n).toLocaleString("ru-RU");
}

export function formatRub(n: number): string {
  return n.toLocaleString("ru-RU") + " ₽";
}

export function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const time = d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  if (d.toDateString() === today.toDateString()) return `Сегодня, ${time}`;
  const y = new Date(today);
  y.setDate(today.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return `Вчера, ${time}`;
  return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short" }) + `, ${time}`;
}

export function initials(name: string): string {
  const parts = name.replace(/[._-]+/g, " ").trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase() || "?";
}

export function basename(path: string): string {
  return path.split("/").pop() || path;
}

const LANGS: Record<string, string> = {
  ts: "typescript", tsx: "typescript", mts: "typescript", cts: "typescript",
  js: "javascript", jsx: "javascript", mjs: "javascript", cjs: "javascript",
  json: "json", jsonc: "json", md: "markdown", css: "css", scss: "scss", less: "less",
  html: "html", htm: "html", xml: "xml", svg: "xml", yml: "yaml", yaml: "yaml",
  rs: "rust", py: "python", go: "go", java: "java", kt: "kotlin", cs: "csharp",
  cpp: "cpp", cc: "cpp", c: "c", h: "c", hpp: "cpp",
  sh: "shell", bash: "shell", ps1: "powershell", sql: "sql", toml: "ini", ini: "ini", env: "ini",
  php: "php", rb: "ruby", swift: "swift", graphql: "graphql", vue: "html",
};

export function languageFor(path: string): string {
  const name = basename(path).toLowerCase();
  if (name === "dockerfile") return "dockerfile";
  if (name.startsWith(".env")) return "ini";
  return LANGS[name.split(".").pop() ?? ""] ?? "plaintext";
}

const LANG_LABEL: Record<string, string> = {
  typescript: "TypeScript", javascript: "JavaScript", json: "JSON", markdown: "Markdown", css: "CSS", html: "HTML",
  rust: "Rust", python: "Python", yaml: "YAML", shell: "Shell", powershell: "PowerShell", sql: "SQL", ini: "INI",
  plaintext: "Текст", dockerfile: "Dockerfile",
};

export function languageLabel(path: string): string {
  const lang = languageFor(path);
  if (lang === "typescript" && path.endsWith("x")) return "TypeScript JSX";
  return LANG_LABEL[lang] ?? lang;
}

export function fileIcon(path: string): string {
  const name = basename(path).toLowerCase();
  if (/\.(json|toml|ya?ml)$/.test(name)) return "data_object";
  if (/\.(png|jpe?g|gif|webp|svg|ico)$/.test(name)) return "image";
  if (/\.(md|txt)$/.test(name)) return "description";
  if (name.startsWith(".") || /config\.|\.config/.test(name)) return "settings";
  return "code";
}
