import { useState } from "react";
import type { DirEntry } from "@shared/types";
import { api, errorText } from "../../lib/api";
import type { FileTree } from "./useFileTree";
import { joinPath, parentOf, type Draft } from "./types";

const INVALID_NAME = /[\\:*?"<>|]/;

type Options = {
  tree: FileTree;
  beforeCreate: () => void;
  onOpen: (path: string) => void;
  onError: (message: string) => void;
  onRenamed: (from: string, to: string) => void;
  onDeleted: (path: string) => void;
};

function confirmRemove(entry: DirEntry): boolean {
  const scope = entry.kind === "dir" ? " со всем содержимым" : "";
  return window.confirm(`Удалить «${entry.name}»${scope}? Отменить удаление нельзя.`);
}

export function useTreeEdits({ tree, beforeCreate, onOpen, onError, onRenamed, onDeleted }: Options) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [draftName, setDraftName] = useState("");

  function startCreate(kind: "file" | "dir") {
    beforeCreate();
    const parent = tree.targetDir();
    tree.expand(parent);
    setDraft({ parent, kind });
    setDraftName("");
  }

  function startRename(entry: DirEntry) {
    setDraft({ rename: entry.path });
    setDraftName(entry.name);
  }

  function cancel() {
    setDraft(null);
  }

  async function rename(from: string, name: string) {
    const parent = parentOf(from);
    const to = joinPath(parent, name);
    if (to === from) return;
    await api.project.rename(from, to);
    onRenamed(from, to);
    await tree.load(parent);
  }

  async function create(parent: string, kind: "file" | "dir", name: string) {
    const path = joinPath(parent, name);
    await api.project.create(path, kind);
    await tree.load(parent);
    if (kind === "file") onOpen(path);
  }

  async function commit() {
    const d = draft;
    const name = draftName.trim();
    setDraft(null);
    if (!d || !name) return;
    if (INVALID_NAME.test(name)) return onError("Недопустимые символы в имени.");
    try {
      if ("rename" in d) await rename(d.rename, name);
      else await create(d.parent, d.kind, name);
    } catch (e) {
      onError(errorText(e));
    }
  }

  async function remove(entry: DirEntry) {
    if (!confirmRemove(entry)) return;
    try {
      await api.project.remove(entry.path);
      onDeleted(entry.path);
      await tree.load(parentOf(entry.path));
    } catch (e) {
      onError(errorText(e));
    }
  }

  return { draft, draftName, setDraftName, startCreate, startRename, cancel, commit, remove };
}

export type TreeEdits = ReturnType<typeof useTreeEdits>;
