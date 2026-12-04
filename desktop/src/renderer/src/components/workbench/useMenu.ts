import { useEffect, useState } from "react";

export type MenuId = "project" | "account";

export function useMenu() {
  const [menu, setMenu] = useState<MenuId | null>(null);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [menu]);

  const toggle = (id: MenuId) => setMenu((current) => (current === id ? null : id));
  return { menu, toggle };
}
