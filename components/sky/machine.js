import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/** @param {HTMLCanvasElement} canvas @param {HTMLButtonElement} grip @param {WebGL2RenderingContext} gl */
export function startMachine(canvas, grip, gl) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const stage = canvas.parentElement;
  const events = new AbortController();
  const on = (node, name, handler) =>
    node.addEventListener(name, handler, { signal: events.signal });
  const r = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(27, 1, 0.1, 60);
  camera.position.z = 11.8;
  const V = T.Vector3,
    pi = Math.PI;
  const room = new RoomEnvironment(),
    pm = new T.PMREMGenerator(r);
  const environment = pm.fromScene(room, 0.02);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.45;
  pm.dispose();
  room.dispose();
  function put(parent, obj, x = 0, y = 0, z = 0) {
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  const group = (parent, ...p) => put(parent, new T.Group(), ...p);
  const body = group(scene, 0, -0.17, 0);
  const mesh = (p, geo, m, ...pos) => put(p, new T.Mesh(geo, m), ...pos);
  const box = (p, m, w, h, d, rad, ...pos) =>
    mesh(
      p,
      new RoundedBoxGeometry(w, h, d, rad > 0.06 ? 5 : 2, rad),
      m,
      ...pos,
    );
  const disc = (p, m, rad, h, ...pos) =>
    mesh(p, new T.CylinderGeometry(rad, rad, h, 64), m, ...pos);
  const ball = (p, m, a, b, c, ...pos) => {
    const o = mesh(p, new T.SphereGeometry(1, 48, 24), m, ...pos);
    o.scale.set(a, b, c);
    return o;
  };
  const mat = (color, roughness = 0.4, metalness = 0, other = {}) =>
    new T.MeshStandardMaterial({ color, roughness, metalness, ...other });
  const ivory = mat(0xf4f1e7, 0.34),
    side = mat(0xd1d4dd),
    lip = mat(0xafafa6),
    recess = mat(0x514d45),
    dark = mat(0x101422),
    blue = mat(0x062bf6, 0.22, 0.22),
    sky = mat(0x1849ff, 0.19, 0.16),
    navy = mat(0x091376, 0.29, 0.19),
    rubber = mat(0x122779, 0.65),
    orange = mat(0xff5005, 0.33, 0.08),
    silver = mat(0xe0ebff, 0.19, 0.96),
    gold = mat(0xffad12, 0.23, 0.46);
  put(scene, new T.HemisphereLight(0xfffaff, 0x83adff, 0.79));
  put(scene, new T.DirectionalLight(0xfff5dc, 1.82), -5, 7, 4);
  put(scene, new T.DirectionalLight(0xc2e4ff, 1.9), 4, 4, -5);
  function tube(p, m, path, rad, n = 56) {
    return mesh(
      p,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(path.map((pt) => new V(...pt))),
        n,
        rad,
        12,
        false,
      ),
      m,
    );
  }
  function drawTexture(w, h, draw) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d", { willReadFrequently: true }), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  function print(p, w, h, x, y, z, paint, width = 512) {
    const map = drawTexture(width, Math.round((width * h) / w), paint);
    return mesh(
      p,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
      x,
      y,
      z,
    );
  }
  // A continuous set of rounded profiles, from the tapered shell to the convex phosphor glass.
  function contours(p, levels, y, materials) {
    const pts = [],
      uv = [],
      idx = [],
      g = new T.BufferGeometry(),
      steps = 96;
    const signPow = (a, k) => Math.sign(a) * Math.abs(a) ** k;
    levels.forEach(([w, h, z, k], i) => {
      for (let j = 0; j < steps; j++) {
        const a = (j / steps) * 2 * pi,
          x = signPow(Math.cos(a), k),
          b = signPow(Math.sin(a), k);
        pts.push(w * x, h * b, z);
        uv.push(
          0.5 + (0.5 * w * x) / levels[0][0],
          0.5 + (0.5 * h * b) / levels[0][1],
        );
        if (i) {
          let l = (i - 1) * steps + j,
            u = (i - 1) * steps + ((j + 1) % steps);
          idx.push(l, u, l + steps, l + steps, u, u + steps);
        }
      }
      if (i)
        g.addGroup(
          (i - 1) * steps * 6,
          steps * 6,
          Math.min(i - 1, materials.length - 1),
        );
    });
    g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return mesh(p, g, materials, 0, y, 0);
  }
  box(body, side, 2.73, 2.6, 1.99, 0.23, 0, 0, -0.24);
  box(body, recess, 2.725, 2.6, 0.28, 0.135, 0, 0, 0.56);
  box(body, ivory, 2.84, 2.72, 0.57, 0.19, 0, 0, 0.9);
  box(body, lip, 2.44, 0.19, 1.93, 0.074, 0, -1.34, 0.03);
  box(body, side, 2.51, 0.2, 2.02, 0.076, 0, -1.445, 0.02);
  for (const x of [-1, 1])
    for (const z of [-0.75, 0.75])
      box(body, dark, 0.32, 0.06, 0.26, 0.025, x, -1.55, z);
  contours(
    body,
    [
      [1.302, 1.032, 1.178, 0.205],
      [1.28, 1.015, 1.21, 0.21],
      [1.247, 0.986, 1.227, 0.22],
      [1.193, 0.934, 1.214, 0.25],
      [1.156, 0.899, 1.201, 0.27],
      [1.11, 0.853, 1.217, 0.27],
    ],
    0.173,
    [ivory, ivory, lip, recess, dark],
  );
  let faceMode = "",
    eyeX = 0,
    eyeY = 0;
  function paint(ctx, w, h) {
    let grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#03081a");
    grad.addColorStop(0.62, "#091636");
    grad.addColorStop(1, "#122c51");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    const pixel = (x, y, a, b) => ctx.fillRect(x, y, a, b);
    ctx.save();
    ctx.translate(w / 2 + eyeX * 45, h / 2 - eyeY * 30);
    ctx.fillStyle = "#c1fcff";
    ctx.shadowColor = "#15cdff";
    ctx.shadowBlur = 28;
    for (let s of [-1, 1]) {
      ctx.save();
      ctx.translate(130 * s, -38);
      if (faceMode === "love") {
        const heart = [
          "01100110",
          "11111111",
          "11111111",
          "01111110",
          "00111100",
          "00011000",
        ];
        ctx.fillStyle = "#ff8497";
        ctx.shadowColor = "#ff3344";
        heart.forEach((row, j) =>
          [...row].forEach((v, i) => {
            if (v === "1") pixel((i - 4) * 16, (j - 3) * 16, 17, 17);
          }),
        );
      } else if (faceMode === "blink" || (faceMode === "wink" && s === 1)) {
        pixel(-43, 0, 86, 21);
      } else {
        pixel(-27, -53, 54, 106);
        pixel(-16, -64, 32, 128);
      }
      ctx.restore();
    }
    pixel(-68, 66, 21, 25);
    pixel(47, 66, 21, 25);
    pixel(-49, 89, 25, 19);
    pixel(24, 89, 25, 19);
    pixel(-25, 107, 50, 18);
    ctx.fillStyle = "#ff9c84";
    ctx.shadowColor = "#ff6040";
    ctx.shadowBlur = 18;
    for (const s of [-1, 1]) pixel(181 * s - 25, 45, 50, 15);
    ctx.restore();
    ctx.fillStyle = "#02092836";
    for (let i = 0; i < h; i += 5) ctx.fillRect(0, i, w, 2);
    const sheen = ctx.createLinearGradient(0, 0, w * 0.25, h * 0.55);
    sheen.addColorStop(0, "#a5d4ff88");
    sheen.addColorStop(0.45, "#789df132");
    sheen.addColorStop(1, "#91b8ff00");
    ctx.fillStyle = sheen;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.quadraticCurveTo(w * 0.33, h * 0.1, 0, h * 0.86);
    ctx.fill();
  }
  const face = drawTexture(864, 660, paint);
  const glass = mat(0x030509, 0.23, 0.14, {
    emissive: 0xffffff,
    emissiveMap: face,
    envMapIntensity: 0.35,
  });
  const dome = [];
  for (let i = 0; i <= 18; i++) {
    const f = i / 18;
    dome.push([
      1.119 * (1 - f),
      0.862 * (1 - f),
      1.205 + 0.168 * Math.sqrt(1 - (1 - f) ** 2),
      0.29 + 0.25 * f,
    ]);
  }
  contours(body, dome, 0.173, [glass]);
  // Drive, indicator lights, enamel badge, joints and heat vents.
  box(body, lip, 1.07, 0.128, 0.055, 0.027, 0.666, -1.035, 1.18);
  box(body, dark, 1.012, 0.077, 0.04, 0.02, 0.666, -1.032, 1.198);
  box(body, orange, 0.185, 0.07, 0.063, 0.019, 1.035, -1.144, 1.204);
  box(body, lip, 0.29, 0.285, 0.045, 0.022, -1.04, -1.023, 1.18);
  box(body, blue, 0.25, 0.246, 0.045, 0.021, -1.04, -1.021, 1.201);
  const stamp = (c, w, h) => {
    c.translate(w / 2, h / 2);
    c.fillStyle = "white";
    for (let i = 0; i < 8; i++) {
      c.rotate(pi / 4);
      c.fillRect(-w * 0.072, 0, w * 0.144, w * 0.47);
    }
  };
  print(body, 0.21, 0.21, -1.04, -1.021, 1.226, stamp, 128);
  print(body, 0.58, 0.19, -0.532, -1.022, 1.187, (c) => {
    c.fillStyle = "#2a3650";
    c.font = "italic 900 122px Arial";
    c.fillText("TWK", 4, 130);
    c.font = "bold 60px Arial";
    c.fillText("01", 322, 128);
  });
  for (let j = 0; j < 9; j++)
    box(body, recess, 0.045, 0.38, 0.016, 0.007, (j - 4) * 0.125, 0, -1.241);
  for (let s of [-1, 1]) {
    for (let j = 0; j < 9; j++)
      box(
        body,
        recess,
        0.013,
        0.278,
        0.047,
        0.006,
        s * 1.365,
        -0.895,
        -0.895 + j * 0.135,
      );
    for (let j = 0; j < 10; j++)
      box(
        body,
        recess,
        0.044,
        0.012,
        0.46,
        0.005,
        s * (0.28 + j * 0.089),
        1.3,
        -0.57,
      );
  }
  // Headband, extruded along an elliptic arch.
  function arc(rx, ry, rad, z, material, depth) {
    let path = [];
    for (let i = 0; i <= 60; i++)
      path.push([
        -rx * Math.cos((i * pi) / 60),
        0.18 + ry * Math.sin((i * pi) / 60),
        0,
      ]);
    const o = tube(body, material, path, rad, 80);
    o.scale.z = depth;
    o.position.z = z;
  }
  arc(1.69, 1.9, 0.118, -0.04, blue, 2.3);
  arc(1.56, 1.766, 0.114, -0.04, rubber, 2.03);
  arc(1.69, 1.9, 0.032, 0.202, sky, 1);
  for (let s of [-1, 1]) {
    const ear = group(body, 1.39 * s, 0.04, -0.035);
    ear.rotation.z = (-s * pi) / 2;
    const ring = (m, rad, width, y, thick = 1) => {
      let t = mesh(ear, new T.TorusGeometry(rad, width, 24, 72), m, 0, y, 0);
      t.rotation.x = pi / 2;
      t.scale.z = thick;
      return t;
    };
    ring(rubber, 0.565, 0.17, 0.043, 1.1);
    ring(navy, 0.593, 0.115, 0.194);
    disc(ear, navy, 0.7, 0.18, 0, 0.239, 0);
    ring(blue, 0.622, 0.114, 0.323);
    disc(ear, blue, 0.704, 0.138, 0, 0.384, 0);
    ring(sky, 0.627, 0.081, 0.452);
    disc(ear, silver, 0.605, 0.06, 0, 0.498, 0);
    ball(ear, sky, 0.589, 0.19, 0.589, 0, 0.52, 0);
    disc(ear, blue, 0.425, 0.08, 0, 0.628, 0);
    let icon = print(ear, 0.56, 0.56, 0, 0.715, 0, stamp);
    icon.rotation.x = -pi / 2;
    box(body, silver, 0.17, 0.56, 0.39, 0.057, s * 1.6, 0.874, -0.04);
    box(body, blue, 0.265, 0.312, 0.52, 0.079, s * 1.602, 1.071, -0.04);
    for (let n of [-1, 1]) {
      const screw = disc(
        body,
        silver,
        0.069,
        0.025,
        s * 1.602,
        1.071,
        n * 0.267 - 0.04,
      );
      screw.rotation.x = pi / 2;
    }
  }
  // Curved audio lead and gold-tipped mini jack.
  const lead = group(body);
  tube(
    lead,
    orange,
    [
      [1.75, -0.47, 0.01],
      [1.79, -0.97, 0.02],
      [2.12, -1.48, 0.1],
      [2.73, -1.52, 0.26],
      [3.05, -1.15, 0.48],
      [2.85, -0.87, 0.63],
      [2.54, -1.16, 0.71],
      [2.82, -1.74, 0.74],
      [3.4, -1.78, 0.77],
      [3.72, -1.42, 0.79],
    ],
    0.054,
    112,
  );
  const plug = group(lead, 3.72, -1.42, 0.79);
  plug.rotation.z = -0.37;
  disc(plug, navy, 0.078, 0.21, 0, 0.05, 0);
  disc(plug, blue, 0.107, 0.32, 0, 0.25, 0);
  disc(plug, silver, 0.115, 0.041, 0, 0.42, 0);
  disc(plug, gold, 0.05, 0.36, 0, 0.61, 0);
  for (const y of [0.67, 0.74]) disc(plug, dark, 0.051, 0.024, 0, y, 0);
  ball(plug, gold, 0.052, 0.055, 0.052, 0, 0.798, 0);
  let stageWidth = 0,
    stageHeight = 0;
  function resize() {
    const w = stage.clientWidth,
      h = stage.clientHeight,
      ratio = Math.min(devicePixelRatio, 1.5, 1750 / w);
    if (!w || !h) return;
    if (stageWidth === w && stageHeight === h && r.getPixelRatio() === ratio)
      return;
    stageWidth = w;
    stageHeight = h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    r.setDrawingBufferSize(w, h, ratio);
    request();
  }
  let pitch = 0,
    yaw = 0,
    anim = 0,
    down = null,
    spin = 0,
    tilt = 0,
    px = 0,
    py = 0,
    ex = 0,
    ey = 0,
    expression = 0,
    active = false,
    ready = false,
    raf = 0,
    last = 0;
  function frame(now) {
    raf = 0;
    if (!active) return;
    if (!motion.matches && !down && now - last < 15) {
      request();
      return;
    }
    let dt = Math.min(0.055, (now - last) / 1000);
    last = now;
    const quiet = motion.matches,
      k = quiet ? 1 : 1 - Math.exp(-dt * 7);
    if (!quiet) anim += dt;
    if (!down) {
      spin *= quiet ? 0 : 1 - k * 0.68;
      tilt *= quiet ? 0 : 1 - k * 0.75;
    }
    pitch += (tilt + py * 0.13 - pitch) * k;
    yaw += (spin + px * 0.29 - yaw) * k;
    ex += (px - ex) * k;
    ey += (py - ey) * k;
    let mode =
      expression > 0
        ? "love"
        : anim % 9.6 > 9.18
          ? "wink"
          : anim % 4.3 > 4.14
            ? "blink"
            : "";
    if (
      mode !== faceMode ||
      Math.abs(ex - eyeX) > 0.045 ||
      Math.abs(ey - eyeY) > 0.045
    ) {
      faceMode = mode;
      eyeX = ex;
      eyeY = ey;
      paint(face.image.getContext("2d"), 864, 660);
      face.needsUpdate = true;
    }
    body.rotation.set(
      0.15 - pitch + Math.sin(anim * 1.04) * 0.04,
      -0.44 + yaw + Math.sin(anim * 0.76) * 0.081,
      0.105 + Math.sin(anim * 1.38) * 0.04,
      "YXZ",
    );
    body.position.y = -0.19 + Math.sin(anim * 1.68) * 0.071;
    lead.rotation.y = Math.sin(anim * 1.45) * 0.045;
    r.render(scene, camera);
    if (!ready) {
      stage.classList.add("live");
      ready = true;
    }
    if (!quiet || expression > 0) request();
    expression = Math.max(0, expression - dt);
  }
  function request() {
    if (!raf && active) raf = requestAnimationFrame(frame);
  }
  on(window, "pointermove", (e) => {
    if (!active) return;
    if (down && down.id === e.pointerId) {
      const dx = e.clientX - down.x,
        dy = e.clientY - down.y;
      spin = (dx / stageHeight) * 6.8;
      tilt = Math.max(-1.15, Math.min(1.15, -dy * 0.009));
      if (Math.abs(dx) + Math.abs(dy) > 6) down.dragged = true;
      request();
    } else if (!motion.matches && e.pointerType === "mouse") {
      px = (e.clientX / innerWidth) * 2 - 1;
      py = 1 - (e.clientY / innerHeight) * 2;
    }
  });
  on(grip, "pointerdown", (e) => {
    if (e.button !== 0) return;
    down = { x: e.clientX, y: e.clientY, id: e.pointerId };
    grip.setPointerCapture(e.pointerId);
  });
  on(grip, "lostpointercapture", (e) => {
    if (down && e.pointerId === down.id) {
      down = null;
      request();
    }
  });
  on(grip, "pointerup", () => {
    if (down && !down.dragged) love();
  });
  function love() {
    expression = 1.35;
    request();
  }
  on(grip, "click", (e) => {
    if (e.detail === 0) love();
  });
  on(motion, "change", () => {
    px = py = 0;
    request();
  });

  let inView = false;
  function syncVisibility() {
    active = inView && !gl.isContextLost();
    request();
  }
  const visibility = new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    syncVisibility();
  });
  visibility.observe(stage);
  const size = new ResizeObserver(resize);
  size.observe(stage);
  on(canvas, "webglcontextlost", () => {
    active = false;
    ready = false;
    stage.classList.remove("live");
  });
  on(canvas, "webglcontextrestored", syncVisibility);
  resize();
  return () => {
    active = false;
    events.abort();
    visibility.disconnect();
    size.disconnect();
    cancelAnimationFrame(raf);
    stage.classList.remove("live");
    const materials = new Set();
    scene.traverse((node) => {
      if (!node.isMesh) return;
      node.geometry.dispose();
      for (const material of [node.material].flat()) materials.add(material);
    });
    for (const material of materials) {
      material.map?.dispose();
      material.emissiveMap?.dispose();
      material.dispose();
    }
    environment.dispose();
    r.dispose();
  };
}
