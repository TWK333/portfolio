import type { MonographTheme } from "@/lib/monograph/world-state";

export type LanyardCardIdentity = {
  name: string;
  avatarUrl: string;
};

const palettes = {
  forest: { paper: "#deff53", ink: "#07170f", strap: "#15291e" },
  electric: { paper: "#67afff", ink: "#041337", strap: "#102650" },
};

function texture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx);
  return canvas;
}

// A two-ink portrait for profiles without a photo. Coordinates use a 400px artboard.
function drawPortrait(ctx: CanvasRenderingContext2D, ink: string) {
  const white = "#fffef2";
  ctx.scale(2.56, 2.56);
  ctx.translate(0, 32);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = ink;
  function path(d: string, fill?: string, width = 6) {
    const shape = new Path2D(d);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(shape);
    }
    ctx.lineWidth = width;
    ctx.stroke(shape);
  }

  // Sweater and ribbed collar
  path("M66 334 Q76 288 142 267 L185 255 L249 263 Q320 280 334 334 Q203 370 66 334Z", ink);
  path("M155 221 L154 268 Q190 315 237 274 L237 223Z", white);
  path("M155 236 Q182 265 235 257 L235 269 Q182 277 155 248Z", ink);
  ctx.strokeStyle = white;
  path("M139 275 C159 309 225 317 254 277 M122 321 L117 338 M277 321 L283 338", undefined, 4);
  ctx.strokeStyle = ink;

  ctx.translate(200, 180);
  ctx.rotate(-0.11);
  ctx.translate(-200, -180);
  path("M116 173 C99 95 154 68 225 78 Q296 82 287 178 C310 251 246 271 194 256 Q144 245 133 214 C87 215 88 156 116 173Z", white);
  path("M124 168 C82 151 86 115 108 106 Q73 70 142 66 C132 30 184 40 205 54 Q232 14 255 56 C303 36 300 80 280 89 Q310 84 298 111 C280 132 251 114 242 94 Q228 130 180 128 L192 108 Q172 128 143 136 L140 183 L131 182Z", ink);
  path("M110 184 Q120 181 123 195 M244 171 L254 194 L240 197 M212 215 Q229 231 251 214", undefined, 5);
  path("M139 157 L171 165 M224 164 Q236 156 254 162 M301 162 L309 156", undefined, 8);
  path("M164 150 Q191 145 226 151 Q230 199 196 198 Q167 197 164 150Z M252 151 Q278 146 302 152 Q306 196 280 196 Q253 196 252 151Z", undefined, 8);
  for (const x of [205, 282]) {
    ctx.beginPath();
    ctx.ellipse(x, 170, 5, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = ink;
    ctx.fill();
  }
}

function drawName(ctx: CanvasRenderingContext2D, name: string) {
  ctx.textAlign = "center";
  ctx.font = 'bold 219px "DIN Condensed", Impact, "Arial Narrow", Arial, sans-serif';
  ctx.letterSpacing = "-4px";
  ctx.fillText(name.toUpperCase(), 512, 1278, 890);
}

export function createCardFrontCanvas(
  theme: MonographTheme,
  name: string,
  avatar: HTMLImageElement | null,
) {
  const { paper, ink } = palettes[theme];
  return texture(1024, 1440, (ctx) => {
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 1024, 1440);
    ctx.save();
    if (avatar) {
      // Anchor the hair below the slot and let the jacket run under the type.
      const scale = Math.max(1024 / avatar.naturalWidth, 1304 / avatar.naturalHeight);
      const width = avatar.naturalWidth * scale;
      const height = avatar.naturalHeight * scale;
      ctx.drawImage(avatar, (1024 - width) / 2, 136, width, height);

      const shade = ctx.createLinearGradient(0, 865, 0, 1440);
      shade.addColorStop(0, "rgba(8, 11, 18, 0)");
      shade.addColorStop(0.55, "rgba(8, 11, 18, 0.62)");
      shade.addColorStop(1, "rgba(8, 11, 18, 0.82)");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 865, 1024, 575);
    } else {
      drawPortrait(ctx, ink);
    }
    ctx.restore();
    ctx.fillStyle = avatar ? "#fffdf6" : ink;
    drawName(ctx, name);
  });
}

export function createCardBackCanvas(theme: MonographTheme, name: string) {
  const { paper, ink } = palettes[theme];
  return texture(1024, 1440, (ctx) => {
    ctx.fillStyle = ink;
    ctx.fillRect(0, 0, 1024, 1440);
    ctx.translate(512, 760);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = paper;
    ctx.scale(1.32, 1.32);
    ctx.translate(-512, -1198);
    drawName(ctx, name);
  });
}

export function createStrapCanvas(theme: MonographTheme) {
  const { paper, strap } = palettes[theme];
  // Each half wraps once around one cord. Stagger the tracer yarns in the braid.
  return texture(512, 256, (ctx) => {
    for (const y of [0, 128]) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y, 512, 128);
      ctx.clip();
      ctx.fillStyle = strap;
      ctx.fillRect(0, y, 512, 128);
      for (let row = 0; row < 8; row++) {
        for (let col = -1; col < 33; col++) {
          const right = (row + col) % 2 === 0;
          const tracer = (col + row) % 8 === 0;
          ctx.save();
          ctx.translate(col * 16 + 8, y + row * 16 + 8);
          ctx.rotate(right ? Math.PI / 4 : -Math.PI / 4);
          ctx.fillStyle = y === 0
            ? tracer ? strap : paper
            : tracer ? "#e3e6e2" : "#303338";
          ctx.fillRect(-13, -8, 26, 16);
          ctx.fillStyle = "rgba(0,0,0,0.24)";
          ctx.fillRect(-13, 5, 26, 3);
          ctx.restore();
        }
      }
      ctx.restore();
    }
  });
}
