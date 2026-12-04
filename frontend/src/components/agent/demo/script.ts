export type PlanStatus = "pending" | "in_progress" | "done";
export type PlanItem = { title: string; status: PlanStatus };
export type DiffLine = { kind: "ctx" | "add" | "del"; text: string };
export type FileChange = { path: string; added: number; removed: number; isNew?: boolean };

export type DemoEvent =
  | { kind: "user"; text: string }
  | { kind: "say"; text: string }
  | { kind: "plan"; items: PlanItem[] }
  | { kind: "tool"; tool: string; icon: string; target: string; result: string; opensFile?: boolean }
  | { kind: "edit"; files: FileChange[] }
  | { kind: "command"; command: string; output: string[] }
  | { kind: "done"; text: string };

export type DemoStep = DemoEvent & { tokens: number; pause: number };

export const DEMO_PROJECT = "shop-front";
export const DEMO_FILE = "src/login/LoginForm.tsx";
export const DEMO_TASK = "Форма входа отправляет пустую почту. Добавь проверку адреса и покрой её тестом.";

const PLAN_TITLES = ["Найти форму входа", "Добавить проверку почты", "Покрыть проверку тестом", "Запустить тесты"];

function plan(...statuses: PlanStatus[]): DemoEvent {
  return { kind: "plan", items: PLAN_TITLES.map((title, i) => ({ title, status: statuses[i] })) };
}

export const loginFormDiff: DiffLine[] = [
  { kind: "ctx", text: 'import { useState } from "react";' },
  { kind: "ctx", text: 'import { sendMagicLink } from "./api";' },
  { kind: "add", text: 'import { isValidEmail } from "./validate";' },
  { kind: "ctx", text: "" },
  { kind: "ctx", text: "export function LoginForm() {" },
  { kind: "ctx", text: '  const [email, setEmail] = useState("");' },
  { kind: "add", text: '  const [error, setError] = useState("");' },
  { kind: "ctx", text: "" },
  { kind: "ctx", text: "  async function onSubmit(event: React.FormEvent) {" },
  { kind: "ctx", text: "    event.preventDefault();" },
  { kind: "add", text: "    if (!isValidEmail(email)) {" },
  { kind: "add", text: '      setError("Введите почту в формате name@example.com");' },
  { kind: "add", text: "      return;" },
  { kind: "add", text: "    }" },
  { kind: "del", text: "    await sendMagicLink(email);" },
  { kind: "add", text: "    await sendMagicLink(email.trim());" },
  { kind: "ctx", text: "  }" },
  { kind: "ctx", text: "" },
  { kind: "ctx", text: "  return (" },
  { kind: "ctx", text: "    <form onSubmit={onSubmit}>" },
  { kind: "ctx", text: "      <EmailField value={email} onChange={setEmail} />" },
  { kind: "add", text: "      {error && <p role=\"alert\">{error}</p>}" },
  { kind: "ctx", text: "      <button type=\"submit\">Получить ссылку</button>" },
  { kind: "ctx", text: "    </form>" },
  { kind: "ctx", text: "  );" },
  { kind: "ctx", text: "}" },
];

export const demoScript: DemoStep[] = [
  { kind: "user", text: DEMO_TASK, tokens: 0, pause: 300 },
  { kind: "say", text: "Посмотрю, как устроена форма входа, и составлю план.", tokens: 2140, pause: 900 },
  { ...plan("in_progress", "pending", "pending", "pending"), tokens: 380, pause: 700 },
  { kind: "tool", tool: "search", icon: "search", target: "sendMagicLink", result: "2 совпадения в 2 файлах", tokens: 2960, pause: 900 },
  {
    kind: "tool",
    tool: "read_file",
    icon: "description",
    target: DEMO_FILE,
    result: "18 строк",
    opensFile: true,
    tokens: 4120,
    pause: 900,
  },
  { ...plan("done", "in_progress", "pending", "pending"), tokens: 410, pause: 600 },
  {
    kind: "say",
    text: "Почта уходит на сервер без проверки: пустая строка и «abc» проходят. Вынесу проверку в validate.ts, покажу ошибку под полем и добавлю тест.",
    tokens: 5230,
    pause: 900,
  },
  {
    kind: "edit",
    files: [
      { path: DEMO_FILE, added: 8, removed: 1 },
      { path: "src/login/validate.ts", added: 3, removed: 0, isNew: true },
      { path: "src/login/validate.test.ts", added: 14, removed: 0, isNew: true },
    ],
    tokens: 9870,
    pause: 2200,
  },
  { ...plan("done", "done", "done", "in_progress"), tokens: 460, pause: 600 },
  {
    kind: "command",
    command: "pnpm test",
    output: [
      "> shop-front@1.0.0 test",
      "> node --test",
      "✔ isValidEmail принимает name@example.com",
      "✔ isValidEmail отклоняет пустую строку",
      "✔ isValidEmail отклоняет адрес без домена",
      "ℹ tests 3 · pass 3 · fail 0",
    ],
    tokens: 6940,
    pause: 900,
  },
  { ...plan("done", "done", "done", "done"), tokens: 480, pause: 2000 },
  {
    kind: "done",
    text: "Готово. Пустая и некорректная почта больше не отправляется — под полем появляется подсказка. Изменено 3 файла, тесты проходят: 3 из 3.",
    tokens: 7310,
    pause: 900,
  },
];

export const DEMO_TOTAL_TOKENS = demoScript.reduce((sum, step) => sum + step.tokens, 0);

export function needsDecision(step: DemoStep): boolean {
  return step.kind === "edit" || step.kind === "command";
}
