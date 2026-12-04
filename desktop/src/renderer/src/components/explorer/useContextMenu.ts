import { useEffect, useState } from "react";
import type { DirEntry } from "@shared/types";

const MENU_W = 200;
const MENU_H = 100;

export type TreeMenu = { x: number; y: number; entry: DirEntry };

export function useContextMenu() {
  const [menu, setMenu] = useState<TreeMenu | null>(null);

  useEffect(() => {
    const close = () => setMenu(null);
    window.addEventListener("click", close);
    window.addEventListener("blur", close);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("blur", close);
    };
  }, []);

  function openAt(x: number, y: number, entry: DirEntry) {
    setMenu({ x: Math.min(x, window.innerWidth - MENU_W), y: Math.min(y, window.innerHeight - MENU_H), entry });
  }

  return { menu, openAt };
}
