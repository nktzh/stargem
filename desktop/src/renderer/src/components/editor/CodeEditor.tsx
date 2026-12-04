import { useEffect, useRef } from "react";
import { errorText } from "../../lib/api";
import { editorOptions, monaco } from "../../lib/monaco";
import { openDoc, saveDoc } from "./documents";

export type RevealTarget = { path: string; line: number; nonce: number };

export function CodeEditor({
  path,
  reveal,
  onChange,
  onCursor,
  onSaved,
  onError,
}: {
  path: string;
  reveal?: RevealTarget | null;
  onChange: () => void;
  onCursor: (line: number, col: number) => void;
  onSaved: () => void;
  onError: (message: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const editor = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const cbs = useRef({ onChange, onCursor, onSaved, onError, path });
  cbs.current = { onChange, onCursor, onSaved, onError, path };

  useEffect(() => {
    const ed = monaco.editor.create(host.current!, { ...editorOptions, model: null });
    editor.current = ed;
    ed.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      const p = cbs.current.path;
      saveDoc(p)
        .then(() => cbs.current.onSaved())
        .catch((e) => cbs.current.onError(`Не удалось сохранить: ${errorText(e)}`));
    });
    const subs = [
      ed.onDidChangeModelContent(() => cbs.current.onChange()),
      ed.onDidChangeCursorPosition((e) => cbs.current.onCursor(e.position.lineNumber, e.position.column)),
    ];
    return () => {
      subs.forEach((s) => s.dispose());
      ed.dispose();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    openDoc(path)
      .then((d) => {
        if (cancelled || !editor.current) return;
        editor.current.setModel(d.model);
        editor.current.focus();
        const pos = editor.current.getPosition();
        if (pos) onCursor(pos.lineNumber, pos.column);
      })
      .catch((e) => onError(errorText(e)));
    return () => {
      cancelled = true;
    };
  }, [path]);

  useEffect(() => {
    if (!reveal || reveal.path !== path || !editor.current) return;
    const ed = editor.current;
    const t = setTimeout(() => {
      ed.revealLineInCenter(reveal.line);
      ed.setPosition({ lineNumber: reveal.line, column: 1 });
      ed.focus();
    }, 30);
    return () => clearTimeout(t);
  }, [reveal, path]);

  return <div ref={host} style={{ position: "absolute", inset: 0 }} />;
}
