import { api } from "../../lib/api";
import { languageFor } from "../../lib/format";
import { monaco } from "../../lib/monaco";

type Doc = { model: monaco.editor.ITextModel; saved: number };
const docs = new Map<string, Doc>();

const uriFor = (path: string) => monaco.Uri.from({ scheme: "file", path: "/" + path });

export async function openDoc(path: string): Promise<Doc> {
  const existing = docs.get(path);
  if (existing) return existing;
  const text = await api.project.read(path);
  const model = monaco.editor.getModel(uriFor(path)) ?? monaco.editor.createModel(text, languageFor(path), uriFor(path));
  const doc = { model, saved: model.getAlternativeVersionId() };
  docs.set(path, doc);
  return doc;
}

export function isDirty(path: string): boolean {
  const d = docs.get(path);
  return !!d && d.model.getAlternativeVersionId() !== d.saved;
}

export function closeDoc(path: string) {
  docs.get(path)?.model.dispose();
  docs.delete(path);
}

export function closeAllDocs() {
  for (const p of [...docs.keys()]) closeDoc(p);
}

export async function saveDoc(path: string) {
  const d = docs.get(path);
  if (!d) return;
  await api.project.write(path, d.model.getValue());
  d.saved = d.model.getAlternativeVersionId();
}

export async function reloadDoc(path: string): Promise<boolean> {
  const d = docs.get(path);
  if (!d || isDirty(path)) return false;
  let text: string;
  try {
    text = await api.project.read(path);
  } catch {
    return false;
  }
  if (text === d.model.getValue()) return false;
  d.model.pushEditOperations([], [{ range: d.model.getFullModelRange(), text }], () => null);
  d.saved = d.model.getAlternativeVersionId();
  return true;
}

export function openPaths(): string[] {
  return [...docs.keys()];
}
