import type { AgentItem } from "@shared/types";
import { Icon } from "../ui/Icon";
import { DEFAULT_TOOL_ICON, TOOL_ICON } from "./toolIcons";

type ToolItem = Extract<AgentItem, { type: "tool" }>;

const CODE_STYLE = { fontFamily: "var(--font-code)", fontSize: 12.5 };

export function ToolCall({ item, onOpenFile }: { item: ToolItem; onOpenFile: (path: string) => void }) {
  const icon = item.ok === false ? "error" : (TOOL_ICON[item.tool] ?? DEFAULT_TOOL_ICON);
  return (
    <div className="card row" style={{ gap: 10, padding: "4px 4px 4px 12px", minHeight: 40 }}>
      <Icon name={icon} size={18} className="muted" />
      <span className="muted" style={{ fontSize: 13, flex: "none" }}>
        {item.label}
      </span>
      {item.tool === "read_file" ? (
        <button className="ellipsis" style={{ ...CODE_STYLE, textAlign: "left" }} onClick={() => onOpenFile(item.detail)}>
          {item.detail}
        </button>
      ) : (
        <code className="ellipsis" style={CODE_STYLE}>
          {item.detail}
        </code>
      )}
      <div className="grow" />
      <span className="mono muted" style={{ fontSize: 13, paddingRight: 8, flex: "none" }}>
        {item.result}
      </span>
    </div>
  );
}
