import { Fragment, type ReactNode } from "react";

const FENCE = /```/;
const PARAGRAPH_BREAK = /\n{2,}/;
const LIST_MARKER = /^\s*([-*]|\d+\.)\s+/;
const ORDERED_MARKER = /^\s*\d+\./;
const HEADING = /^#{1,6}\s+/;
const INLINE_TOKEN = /(`[^`]+`|\*\*[^*]+\*\*)/g;

function inline(s: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = new RegExp(INLINE_TOKEN);
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    const tok = m[0];
    out.push(tok.startsWith("`") ? <code key={m.index}>{tok.slice(1, -1)}</code> : <strong key={m.index}>{tok.slice(2, -2)}</strong>);
    last = m.index + tok.length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

function codeBlock(part: string, key: number): ReactNode {
  const nl = part.indexOf("\n");
  const code = nl >= 0 ? part.slice(nl + 1) : part;
  return (
    <pre key={key}>
      <code>{code.replace(/\n$/, "")}</code>
    </pre>
  );
}

function isList(lines: string[]): boolean {
  return lines.every((l) => LIST_MARKER.test(l) || !l.trim());
}

function listBlock(lines: string[], key: string): ReactNode {
  const items = lines.filter((l) => l.trim()).map((l, k) => <li key={k}>{inline(l.replace(LIST_MARKER, ""))}</li>);
  return ORDERED_MARKER.test(lines[0]) ? <ol key={key}>{items}</ol> : <ul key={key}>{items}</ul>;
}

function paragraph(lines: string[], key: string): ReactNode {
  return (
    <p key={key}>
      {lines.map((l, k) => (
        <Fragment key={k}>
          {k > 0 && <br />}
          {inline(l.replace(HEADING, ""))}
        </Fragment>
      ))}
    </p>
  );
}

function textBlocks(part: string, index: number): ReactNode[] {
  return part
    .split(PARAGRAPH_BREAK)
    .filter((p) => p.trim())
    .map((p, j) => {
      const lines = p.split("\n");
      const key = `${index}-${j}`;
      return isList(lines) ? listBlock(lines, key) : paragraph(lines, key);
    });
}

export function Markdown({ text, caret }: { text: string; caret?: boolean }) {
  const blocks = text.split(FENCE).flatMap((part, i) => (i % 2 === 1 ? [codeBlock(part, i)] : textBlocks(part, i)));
  return (
    <div className="md">
      {blocks}
      {caret && <span className="caret" aria-hidden="true" />}
    </div>
  );
}
