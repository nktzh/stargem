import { CARD_OUTLINE } from "./styles";

export type SegmentedOption<T> = { id: T; label: string };

type SegmentedProps<T> = {
  label: string;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function Segmented<T extends string | number>({ label, options, value, onChange }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className={`box-border flex h-10 gap-1 rounded-lg bg-obsidian p-1 ${CARD_OUTLINE}`}>
      {options.map((option) => (
        <button
          key={String(option.id)}
          type="button"
          className="sg-seg sg-label h-8 rounded-sm border-0 px-3.5"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
