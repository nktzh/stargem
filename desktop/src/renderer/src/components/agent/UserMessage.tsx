import { basename } from "../../lib/format";
import { Icon } from "../ui/Icon";

export function UserMessage({ text, files }: { text: string; files: string[] }) {
  return (
    <div className="bubble">
      {text}
      {files.length > 0 && (
        <div className="row" style={{ gap: 4, flexWrap: "wrap", marginTop: 6 }}>
          {files.map((f) => (
            <span key={f} className="chip" style={{ background: "var(--nebula)" }}>
              <Icon name="code" size={16} />
              {basename(f)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
