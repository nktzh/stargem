import type { ReactNode } from "react";
import { Icon } from "../ui/Icon";

export function SearchEmpty({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <div className="search-empty">
      <Icon name={icon} size={24} />
      {children}
    </div>
  );
}
