export type PanelId = "explorer" | "agent" | "terminal";
export type Dock = "left" | "right" | "bottom";
export type Docks = Record<PanelId, Dock>;

export const PANELS: PanelId[] = ["explorer", "agent", "terminal"];
export const DOCKS: Dock[] = ["left", "right", "bottom"];
export const DEFAULT_DOCKS: Docks = { explorer: "left", agent: "right", terminal: "bottom" };

export function parseDocks(raw: string | null): Docks {
  try {
    const v = JSON.parse(raw ?? "") as Partial<Docks>;
    const used = PANELS.map((p) => v[p]);
    if (used.every((d) => DOCKS.includes(d as Dock)) && new Set(used).size === DOCKS.length) {
      return { explorer: v.explorer!, agent: v.agent!, terminal: v.terminal! };
    }
  } catch {
  }
  return { ...DEFAULT_DOCKS };
}

export function panelAt(docks: Docks, dock: Dock): PanelId {
  return PANELS.find((p) => docks[p] === dock)!;
}

export function moveTo(docks: Docks, panel: PanelId, to: Dock): Docks {
  const from = docks[panel];
  if (from === to) return docks;
  const other = panelAt(docks, to);
  return { ...docks, [panel]: to, [other]: from };
}

export function dockAt(area: { left: number; top: number; width: number; height: number }, x: number, y: number): Dock | null {
  const rx = (x - area.left) / area.width;
  const ry = (y - area.top) / area.height;
  if (rx < 0 || rx > 1 || ry < 0 || ry > 1) return null;
  if (rx < 0.25) return "left";
  if (rx > 0.75) return "right";
  if (ry > 0.6) return "bottom";
  return null;
}
