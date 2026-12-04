import { useEffect, useRef } from "react";
import type { Proposal } from "@shared/types";
import { languageFor } from "../../lib/format";
import { editorOptions, monaco } from "../../lib/monaco";
import { DiffActions } from "./DiffActions";

export function DiffView({ proposal, onResolve }: { proposal: Proposal; onResolve: (accept: boolean) => void }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lang = languageFor(proposal.path ?? "");
    const original = monaco.editor.createModel(proposal.before ?? "", lang);
    const modified = monaco.editor.createModel(proposal.after ?? "", lang);
    const diff = monaco.editor.createDiffEditor(host.current!, {
      ...editorOptions,
      readOnly: true,
      originalEditable: false,
      renderSideBySide: false,
      renderOverviewRuler: false,
    });
    diff.setModel({ original, modified });
    return () => {
      diff.dispose();
      original.dispose();
      modified.dispose();
    };
  }, [proposal.id, proposal.before, proposal.after, proposal.path]);

  useEffect(() => {
    if (proposal.status !== "pending") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onResolve(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [proposal.status, onResolve]);

  return (
    <div className="editor-host">
      <div ref={host} style={{ position: "absolute", inset: 0 }} />
      <DiffActions proposal={proposal} onResolve={onResolve} />
    </div>
  );
}
