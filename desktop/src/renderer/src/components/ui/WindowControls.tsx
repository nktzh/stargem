import type { WindowState } from "@shared/types";
import { api } from "../../lib/api";
import { Icon } from "./Icon";

export function WindowControls({ state }: { state: WindowState }) {
  const restore = state.maximized || state.fullscreen;
  return (
    <div className="win-controls" role="group" aria-label="Управление окном">
      <button className="win-btn" aria-label="Свернуть" title="Свернуть" onClick={() => api.window.minimize()}>
        <Icon name="remove" size={18} />
      </button>
      <button
        className="win-btn"
        aria-label={restore ? "Восстановить" : "Развернуть"}
        title={restore ? "Восстановить" : "Развернуть"}
        onClick={() => api.window.toggleMaximize()}
      >
        <Icon name={restore ? "filter_none" : "crop_square"} size={restore ? 16 : 18} className={restore ? "flip-x" : ""} />
      </button>
      <button className="win-btn close" aria-label="Закрыть" title="Закрыть" onClick={() => api.window.close()}>
        <Icon name="close" size={18} />
      </button>
    </div>
  );
}
