// Original pixel art drawn on an integer grid, at 15 frames per second.
/**
 * @param {HTMLCanvasElement} lcd
 * @param {number} mode
 * @param {number} index
 * @param {number} count
 * @param {boolean} [reader]
 */
export function mountCity(lcd, mode, index, count, reader = false) {
  const less = matchMedia("(prefers-reduced-motion: reduce)");
  const ctx = lcd.getContext("2d"),
    W = lcd.width,
    H = lcd.height;
  if (!ctx) return;
  const backdrop = document.createElement("canvas");
  // Keep the landmarks and mascot together at the right of the wider reader.
  const offset = W - 208;
  backdrop.width = W;
  backdrop.height = H;
  let pen = ctx,
    elapsed = 0,
    previous = 0,
    loopId = 0,
    paused = false,
    visible = false;
  const dark = "#081b5d",
    light = "#fcfffe",
    aqua = "#8ceaff";
  function rect(x, y, w, h, color) {
    pen.fillStyle = color;
    pen.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function stripe(x, y, w, h, color, step) {
    for (let j = 0; j < h; j += step) rect(x, y + j, w, 1, color);
  }
  function skyline() {
    pen = backdrop.getContext("2d");
    const idx = index,
      palettes = [
        ["#7745d5", "#ec93de", "#ffdf91", "#cf82ba", "#7951bd", "#362680"],
        ["#0086ce", "#56e2fa", "#fffa9d", "#68cdd6", "#1381ba", "#164583"],
        ["#ff694a", "#ff9d57", "#ffe398", "#ef8980", "#a7599f", "#503599"],
        ["#0043e6", "#309bff", "#aceaff", "#88caff", "#427ee5", "#1642ae"],
        ["#2511a1", "#655aff", "#fa98d3", "#8874e9", "#4346bf", "#171967"],
      ];
    const p = palettes[mode === 0 ? idx % 4 : mode === 2 ? 4 : (idx + 1) % 5];
    const sky = pen.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, p[0]);
    sky.addColorStop(0.56, p[1]);
    sky.addColorStop(0.88, p[2]);
    rect(0, 0, W, H, sky);
    for (let j = -12; j <= 12; j++) {
      let w = Math.round(Math.sqrt(12 * 12 - j * j));
      rect(offset + 139 - w, 36 + j, w * 2, 1, mode === 2 ? "#fffbe1" : "#ffdf54");
    }
    if (mode === 2)
      for (let j = 0; j < 36; j++)
        rect((j * 41) % W, (j * 23) % 60, 1, 1, light);
    for (let k = 0; k < 3; k++) {
      for (let x = -4; x < W; ) {
        const w = 6 + (Math.abs(x * 37 + 7 * k + 19) % 9),
          h = 16 + Math.abs(Math.sin(x * 7.554 + k * 4.38) * 25) - k * 6,
          y = H - Math.round(h);
        rect(x, y, w, H - y, p[3 + k]);
        rect(x + 2, y - 2, w - 4, 2, p[3 + k]);
        if (x % 2) rect(x + 3, y - 7, 1, 8, p[3 + k]);
        for (let i = 2; i < w - 1; i += 3)
          for (let j = y + 3; j < H; j += 5)
            if ((i * j + x) % 5)
              rect(x + i, j, 1, 2, k && j % 2 ? "#ffdf94" : p[2]);
        x += w + 1;
      }
    }
    // Petronas Towers and skybridge
    pen.save();
    pen.translate(offset, 0);
    const edge = "#214ea2",
      shade = "#5180d0",
      steel = "#b3def7";
    for (let x of [155, 181]) {
      rect(x - 1, 15, 2, 22, edge);
      rect(x, 13, 1, 16, light);
      rect(x, 13, 1, 2, "#ff6339");
      for (let [y, w, h] of [
        [23, 2, 7],
        [29, 3, 6],
        [34, 4, 7],
        [40, 6, 9],
        [48, 7, 13],
        [60, 8, 14],
        [73, 10, 41],
      ]) {
        rect(x - w, y, 2 * w + 1, h, edge);
        rect(x - w + 1, y, 2 * w - 1, h, steel);
        rect(x + 1, y, w - 1, h, shade);
        stripe(x - w, y + 2, 2 * w + 1, h - 1, edge, 3);
        rect(x - w + 2, y, 1, h, light);
        rect(x + 2, y, 1, h, "#99d8ff");
        rect(x - w - 1, y + h - 1, 2 * w + 3, 1, edge);
      }
    }
    rect(162, 70, 12, 4, edge);
    rect(162, 70, 12, 1, light);
    for (let j = 0; j < 6; j++) {
      rect(162 + j, 77 - j, 2, 2, steel);
      rect(173 - j, 77 - j, 2, 2, steel);
    }
    // KL Tower
    rect(36, 23, 1, 40, light);
    stripe(36, 24, 1, 26, "#fd4e4e", 3);
    rect(33, 53, 7, 57, edge);
    rect(34, 51, 3, 60, steel);
    [
      [42, 3, 6],
      [47, 7, 4],
      [51, 10, 3],
      [54, 8, 3],
      [57, 6, 2],
      [59, 4, 2],
    ].forEach(([y, r, h]) => {
      rect(36 - r, y, r * 2 + 1, h, edge);
      rect(36 - r, y, r * 2 + 1, 1, light);
      rect(36 - r + 2, y, 2, h, light);
    });
    pen.restore();
    for (let x = 0; x < W; x += 4) {
      const y = 104 + Math.round(Math.sin(x * 1.9) * 3);
      rect(x, y, 5, 18, p[5]);
      rect(x, y, 5, 2, p[4]);
    }
    rect(0, 112, W, 8, dark);
    rect(0, 111, W, 2, "#ffbb39");
    for (let x = 4; x < W; x += 12) rect(x, 115, 6, 1, p[4]);
    pen = ctx;
  }
  function cloud(x, y, s) {
    const parts = [
      [0, 6, 32, 2],
      [4, 4, 22, 2],
      [8, 2, 10, 2],
      [10, 0, 6, 2],
      [18, 3, 6, 1],
      [26, 5, 3, 1],
    ];
    for (const [a, b, w, h] of parts)
      rect(x + a * s, y + b * s, w * s, h * s, "#ffffffd9");
    rect(x + 3 * s, y + 8 * s, 26 * s, s, "#f6faffab");
  }
  function pixelHeart(x, y) {
    ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"].forEach(
      (row, j) =>
        [...row].forEach((v, i) => {
          if (v === "1") rect(x + i, y + j, 1, 1, "#ff4646");
        }),
    );
    rect(x + 1, y + 1, 1, 1, "#ffe8bf");
  }
  function mascot(x, y, t) {
    const color = mode === 1 ? "#38ffc3" : aqua;
    rect(x - 17, y - 18, 34, 5, dark);
    rect(x - 20, y - 15, 40, 4, dark);
    rect(x - 13, y - 22, 26, 4, dark);
    rect(x - 9, y - 24, 18, 3, dark);
    rect(x - 11, y - 21, 22, 2, "#397aff");
    rect(x - 22, y - 10, 44, 27, dark);
    rect(x - 19, y - 13, 38, 33, dark);
    rect(x - 18, y - 10, 36, 27, "#bfd9f4");
    rect(x - 17, y - 11, 32, 26, "#fff8e3");
    rect(x - 16, y - 9, 32, 20, "#6788ba");
    rect(x - 15, y - 8, 30, 18, dark);
    for (let s of [-1, 1]) {
      rect(x + s * 21 - 4, y - 5, 9, 17, dark);
      rect(x + s * 21 - 2, y - 3, 5, 12, "#185bff");
      rect(x + s * 21 - 1, y - 2, 2, 8, "#689dff");
      rect(x + s * 7 - 1, y - 4, 3, t % 4 > 3.72 ? 1 : 6, color);
      rect(x + s * 11 - 2, y + 3, 4, 1, "#ff9ba5");
      rect(x + s * 3, y + 4, 1, 2, color);
    }
    rect(x - 2, y + 6, 5, 1, color);
    rect(x - 14, y + 12, 3, 3, "#1544ff");
    rect(x + 3, y + 13, 11, 1, dark);
    rect(x + 10, y + 15, 3, 1, "#ff6022");
  }
  function terminal(x, y, t) {
    rect(x - 26, y - 18, 52, 36, dark);
    rect(x - 24, y - 20, 48, 40, dark);
    rect(x - 23, y - 17, 46, 34, "#bae6ff");
    rect(x - 22, y - 10, 44, 26, dark);
    for (let j = 0; j < 3; j++)
      rect(x - 20 + j * 5, y - 15, 3, 3, ["#ff4721", "#ffc117", "#008cad"][j]);
    for (let j = 0; j < 7; j++) {
      const edge = 13 - Math.abs(3 - j) * 2;
      rect(x - edge - 2, y - 4 + j * 2, 4, 3, light);
      rect(x + edge - 2, y - 4 + j * 2, 4, 3, light);
      rect(x + 2 - j, y - 4 + j * 2, 3, 3, "#66ffdc");
    }
    if (t % 1 < 0.6) rect(x + 13, y + 11, 6, 2, "#ffe24c");
  }
  function cup(x, y) {
    for (let s of [-1, 1]) {
      rect(x + s * 19 - 4, y - 16, 10, 4, dark);
      rect(x + s * 23 - 2, y - 14, 5, 14, dark);
      rect(x + s * 19 - 5, y, 10, 4, dark);
      rect(x + s * 22, y - 13, 2, 13, "#ffdc30");
    }
    for (let [a, w, h] of [
      [-19, 19, 5],
      [-14, 16, 13],
      [-1, 14, 4],
      [3, 11, 4],
      [7, 7, 3],
      [10, 4, 8],
      [18, 12, 5],
    ]) {
      rect(x - w, y + a, w * 2, h + 1, dark);
      rect(x - w + 2, y + a + 1, w * 2 - 4, h - 1, "#ff9f13");
      rect(x - w + 3, y + a + 1, Math.max(2, w + 1), h - 1, "#ffe335");
      rect(x - w + 3, y + a + 1, 2, h - 1, "#fffacd");
    }
    rect(x - 13, y + 22, 26, 4, dark);
    rect(x - 2, y - 12, 4, 12, "#ff8a0a");
    rect(x - 6, y - 8, 12, 4, "#ff8a0a");
  }
  function drawScene(t) {
    ctx.drawImage(backdrop, 0, 0);
    cloud(((t * 3 + 53) % (300 + offset)) - 64, 28, 2);
    cloud(((t * 4 + 125) % (306 + offset)) - 32, 18, 1);
    cloud(((t * 2 + 226 + offset) % (304 + offset)) - 48, 50, 1);
    if (!reader) {
      for (let i = 0; i < 3; i++) pixelHeart(10 + i * 10, 9);
      rect(181, 9, 15, 7, light);
      rect(196, 11, 2, 3, light);
      rect(182, 10, 13, 5, dark);
      for (let i = 0; i < 3; i++) rect(183 + i * 4, 11, 3, 3, "#a2ffaf");
    }
    const y = 58 + Math.round(Math.sin(t * 2.6) * 3);
    if (mode === 2) cup(101, y);
    else if (mode === 1) terminal(101, y, t);
    else mascot(offset + 101, y, t);
    for (let i = 0; i < 5; i++) {
      const x = offset + [64, 124, 134, 74, 55][i],
        k = [58, 32, 72, 79, 37][i],
        r = 1 + Math.round(1 + Math.sin(t * 4 + i * 2));
      rect(x - r, k, 2 * r + 1, 1, "#fff9a0");
      rect(x, k - r, 1, 2 * r + 1, light);
    }

    if (reader) return;
    const markers = Math.min(18, count);
    for (let i = 0; i < markers; i++)
      rect(
        104 - (markers * 9 - 3) / 2 + i * 9,
        102,
        6,
        3,
        index % markers === i ? "#ffee47" : light,
      );
  }
  function refreshScene() {
    skyline();
    drawScene(elapsed);
    lcd.setAttribute(
      "aria-label",
      "Pixel art of Kuala Lumpur with " +
        ["a smiling computer", "a code editor", "a trophy"][mode],
    );
    if (!reader && !less.matches)
      lcd.animate(
        [
          { opacity: 0.3, filter: "brightness(2)" },
          { opacity: 1, filter: "brightness(1)" },
        ],
        { duration: 280, easing: "ease-out" },
      );
  }
  function animateLCD(now) {
    loopId = 0;
    if (paused || less.matches || !visible) return;
    if (now - previous > 65) {
      elapsed += Math.min(0.12, (now - previous) / 1000);
      previous = now;
      drawScene(elapsed);
    }
    loopId = requestAnimationFrame(animateLCD);
  }
  function syncPlayback() {
    if (paused || !visible || less.matches) {
      cancelAnimationFrame(loopId);
      loopId = 0;
    } else if (!loopId) {
      previous = performance.now();
      loopId = requestAnimationFrame(animateLCD);
    }
  }

  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  });
  visibility.observe(lcd);
  less.addEventListener("change", syncPlayback);
  refreshScene();
  return {
    setPaused(value) {
      paused = value;
      syncPlayback();
    },
    dispose() {
      visibility.disconnect();
      less.removeEventListener("change", syncPlayback);
      cancelAnimationFrame(loopId);
    },
  };
}
