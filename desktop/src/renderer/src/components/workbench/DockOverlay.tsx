import { DOCKS } from "../../lib/docks";
import { Icon } from "../ui/Icon";
import { PANEL_ICON, PANEL_LABEL } from "./layout";
import type { DockDrag } from "./useDockDrag";

const CHIP_OFFSET = 12;

export function DockOverlay({ drag }: { drag: DockDrag }) {
  return (
    <div className="dock-overlay" aria-hidden="true">
      {DOCKS.map((d) => (
        <div key={d} className={`dock-zone dock-zone-${d}` + (drag.target === d ? " is-target" : "")} />
      ))}
      {drag.moved && (
        <div className="dock-chip" style={{ left: drag.x + CHIP_OFFSET, top: drag.y + CHIP_OFFSET }}>
          <Icon name={PANEL_ICON[drag.panel]} size={16} />
          {PANEL_LABEL[drag.panel]}
        </div>
      )}
    </div>
  );
}
