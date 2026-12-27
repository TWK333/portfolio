// Keep corruption confined to the LCD. The city renderer is stopped before
// we capture its last frame, so the left-hand navigation can change freely.
export function revealPhoto(
  lcd: HTMLCanvasElement,
  photo: HTMLImageElement,
  done: () => void,
) {
  const ctx = lcd.getContext("2d");
  if (!ctx) {
    const id = requestAnimationFrame(done);
    return () => cancelAnimationFrame(id);
  }
  const { width: w, height: h } = lcd;
  const frozen = document.createElement("canvas");
  frozen.width = w;
  frozen.height = h;
  frozen.getContext("2d")!.drawImage(lcd, 0, 0);
  const mosaic = document.createElement("canvas");
  const pixels = mosaic.getContext("2d")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const start = performance.now();
  let frame = 0;
  let last = -1;

  function draw(ms: number) {
    if (!ctx) return;
    const t = Math.max(0, ms - start);
    const tick = Math.floor(t / 50);
    if (t >= (reduced.matches ? 260 : 2650)) {
      done();
      return;
    }
    frame = requestAnimationFrame(draw);
    if (tick === last) return;
    last = tick;
    ctx.drawImage(frozen, 0, 0);
    if (reduced.matches) {
      ctx.globalAlpha = t / 260;
      ctx.drawImage(photo, 0, 0, w, h);
      ctx.globalAlpha = 1;
      return;
    }

    // A stalled frame, torn scanlines, then a coarse image progressively
    // resolving into the actual photograph.
    const progress = Math.max(0, Math.min(1, (t - 980) / 1570));
    const noise = Math.min(1, t / 760) * (1 - progress);
    if (progress > 0) {
      mosaic.width = Math.round(14 + (w - 14) * progress ** 2);
      mosaic.height = Math.round((mosaic.width * h) / w);
      pixels.drawImage(photo, 0, 0, mosaic.width, mosaic.height);
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = Math.min(1, progress * 1.9);
      ctx.drawImage(mosaic, 0, 0, w, h);
      ctx.globalAlpha = 1;
    }
    for (let i = 0; i < Math.ceil(noise * 14); i++) {
      const y = Math.floor(Math.random() * h);
      const height = Math.min(h - y, 1 + Math.floor(Math.random() * 12));
      const dx = Math.round((Math.random() - 0.5) * noise * 69);
      ctx.drawImage(lcd, 0, y, w, height, dx, y, w, height);
      ctx.fillStyle = i % 2 ? "#00ffff52" : "#ff287359";
      ctx.fillRect(0, y, w, Math.min(2, height));
    }
    if (t > 480 && t < 1630) {
      ctx.globalAlpha = Math.min(1, (t - 480) / 300, (1630 - t) / 370);
      ctx.fillStyle = "#061038a6";
      ctx.fillRect(0, 0, w, h);
      const x = Math.round(w / 2 - 20 + noise * Math.sin(tick * 3) * 3);
      const y = h / 2 - 28;
      // An unidentified pixel sprite interrupts the feed.
      const glyph = [
        "01110",
        "11011",
        "00011",
        "00110",
        "00100",
        "00000",
        "00100",
      ];
      for (const [offset, color] of [
        [-3, "#ff3768"],
        [3, "#20f3ff"],
        [0, "#ffe444"],
      ] as const) {
        ctx.fillStyle = color;
        glyph.forEach((row, j) => {
          for (let i = 0; i < row.length; i++)
            if (row[i] === "1")
              ctx.fillRect(
                x + i * 8 + offset + (tick % 5 === j ? 4 : 0),
                y + 8 * j,
                8,
                8,
              );
        });
      }
      ctx.globalAlpha = 1;
    }
  }

  frame = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(frame);
}
