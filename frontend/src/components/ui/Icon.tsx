import type { CSSProperties } from "react";

const OPSZ_MIN = 20;
const OPSZ_MAX = 48;

type IconProps = {
  name: string;
  size?: number;
  className?: string;
  style?: CSSProperties;
};

export function Icon({ name, size = 20, className = "", style }: IconProps) {
  const opsz = Math.min(OPSZ_MAX, Math.max(OPSZ_MIN, size));
  return (
    <span
      className={`sg-icon ${className}`}
      aria-hidden="true"
      style={{
        fontSize: size,
        fontVariationSettings: `"FILL" 0, "wght" 300, "GRAD" 0, "opsz" ${opsz}`,
        ...style,
      }}
    >
      {name}
    </span>
  );
}
