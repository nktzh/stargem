import type { DirEntry } from "@shared/types";
import { fileIcon } from "../../lib/format";
import { Icon } from "../ui/Icon";
import { DraftRow } from "./DraftRow";
import type { FileTree as Tree } from "./useFileTree";
import type { TreeEdits } from "./useTreeEdits";
import { rowIndent } from "./types";

type TreeContext = {
  tree: Tree;
  edits: TreeEdits;
  active: string | null;
  git: Record<string, string>;
  changedPaths: string[];
  onOpen: (path: string) => void;
  onContextMenu: (x: number, y: number, entry: DirEntry) => void;
};

function entryIcon(entry: DirEntry, open: boolean): string {
  if (entry.kind === "dir") return open ? "folder_open" : "folder";
  return fileIcon(entry.path);
}

function gitBadge(entry: DirEntry, git: Record<string, string>, changedPaths: string[]): string {
  if (git[entry.path]) return git[entry.path];
  return entry.kind === "dir" && changedPaths.some((p) => p.startsWith(entry.path + "/")) ? "•" : "";
}

function Draft({ ctx, depth, icon }: { ctx: TreeContext; depth: number; icon: string }) {
  const { edits } = ctx;
  return (
    <DraftRow
      depth={depth}
      icon={icon}
      value={edits.draftName}
      onChange={edits.setDraftName}
      onCommit={() => void edits.commit()}
      onCancel={edits.cancel}
    />
  );
}

function TreeEntry({ ctx, entry, depth }: { ctx: TreeContext; entry: DirEntry; depth: number }) {
  const { tree, edits, active } = ctx;
  const open = tree.expanded.has(entry.path);
  const draft = edits.draft;

  if (draft && "rename" in draft && draft.rename === entry.path) {
    return (
      <div>
        <Draft ctx={ctx} depth={depth} icon={entry.kind === "dir" ? "folder" : fileIcon(entry.path)} />
      </div>
    );
  }

  return (
    <div style={{ display: "contents" }}>
      <button
        className={"tree-row" + (active === entry.path ? " is-active" : "") + (tree.selected === entry.path ? " is-selected" : "")}
        style={{ paddingLeft: rowIndent(depth) }}
        title={entry.path}
        data-path={entry.path}
        onClick={() => {
          tree.setSelected(entry.path);
          if (entry.kind === "dir") tree.toggle(entry.path);
          else ctx.onOpen(entry.path);
        }}
        onContextMenu={(ev) => {
          ev.preventDefault();
          tree.setSelected(entry.path);
          ctx.onContextMenu(ev.clientX, ev.clientY, entry);
        }}
        onKeyDown={(ev) => {
          if (ev.key === "F2") edits.startRename(entry);
          if (ev.key === "Delete") void edits.remove(entry);
        }}
      >
        <Icon name={entry.kind === "dir" ? (open ? "expand_more" : "chevron_right") : ""} size={16} className="chev" />
        <Icon name={entryIcon(entry, open)} size={18} />
        <span className="ellipsis">{entry.name}</span>
        <span className="git">{gitBadge(entry, ctx.git, ctx.changedPaths)}</span>
      </button>
      {entry.kind === "dir" && open && <TreeLevel ctx={ctx} dir={entry.path} depth={depth + 1} />}
    </div>
  );
}

function TreeLevel({ ctx, dir, depth }: { ctx: TreeContext; dir: string; depth: number }) {
  const list = ctx.tree.children[dir];
  const draft = ctx.edits.draft;
  if (!list) return null;

  return (
    <>
      {draft && "parent" in draft && draft.parent === dir && <Draft ctx={ctx} depth={depth} icon={draft.kind === "dir" ? "folder" : "draft"} />}
      {list.length === 0 && dir === "" && !draft && <p className="tree-note">Папка проекта пуста.</p>}
      {list.map((entry) => (
        <TreeEntry key={entry.path} ctx={ctx} entry={entry} depth={depth} />
      ))}
    </>
  );
}

export function FileTree(props: TreeContext & { projectName: string }) {
  return (
    <>
      <div className="tree-row" style={{ paddingLeft: rowIndent(0) }}>
        <Icon name="expand_more" size={16} className="chev" />
        <span className="label ellipsis" style={{ fontSize: 12, color: "var(--silver)" }}>
          {props.projectName}
        </span>
      </div>
      <TreeLevel ctx={props} dir="" depth={1} />
    </>
  );
}
