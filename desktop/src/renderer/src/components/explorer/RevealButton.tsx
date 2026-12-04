import { basename } from "../../lib/format";
import { Icon } from "../ui/Icon";

export function RevealButton({ path, onReveal }: { path: string; onReveal: (path: string) => void }) {
  return (
    <button className="hit-action" aria-label={`Показать ${basename(path)} в дереве`} title="Показать в дереве" onClick={() => onReveal(path)}>
      <Icon name="my_location" size={16} />
    </button>
  );
}
