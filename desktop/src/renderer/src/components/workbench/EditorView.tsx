import type { Proposal } from "@shared/types";
import { errorText } from "../../lib/api";
import { CodeEditor, type RevealTarget } from "../editor/CodeEditor";
import { isDirty, saveDoc } from "../editor/documents";
import { DiffView } from "../editor/DiffView";
import { Icon } from "../ui/Icon";
import { EditorTabs } from "./EditorTabs";
import { EmptyEditor } from "./EmptyEditor";

type EditorViewProps = {
  tabs: string[];
  active: string | null;
  diff: Proposal | null;
  reveal: RevealTarget | null;
  onSelectTab: (path: string) => void;
  onCloseTab: (path: string) => void;
  onCloseDiff: () => void;
  onResolveDiff: (accept: boolean) => void;
  onDocChanged: () => void;
  onCursor: (line: number, col: number) => void;
  onError: (message: string) => void;
};

function SaveButton({ path, onSaved, onError }: { path: string; onSaved: () => void; onError: (message: string) => void }) {
  return (
    <button
      className="ib"
      aria-label="Сохранить (Ctrl+S)"
      title="Сохранить (Ctrl+S)"
      onClick={() =>
        void saveDoc(path)
          .then(onSaved)
          .catch((e) => onError(errorText(e)))
      }
    >
      <Icon name="save" size={18} />
    </button>
  );
}

export function EditorView(props: EditorViewProps) {
  const { active, diff } = props;

  return (
    <section className="panel" aria-label="Редактор" style={{ flex: 1, minHeight: 0 }}>
      <div className="row" style={{ height: 48, flex: "none", gap: 4, padding: "0 8px", borderBottom: "1px solid var(--graphite)" }}>
        <EditorTabs
          tabs={props.tabs}
          active={active}
          diff={diff}
          onSelect={props.onSelectTab}
          onClose={props.onCloseTab}
          onCloseDiff={props.onCloseDiff}
        />
        {active && !diff && isDirty(active) && <SaveButton path={active} onSaved={props.onDocChanged} onError={props.onError} />}
      </div>
      {diff ? (
        <DiffView proposal={diff} onResolve={props.onResolveDiff} />
      ) : active ? (
        <div className="editor-host">
          <CodeEditor
            path={active}
            reveal={props.reveal}
            onChange={props.onDocChanged}
            onCursor={props.onCursor}
            onSaved={props.onDocChanged}
            onError={props.onError}
          />
        </div>
      ) : (
        <EmptyEditor />
      )}
    </section>
  );
}
