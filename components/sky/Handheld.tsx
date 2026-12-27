import {
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import { mountCity } from "./city";
import { changeDisplay, initialDisplay, loadAlbum } from "./handheldAlbum";
import { revealPhoto } from "./signalLoss";

type Props = {
  reading: boolean;
  albumAvailable: boolean;
  mode: number;
  index: number;
  count: number;
  step: (delta: number) => void;
  changeMode: (delta: number) => void;
};
export function Handheld({
  reading,
  albumAvailable,
  mode,
  index,
  count,
  step,
  changeMode,
}: Props) {
  const screen = useRef<HTMLCanvasElement>(null);
  const city = useRef<ReturnType<typeof mountCity>>(undefined);
  const [tencent, dispatch] = useReducer(changeDisplay, initialDisplay);
  // Suspend the album off-station, including its pending decode or animation.
  const display = albumAvailable ? tencent : initialDisplay;
  const { phase } = display;
  const locked = phase === "glitch" || phase === "loading";
  const photo = phase === "photos" ? display.album[display.index] : null;

  useLayoutEffect(() => {
    if (phase !== "city" || !screen.current) return;
    const player = mountCity(screen.current, mode, index, count);
    city.current = player;
    return () => {
      player?.dispose();
      city.current = undefined;
    };
  }, [phase, mode, index, count]);

  useLayoutEffect(() => {
    city.current?.setPaused(reading);
  }, [reading, phase, mode, index, count]);

  useEffect(() => {
    if (phase === "loading") {
      return loadAlbum((album) =>
        dispatch({ type: "loaded", album, roll: Math.random() }),
      );
    }
  }, [phase]);

  useLayoutEffect(() => {
    const lcd = screen.current;
    if (!lcd) return;
    if (display.phase === "glitch") {
      return revealPhoto(lcd, display.album[display.index], () =>
        dispatch({ type: "revealed" }),
      );
    }
    if (photo) lcd.getContext("2d")?.drawImage(photo, 0, 0);
  }, [display, photo]);

  function press(direction: -1 | 1) {
    dispatch({ type: "press", direction, roll: Math.random() });
  }
  return (
    <div className="arcade">
      <div
        className="console"
        data-signal={phase}
        aria-busy={locked}
        onKeyDown={(event) => {
          if (locked) event.stopPropagation();
        }}
        role="group"
        aria-label="Interactive profile controls"
      >
        <div className="jack" aria-hidden="true">
          <i></i>
        </div>
        <HandheldFace
          pad={
            <>
              <button
                disabled={locked}
                onClick={() => changeMode(-1)}
                aria-label="Previous category"
              ></button>
              <button
                disabled={locked}
                onClick={() => step(-1)}
                aria-label="Previous item"
              ></button>
              <button
                disabled={locked}
                onClick={() => step(1)}
                aria-label="Next item"
              ></button>
              <button
                disabled={locked}
                onClick={() => changeMode(1)}
                aria-label="Next category"
              ></button>
            </>
          }
          fire={
            <>
              <button
                disabled={locked || !albumAvailable}
                onClick={() => press(-1)}
                aria-label={photo ? "B — Previous photo" : "B"}
              >
                B
              </button>
              <button
                disabled={locked || !albumAvailable}
                onClick={() => press(1)}
                aria-label={photo ? "A — Next photo" : "A"}
              >
                A
              </button>
            </>
          }
        >
          <canvas
            ref={screen}
            id="city"
            className={photo ? "lcd-photo" : undefined}
            width={photo?.naturalWidth ?? 208}
            height={photo?.naturalHeight ?? 120}
            role="img"
            aria-label={
              photo?.alt ?? "Pixel art of Kuala Lumpur with a smiling computer"
            }
          ></canvas>

          {(display.phase === "loading" ||
            (display.phase === "city" && display.attempts > 0)) && (
            <span
              className="signal-hint"
              aria-hidden="true"
              key={display.phase === "loading" ? "loading" : display.attempts}
            >
              ?
            </span>
          )}
          {display.phase === "photos" && (
            <span className="photo-position" role="status" key={display.index}>
              {display.index + 1} / {display.album.length}
            </span>
          )}
        </HandheldFace>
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

// Both views use this exact face. Only the LCD content and key actions change.
export function HandheldFace({
  children,
  pad,
  fire,
  reader = false,
}: {
  children: ReactNode;
  pad: ReactNode;
  fire: ReactNode;
  reader?: boolean;
}) {
  return (
    <div className={reader ? "frame reader-front" : "frame"}>
      <div className="bezel">
        <div className="screen">{children}</div>
        <HandheldTrim />
      </div>
      <div className="pad">{pad}</div>
      <div className="fire">{fire}</div>
      <HandheldSpeaker />
    </div>
  );
}
function HandheldTrim() {
  return (
    <div className="trim">
      <div>
        <i></i>POWER
      </div>
      <svg viewBox="0 0 112 45">
        <use href="#logo" />
      </svg>
      <span>STEREO</span>
    </div>
  );
}

function HandheldSpeaker() {
  return (
    <div className="speaker" aria-hidden="true">
      <i></i>
      <i></i>
      <i></i>
      <i></i>
      <i></i>
      <i></i>
      <i></i>
    </div>
  );
}
