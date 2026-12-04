export type SseEvent = { event: string; data: string };

export class SseParser {
  private buf = "";
  private event = "message";
  private data: string[] = [];

  feed(chunk: string): SseEvent[] {
    this.buf += chunk;
    const out: SseEvent[] = [];
    let nl: number;
    while ((nl = this.buf.indexOf("\n")) >= 0) {
      let line = this.buf.slice(0, nl);
      this.buf = this.buf.slice(nl + 1);
      if (line.endsWith("\r")) line = line.slice(0, -1);
      if (line === "") {
        if (this.data.length) out.push({ event: this.event, data: this.data.join("\n") });
        this.event = "message";
        this.data = [];
      } else if (line.startsWith(":")) {
      } else {
        const colon = line.indexOf(":");
        const field = colon < 0 ? line : line.slice(0, colon);
        const value = colon < 0 ? "" : line.slice(colon + 1).replace(/^ /, "");
        if (field === "event") this.event = value;
        else if (field === "data") this.data.push(value);
      }
    }
    return out;
  }
}

export type ToolCall = { id: string; name: string; arguments: string };

type ToolCallDelta = { index?: number; id?: string; function?: { name?: string; arguments?: string } };

export class ToolCallAccumulator {
  private calls: ToolCall[] = [];

  add(deltas: ToolCallDelta[] | undefined) {
    for (const d of deltas ?? []) {
      const i = d.index ?? this.calls.length;
      const call = (this.calls[i] ??= { id: "", name: "", arguments: "" });
      if (d.id) call.id = d.id;
      if (d.function?.name) call.name += d.function.name;
      if (d.function?.arguments) call.arguments += d.function.arguments;
    }
  }

  result(): ToolCall[] {
    return this.calls
      .filter(Boolean)
      .filter((c) => c.name)
      .map((c, i) => ({ ...c, id: c.id || `call_${i}` }));
  }
}

export function parseArgs(raw: string): Record<string, unknown> {
  if (!raw.trim()) return {};
  try {
    const v = JSON.parse(raw);
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

export function applyEdit(content: string, oldText: string, newText: string): { ok: true; result: string } | { ok: false; error: string } {
  if (!oldText) return { ok: false, error: "old_string пустой. Для нового файла используйте write_file." };
  const first = content.indexOf(oldText);
  if (first < 0) return { ok: false, error: "old_string не найден в файле. Прочитайте файл заново и повторите с точным фрагментом." };
  if (content.indexOf(oldText, first + 1) >= 0) {
    return { ok: false, error: "old_string встречается несколько раз. Добавьте соседние строки, чтобы фрагмент был уникальным." };
  }
  return { ok: true, result: content.slice(0, first) + newText + content.slice(first + oldText.length) };
}
