export function Icon({
  name,
  size = 20,
  className = "",
  fill = false,
}: {
  name: string;
  size?: 16 | 18 | 20 | 24;
  className?: string;
  fill?: boolean;
}) {
  const cls = ["ms", size !== 20 ? `s${size}` : "", fill ? "fill" : "", className].filter(Boolean).join(" ");
  return (
    <span className={cls} aria-hidden="true">
      {name}
    </span>
  );
}
