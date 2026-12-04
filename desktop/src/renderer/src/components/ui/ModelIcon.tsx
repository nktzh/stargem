import { labLogo } from "../../lib/labs";
import { Icon } from "./Icon";

export function ModelIcon({
  lab,
  model,
  size = 18,
  className = "",
}: {
  lab?: string | null;
  model?: string | null;
  size?: 16 | 18 | 20 | 24;
  className?: string;
}) {
  const src = labLogo(lab, model);
  if (!src) return <Icon name="memory" size={size} className={className} />;
  return (
    <span
      className={("lab-logo " + className).trim()}
      aria-hidden="true"
      style={{ width: size, height: size, WebkitMaskImage: `url("${src}")`, maskImage: `url("${src}")` }}
    />
  );
}
