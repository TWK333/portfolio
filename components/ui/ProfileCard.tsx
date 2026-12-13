"use client";

import {
  memo,
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { FiMail } from "react-icons/fi";

import "./ProfileCard.css";

type ThemePalette = "dark" | "light";
type ProfileCardStyle = CSSProperties &
  Record<`--pc-${string}`, string | number>;

type DeviceOrientationEventWithPermission = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

export type ProfileCardProps = {
  avatarUrl?: string;
  avatarAlt?: string;
  iconUrl?: string;
  miniAvatarUrl?: string;
  name?: string;
  title?: string;
  handle?: string;
  status?: string;
  statusColor?: string;
  contactText?: string;
  showUserInfo?: boolean;
  onContactClick?: () => void;
  theme?: ThemePalette | "auto";
  backdropColor?: string;
  radius?: number;
  holo?: number;
  glare?: number;
  enableTilt?: boolean;
  tiltStrength?: number;
  parallax?: number;
  enableMobileTilt?: boolean;
  mobileTiltSensitivity?: number;
  intro?: boolean;
  className?: string;
  children?: ReactNode;
};

const THEMES: Record<ThemePalette, Record<`--pc-${string}`, string>> = {
  dark: {
    "--pc-frame":
      "linear-gradient(160deg, rgb(245 240 230 / 8%) 0%, rgb(17 17 14 / 82%) 100%)",
    "--pc-frame-edge": "var(--line, rgb(245 240 230 / 17%))",
    "--pc-frame-highlight": "rgb(245 240 230 / 13%)",
    "--pc-frame-shadow":
      "0 26px 64px -20px rgb(0 0 0 / 72%), 0 8px 20px -10px rgb(0 0 0 / 48%)",
    "--pc-tile":
      "radial-gradient(circle at 22% 18%, rgb(245 240 230 / 12%), transparent 42%), radial-gradient(circle at 82% 82%, color-mix(in srgb, var(--lime, #dfff4f) 16%, transparent), transparent 48%), linear-gradient(165deg, #1b1b17 0%, #11110e 100%)",
    "--pc-tile-edge": "rgb(245 240 230 / 10%)",
    "--pc-tile-highlight": "rgb(245 240 230 / 14%)",
    "--pc-tile-shadow": "0 4px 12px -4px rgb(0 0 0 / 65%)",
    "--pc-ink": "var(--paper, #f5f0e6)",
    "--pc-muted": "var(--muted, rgb(245 240 230 / 66%))",
    "--pc-hover": "brightness(1.1)",
    "--pc-press": "brightness(0.85)",
    "--pc-shade": "rgb(11 11 9 / 42%)",
  },
  light: {
    "--pc-frame": "rgb(251 249 244 / 88%)",
    "--pc-frame-edge": "rgb(18 19 17 / 12%)",
    "--pc-frame-highlight": "rgb(255 255 255 / 95%)",
    "--pc-frame-shadow":
      "0 1px 2px rgb(18 19 17 / 4%), 0 22px 54px -8px rgb(18 19 17 / 10%)",
    "--pc-tile":
      "radial-gradient(circle at 86% 14%, rgb(20 69 47 / 8%), transparent 44%), linear-gradient(180deg, #ffffff 0%, #f5f1e8 100%)",
    "--pc-tile-edge": "rgb(18 19 17 / 10%)",
    "--pc-tile-highlight": "rgb(255 255 255 / 100%)",
    "--pc-tile-shadow": "0 4px 12px -6px rgb(18 19 17 / 16%)",
    "--pc-ink": "var(--paper, #121311)",
    "--pc-muted": "var(--muted, #53554e)",
    "--pc-hover": "brightness(0.97)",
    "--pc-press": "brightness(0.92)",
    "--pc-shade": "rgb(18 19 17 / 12%)",
  },
};

const FOILS: Record<ThemePalette, Record<`--pc-${string}`, string>> = {
  dark: {
    "--pc-blend": "color-dodge",
    "--pc-holo-filter": "hue-rotate(0deg)",
    "--pc-sheen": "rgb(245 240 230 / 16%)",
  },
  light: {
    "--pc-blend": "multiply",
    "--pc-holo-filter": "invert(1) hue-rotate(180deg)",
    "--pc-sheen": "rgb(255 255 255 / 0%)",
  },
};

const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='500' height='500'><filter id='g' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0.55 0 0 0 -0.24 0.55 0 0 0 -0.24 0.55 0 0 0 -0.24 0 0 0 0 1'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>",
)}")`;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const isDark = (color: string) => {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(color).trim());
  if (!match) return null;
  const hex =
    match[1].length === 3
      ? match[1].replace(/./g, (digit) => digit + digit)
      : match[1];
  const [r, g, b] = [0, 2, 4].map(
    (index) => parseInt(hex.slice(index, index + 2), 16) / 255,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.5;
};

const ProfileCard = ({
  avatarUrl = "",
  avatarAlt,
  iconUrl,
  miniAvatarUrl,
  name = "Javi A. Torres",
  title = "Software Engineer",
  handle = "javicodes",
  status = "Online",
  statusColor = "#22c55e",
  contactText = "Contact",
  showUserInfo = true,
  onContactClick,
  theme = "dark",
  backdropColor,
  radius = 16,
  holo = 0.8,
  glare = 0.5,
  enableTilt = true,
  tiltStrength = 12,
  parallax = 8,
  enableMobileTilt = false,
  mobileTiltSensitivity = 5,
  intro = true,
  className = "",
  children,
}: ProfileCardProps) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<{
    aim: (nx: number, ny: number, on?: boolean) => void;
    release: () => void;
    write: () => void;
  } | null>(null);
  const settingsRef = useRef({
    enableTilt,
    tiltStrength,
    parallax,
    mobileTiltSensitivity,
    intro,
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const size = { width: root.offsetWidth, height: root.offsetHeight };
    const x = { p: 0, v: 0, target: 0 };
    const y = { p: 0, v: 0, target: 0 };
    const light = { p: 0, target: 0 };
    let raf = 0;
    let last = 0;
    let slowUntil = 0;
    let touchId: number | null = null;

    const write = () => {
      const {
        enableTilt: tiltOn,
        tiltStrength: strength,
        parallax: depth,
      } = settingsRef.current;
      const angle = tiltOn && !reduced ? strength : 0;
      const tilt = Math.min(1, Math.hypot(x.p, y.p));
      const style = root.style;
      style.setProperty(
        "--pc-light-x",
        `${((x.p + 1) * 0.5 * size.width).toFixed(1)}px`,
      );
      style.setProperty(
        "--pc-light-y",
        `${((y.p + 1) * 0.5 * size.height).toFixed(1)}px`,
      );
      style.setProperty("--pc-pointer-x", `${((x.p + 1) * 50).toFixed(2)}%`);
      style.setProperty("--pc-pointer-y", `${((y.p + 1) * 50).toFixed(2)}%`);
      style.setProperty("--pc-band-x", `${(50 + x.p * 15).toFixed(2)}%`);
      style.setProperty("--pc-band-y", `${(50 + y.p * 15).toFixed(2)}%`);
      style.setProperty("--pc-rotate-x", `${(y.p * angle).toFixed(3)}deg`);
      style.setProperty("--pc-rotate-y", `${(-x.p * angle).toFixed(3)}deg`);
      style.setProperty(
        "--pc-shift-x",
        `${(x.p * (reduced ? 0 : depth)).toFixed(2)}px`,
      );
      style.setProperty(
        "--pc-shift-y",
        `${(y.p * (reduced ? 0 : depth)).toFixed(2)}px`,
      );
      style.setProperty("--pc-reach", tilt.toFixed(4));
      style.setProperty("--pc-tilt", (tilt * light.p).toFixed(4));
      style.setProperty("--pc-active", light.p.toFixed(4));
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      const slow = now < slowUntil;
      const stiffness = slow ? 24 : 120;
      const damping = slow ? 9 : 16;
      const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        for (const axis of [x, y]) {
          axis.v += (stiffness * (axis.target - axis.p) - damping * axis.v) * h;
          axis.p += axis.v * h;
        }
      }
      const tau = light.target > light.p ? 0.18 : slow ? 0.9 : 0.45;
      light.p += (light.target - light.p) * (1 - Math.exp(-dt / tau));
      write();
      const moving =
        Math.abs(x.target - x.p) > 0.0005 ||
        Math.abs(y.target - y.p) > 0.0005 ||
        Math.abs(x.v) > 0.0005 ||
        Math.abs(y.v) > 0.0005 ||
        Math.abs(light.target - light.p) > 0.002;
      if (moving) {
        raf = requestAnimationFrame(frame);
      } else {
        x.p = x.target;
        y.p = y.target;
        light.p = light.target;
        write();
        raf = 0;
      }
    };

    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const aim = (nx: number, ny: number, on = true) => {
      x.target = clamp(nx, -1, 1);
      y.target = clamp(ny, -1, 1);
      light.target = on ? 1 : 0;
      slowUntil = 0;
      wake();
    };

    const aimAt = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      aim(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        ((event.clientY - rect.top) / rect.height) * 2 - 1,
      );
    };

    const release = () => aim(0, 0, false);

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "mouse") aimAt(event);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || event.pointerId === touchId) {
        aimAt(event);
      }
    };
    const onLeave = (event: PointerEvent) => {
      if (event.pointerType === "mouse") release();
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      touchId = event.pointerId;
      aimAt(event);
    };
    const onUp = (event: PointerEvent) => {
      if (event.pointerId !== touchId) return;
      touchId = null;
      release();
    };

    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onUp);

    const observer = new ResizeObserver(() => {
      size.width = root.offsetWidth;
      size.height = root.offsetHeight;
      write();
    });
    observer.observe(root);

    engineRef.current = { aim, release, write };

    if (settingsRef.current.intro && !reduced) {
      x.p = 0.62;
      y.p = -0.55;
      light.p = 1;
      slowUntil = performance.now() + 1400;
      write();
      wake();
    } else {
      write();
    }

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    settingsRef.current = {
      enableTilt,
      tiltStrength,
      parallax,
      mobileTiltSensitivity,
      intro,
    };
    engineRef.current?.write();
  }, [enableTilt, tiltStrength, parallax, mobileTiltSensitivity, intro]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enableMobileTilt) return;

    let listening = false;
    const onOrientation = (event: DeviceOrientationEvent) => {
      if (event.beta == null || event.gamma == null) return;
      const sensitivity = settingsRef.current.mobileTiltSensitivity;
      engineRef.current?.aim(
        (event.gamma * sensitivity) / 150,
        ((event.beta - 20) * sensitivity) / 150,
      );
    };
    const listen = () => {
      if (listening) return;
      listening = true;
      window.addEventListener("deviceorientation", onOrientation);
    };
    const onClick = () => {
      const Motion = window.DeviceOrientationEvent as
        | DeviceOrientationEventWithPermission
        | undefined;
      if (Motion && typeof Motion.requestPermission === "function") {
        Motion.requestPermission()
          .then((state) => {
            if (state === "granted") listen();
          })
          .catch(() => {});
      } else {
        listen();
      }
    };

    root.addEventListener("click", onClick);
    return () => {
      root.removeEventListener("click", onClick);
      window.removeEventListener("deviceorientation", onOrientation);
    };
  }, [enableMobileTilt]);

  const explicitTheme: ThemePalette | null =
    theme === "auto" ? null : theme === "light" ? "light" : "dark";

  const explicitFoil: ThemePalette | null = backdropColor
    ? isDark(backdropColor) === null
      ? explicitTheme
      : isDark(backdropColor)
        ? "dark"
        : "light"
    : explicitTheme;

  const backdrop = backdropColor
    ? `linear-gradient(180deg, color-mix(in srgb, ${backdropColor}, #ffffff 12%) 0%, color-mix(in srgb, ${backdropColor}, #000000 18%) 100%)`
    : "var(--pc-tile)";

  const cardStyle: ProfileCardStyle = {
    ...(explicitTheme ? THEMES[explicitTheme] : {}),
    ...(explicitFoil ? FOILS[explicitFoil] : {}),
    "--pc-radius": `${Math.max(0, radius)}px`,
    "--pc-backdrop": backdrop,
    "--pc-holo": clamp(holo, 0, 1),
    "--pc-glare": clamp(glare, 0, 1),
    "--pc-parallax": `${Math.max(0, parallax)}px`,
    "--pc-status": statusColor,
    "--pc-grain": GRAIN,
    "--pc-pattern": iconUrl
      ? `url("${iconUrl}")`
      : "linear-gradient(#000, #000)",
    "--pc-pattern-size": iconUrl ? "180% auto" : "100% 100%",
    "--pc-holo-gain": iconUrl ? 1.25 : 0.75,
    "--pc-holo-detail": iconUrl
      ? explicitFoil
        ? explicitFoil === "dark"
          ? 1
          : 0
        : "var(--pc-holo-detail-mode, 1)"
      : 0,
  };

  return (
    <div
      ref={rootRef}
      className={`profile-card ${className}`.trim()}
      style={cardStyle}
    >
      <div className="profile-card__body">
        <div className="profile-card__tile">
          <span className="profile-card__sheen" />
          <span className="profile-card__holo">
            <span className="profile-card__holo-glow" />
            <span className="profile-card__holo-shift" />
          </span>
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className="profile-card__photo"
              src={avatarUrl}
              alt={avatarAlt ?? name}
              decoding="async"
              draggable={false}
            />
          ) : (
            children
          )}
          {(name || title) && (
            <>
              <span className="profile-card__scrim" />
              <div className="profile-card__info">
                {name && <h3 className="profile-card__name">{name}</h3>}
                {title && <p className="profile-card__title">{title}</p>}
              </div>
            </>
          )}
          <span className="profile-card__tile-rim" />
        </div>

        {showUserInfo && (
          <div className="profile-card__footer">
            {miniAvatarUrl && (
              <span className="profile-card__avatar">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={miniAvatarUrl}
                  alt=""
                  loading="lazy"
                  draggable={false}
                />
              </span>
            )}
            <div className="profile-card__meta">
              {handle && <span className="profile-card__handle">@{handle}</span>}
              {status && <span className="profile-card__status">{status}</span>}
            </div>
            {contactText && (
              <button
                type="button"
                className="profile-card__contact"
                onClick={onContactClick}
                aria-label={name ? `${contactText} ${name}` : contactText}
              >
                <FiMail size={16} strokeWidth={1.8} aria-hidden="true" />
                {contactText}
              </button>
            )}
          </div>
        )}

        <span className="profile-card__glare" />
        <span className="profile-card__shade" />
        <span className="profile-card__rim" />
      </div>
    </div>
  );
};

export default memo(ProfileCard);
