// The live handheld remains in the page to keep its scroll anchor, album and
// cable intact. Only its last LCD frame travels with the reader.
function captureLCD(arcade: HTMLElement, start: HTMLCanvasElement) {
  const lcd = arcade.querySelector<HTMLCanvasElement>("#city")!;
  start.width = lcd.width;
  start.height = lcd.height;
  start.getContext("2d")?.drawImage(lcd, 0, 0);
  start.classList.toggle("lcd-photo", lcd.classList.contains("lcd-photo"));
}

// Extrude the 100 × 109 face, including its asymmetric lower-right corner.
function buildCasing(casing: HTMLElement) {
  const points: [number, number][] = [];
  const segments = 4;
  const corners = [
    [91, 9, 9],
    [80, 89, 20],
    [9, 100, 9],
    [9, 9, 9],
  ];
  corners.forEach(([x, y, radius], corner) => {
    for (let i = 0; i <= segments; i++) {
      const angle = ((corner - 1 + i / segments) * Math.PI) / 2;
      points.push([x + radius * Math.cos(angle), y + radius * Math.sin(angle)]);
    }
  });
  const panels = points.map(([x, y], i) => {
    const [u, v] = points[(i + 1) % points.length];
    const angle = Math.atan2(v - y, u - x);
    const panel = document.createElement("i");
    if (y === 0 && v === 0) panel.className = "slot-wall";
    if (x === 100 && u === 100) panel.className = "volume-wall";
    panel.style.width = Math.hypot(u - x, v - y) + 0.13 + "cqw";
    panel.style.transform = `translate3d(${x}cqw,${y}cqw,calc(-1 * var(--depth))) rotateZ(${angle}rad) rotateX(90deg)`;
    panel.style.setProperty("--shade", String(0.22 * (1 - Math.cos(angle))));
    return panel;
  });
  casing.replaceChildren(...panels);
}

// All moving parts use the same clock so an early dismissal can run backwards
// from any point, including halfway through the cartridge snap.
const centered = 430;
const seated = 1280;
const recoilPitch = -13;
const upright = 2320;
const duration = 2520;
// The resting view uses ordinary CSS so the LCD stays selectable after the turn.
const timing = { duration, fill: "backwards" } as const;
const ease = "cubic-bezier(.22,.74,.32,1)";
const handoff = "cubic-bezier(.42,0,.24,1)";

function trajectory(
  arcade: HTMLElement,
  dialog: HTMLDialogElement,
  cart: HTMLElement,
) {
  const from = arcade.getBoundingClientRect();
  const to = dialog.getBoundingClientRect();
  const { width: w, height: h } = to;
  const centerX = to.left + w / 2;
  const centerY = to.top + h / 2;
  // Frame the cartridge first. Reserve room for its hover gap and the
  // projected top edge, even if the controls dip below the viewport.
  const drop = Math.max(
    innerHeight * 0.08 + cart.offsetHeight + 0.12 * w - to.top,
    innerHeight / 2 - centerY + cart.offsetHeight / 2 + 0.044 * w,
  );
  const pose = (
    x: number,
    y: number,
    roll: number,
    pitch: number,
    turn: number,
    z = 0,
  ) =>
    `translate(${x}px,${y}px) translateZ(${z}px) rotateZ(${roll}deg) rotateX(${pitch}deg) rotateY(${turn}deg)`;
  const staged = pose(0, drop, 0, -15, 0);
  const scale = from.width / w;
  const rest = getComputedStyle(arcade.querySelector(".console")!).transform;
  const x = from.left + from.width / 2 - centerX;
  const y = from.top + from.height / 2 - centerY;
  // Match the inline vanishing point at handoff, then center it on the dialog.
  const camera = [
    {
      offset: 0,
      perspectiveOrigin: `calc(50% + ${x}px) calc(50% + ${y}px)`,
      easing: handoff,
    },
    { offset: centered / duration, perspectiveOrigin: "50% 50%" },
    { offset: 1, perspectiveOrigin: "50% 50%" },
  ];
  const frames: Keyframe[] = [
    {
      offset: 0,
      transform: `translate(${x}px,${y}px) scale3d(${scale},${scale},${scale}) ${rest}`,
      easing: handoff,
    },
    { offset: centered / duration, transform: staged },
    { offset: 1130 / duration, transform: staged, easing: "ease-in" },
    {
      offset: 1170 / duration,
      transform: pose(0, drop + 0.01 * w, 0, recoilPitch, 0),
      easing: ease,
    },
  ];
  for (let step = 0; step <= 48; step++) {
    const t = step / 48;
    const travel = (1 - Math.cos(Math.PI * t)) / 2;
    const bank = Math.sin(2 * Math.PI * travel);
    // Move the pivot back as the near edge sweeps towards the camera.
    const lift = Math.sin(Math.PI * travel);
    frames.push({
      offset: (seated + (upright - seated) * t) / duration,
      transform: pose(
        -0.018 * w * bank,
        drop * (1 - travel) ** 2 - 0.012 * h * lift,
        -4 * bank,
        recoilPitch * (1 - travel) ** 3 - 4 * bank,
        -360 * travel,
        -0.58 * w * lift,
      ),
    });
  }
  frames.push({ offset: 1, transform: "rotateY(-360deg)" });

  const above = "calc(-100% - 8cqw)";
  const hover = "calc(-100% - 5cqw)";
  const cartridge = (
    ms: number,
    y: string,
    opacity = 1,
    easing = "linear",
    yaw = 0,
  ) => ({
    offset: ms / duration,
    transform: `translate3d(0,${y},var(--cart-z)) rotateY(${yaw}deg)`,
    opacity,
    easing,
  });

  const insertion = [
    cartridge(0, above, 0, "linear", -12),
    cartridge(centered, above, 0, ease, -12),
    cartridge(640, hover, 1),
    cartridge(890, hover, 1, "cubic-bezier(.42,0,.75,.6)"),
    cartridge(1160, "-0.4cqw", 1, "ease-out"),
    cartridge(1210, "-1.8cqw", 1, "ease-in-out"),
    cartridge(seated, "var(--cart-seat)"),
    cartridge(duration, "var(--cart-seat)"),
  ];
  return { frames, camera, insertion };
}

export function turnHandheld(
  dialog: HTMLDialogElement,
  pauseReader: (paused: boolean) => void,
) {
  const arcade = dialog
    .closest("#about")!
    .querySelector<HTMLElement>(".arcade")!;
  const rotor = dialog.querySelector<HTMLElement>(".reader-rotor")!;
  const casing = dialog.querySelector<HTMLElement>(".reader-casing")!;
  const cart = dialog.querySelector<HTMLElement>(".game-cart")!;
  const screen = dialog.querySelector<HTMLElement>(".reader-screen")!;
  const start = dialog.querySelector<HTMLCanvasElement>(".reader-start")!;
  const hint = dialog.querySelector<HTMLElement>("#reader-hint")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const animations: Animation[] = [];
  let closing = false;

  function beginTurn() {
    pauseReader(true);
    rotor.style.willChange = "transform";
    cart.style.willChange = "transform";
    buildCasing(casing);
  }
  function endTurn() {
    rotor.style.removeProperty("will-change");
    cart.style.removeProperty("will-change");
    casing.replaceChildren();
  }

  function sizeReader(width: number) {
    dialog.style.setProperty("--inline-width", width + "px");
  }
  sizeReader(arcade.getBoundingClientRect().width);
  const observer = new ResizeObserver(([entry]) =>
    sizeReader(entry.contentRect.width),
  );
  observer.observe(arcade);

  if (!reduced.matches) {
    captureLCD(arcade, start);
    const path = trajectory(arcade, dialog, cart);
    beginTurn();
    const turn = rotor.animate(path.frames, timing);
    const reveal = [
      { offset: 0, opacity: 0 },
      { offset: upright / duration, opacity: 0, easing: "ease-out" },
      { offset: 1, opacity: 1 },
    ];
    animations.push(
      turn,
      dialog.animate(path.camera, timing),
      cart.animate(path.insertion, timing),
      screen.animate(reveal, timing),
      hint.animate(reveal, timing),
      start.animate(
        reveal.map((frame) => ({ ...frame, opacity: 1 - frame.opacity })),
        timing,
      ),
    );
    turn.onfinish = () => {
      endTurn();
      pauseReader(false);
    };
  }

  function land() {
    if (closing) return;
    closing = true;
    const [turn, camera, insertion] = animations;
    if (!turn || reduced.matches) {
      dialog.close();
      return;
    }
    const speed = 2;
    const remaining = Number(turn.currentTime) / speed;
    dialog.style.setProperty(
      "--return-delay",
      Math.max(0, remaining - 220) + "ms",
    );
    dialog.dataset.returning = "";
    // Re-measure at rest in case the layout changed. A partial turn can
    // reverse in place with its existing panels and keyframes.
    if (turn.playState === "finished") {
      const path = trajectory(arcade, dialog, cart);
      (turn.effect as KeyframeEffect).setKeyframes(path.frames);
      (camera.effect as KeyframeEffect).setKeyframes(path.camera);
      (insertion.effect as KeyframeEffect).setKeyframes(path.insertion);
    }
    if (!casing.childElementCount) beginTurn();
    turn.onfinish = () => dialog.close();
    for (const animation of animations) {
      animation.playbackRate = -speed;
      animation.play();
    }
  }
  function dispose() {
    observer.disconnect();
    for (const animation of animations) animation.cancel();
    endTurn();
  }
  return { land, dispose };
}
