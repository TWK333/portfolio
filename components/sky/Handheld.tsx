import { useEffect, useRef } from "react";
import { mountCity } from "./city";
type Props = {
  mode: number;
  index: number;
  count: number;
  step: (delta: number) => void;
  changeMode: (delta: number) => void;
};
export function Handheld({ mode, index, count, step, changeMode }: Props) {
  const screen = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (screen.current) return mountCity(screen.current, mode, index, count);
  }, [mode, index, count]);
  return (
    <div className="arcade">
      <div
        className="console"
        role="group"
        aria-label="Interactive profile controls"
      >
        <div className="jack" aria-hidden="true">
          <i></i>
        </div>
        <div className="frame">
          <div className="bezel">
            <div className="screen">
              <canvas
                ref={screen}
                id="city"
                width="208"
                height="120"
                aria-label="Pixel art of Kuala Lumpur with a smiling computer"
              ></canvas>
            </div>
            <div className="trim">
              <div>
                <i></i>POWER
              </div>
              <svg viewBox="0 0 112 45">
                <use href="#logo" />
              </svg>
              <span>STEREO</span>
            </div>
          </div>
          <div className="pad">
            <button
              onClick={() => changeMode(-1)}
              aria-label="Previous category"
            ></button>
            <button
              onClick={() => step(-1)}
              aria-label="Previous item"
            ></button>
            <button onClick={() => step(1)} aria-label="Next item"></button>
            <button
              onClick={() => changeMode(1)}
              aria-label="Next category"
            ></button>
          </div>
          <div className="fire">
            <button onClick={() => step(-1)} aria-label="Previous entry">
              B
            </button>
            <button onClick={() => step(1)} aria-label="Next entry">
              A
            </button>
          </div>
          <div className="speaker" aria-hidden="true">
            <i></i>
            <i></i>
            <i></i>
            <i></i>
            <i></i>
            <i></i>
            <i></i>
          </div>
        </div>
      </div>
      <svg className="sparkle first" viewBox="0 0 60 70" aria-hidden="true">
        <use href="#spark" />
      </svg>
      <svg className="sparkle second" viewBox="0 0 60 70" aria-hidden="true">
        <use href="#spark" />
      </svg>
    </div>
  );
}
