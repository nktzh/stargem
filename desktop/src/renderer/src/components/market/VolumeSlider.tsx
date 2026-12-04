import type { CSSProperties } from "react";
import { VOLUME_MAX, VOLUME_MIN } from "./constants";

function ratio(volume: number): number {
  return (volume - VOLUME_MIN) / (VOLUME_MAX - VOLUME_MIN);
}

export function VolumeSlider({ volume, onChange }: { volume: number; onChange: (volume: number) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <label className="row" htmlFor="volume" style={{ justifyContent: "space-between" }}>
        <span className="label">Объём</span>
        <span className="num">{volume} млн</span>
      </label>
      <div className="range" style={{ "--ratio": ratio(volume) } as CSSProperties}>
        <div aria-hidden="true" className="range-track" />
        <div aria-hidden="true" className="range-fill" />
        <input
          id="volume"
          type="range"
          min={VOLUME_MIN}
          max={VOLUME_MAX}
          step={1}
          value={volume}
          aria-valuetext={`${volume} млн токенов`}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <div aria-hidden="true" className="range-thumb" />
      </div>
      <div className="row mono muted" style={{ justifyContent: "space-between", fontSize: 12 }}>
        <span>{VOLUME_MIN} млн</span>
        <span>{VOLUME_MAX} млн</span>
      </div>
    </div>
  );
}
