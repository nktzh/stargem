import { useState } from "react";
import type { AiModel } from "@shared/types";
import { Icon } from "../ui/Icon";
import { Markdown } from "../ui/Markdown";
import { ModelIcon } from "../ui/ModelIcon";

type AssistantMessageProps = { text: string; reasoning: string; streaming: boolean; model: AiModel | null };

function Reasoning({ text, thinking }: { text: string; thinking: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button className="row mono muted" style={{ gap: 6, fontSize: 13 }} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <Icon name="psychology" size={16} />
        {thinking ? "Размышляет…" : "Размышления"}
        <Icon name={open ? "expand_more" : "chevron_right"} size={16} />
      </button>
      {open && (
        <p className="muted" style={{ fontSize: 13, lineHeight: "19px", whiteSpace: "pre-wrap", margin: "6px 0 0 22px" }}>
          {text}
        </p>
      )}
    </div>
  );
}

export function AssistantMessage({ text, reasoning, streaming, model }: AssistantMessageProps) {
  return (
    <>
      {reasoning && <Reasoning text={reasoning} thinking={streaming && !text} />}
      {(text || (streaming && !reasoning)) && (
        <div className="bot">
          <span className="bot-ico" aria-hidden="true" title={model?.name}>
            {model ? <ModelIcon lab={model.lab} model={model.id} size={16} /> : <Icon name="smart_toy" size={16} />}
          </span>
          <Markdown text={text} caret={streaming} />
        </div>
      )}
    </>
  );
}
