import type { PanelId } from "../../lib/docks";

export const LEFT_W = 296;
export const RIGHT_W = 440;
export const BOTTOM_H = 236;
export const CENTER_MIN = 360;
export const EDITOR_MIN = 120;
export const SPLITTER = 8;
export const RAIL_W = 48;

export const PANEL_LABEL: Record<PanelId, string> = { explorer: "Проводник", agent: "Агенты", terminal: "Терминал" };
export const PANEL_ICON: Record<PanelId, string> = { explorer: "folder_open", agent: "smart_toy", terminal: "terminal" };

type GridState = {
  leftOpen: boolean;
  rightOpen: boolean;
  bottomOpen: boolean;
  bottomExpanded: boolean;
  leftW: number;
  rightW: number;
  bottomH: number;
};

export function gridColumns({ leftOpen, rightOpen, leftW, rightW }: GridState): string {
  const left = `minmax(0, ${leftOpen ? leftW : 0}px) ${leftOpen ? SPLITTER : 0}px`;
  const right = `${rightOpen ? SPLITTER : 0}px minmax(0, ${rightOpen ? rightW : 0}px)`;
  return `${RAIL_W}px ${SPLITTER}px ${left} minmax(0, 1fr) ${right}`;
}

export function gridRows({ bottomOpen, bottomExpanded, bottomH }: GridState): string {
  const bottom = !bottomOpen ? "0px" : bottomExpanded ? "minmax(0, 1.5fr)" : `minmax(0, ${bottomH}px)`;
  return `minmax(${EDITOR_MIN}px, 1fr) ${bottomOpen ? SPLITTER : 0}px ${bottom}`;
}
