/** Track the actual ends of the wire during responsive reflow and tilting.
 * @param {HTMLElement} root
 */
export function mountMotion(root) {
  const q = (s) => root.querySelector(s);
  const events = new AbortController();
  const options = { signal: events.signal, passive: true };
  const less = matchMedia("(prefers-reduced-motion: reduce)");
  const sky = q(".sky"),
    heading = q("h1"),
    stage = q(".stage"),
    flower = q(".flower");
  const stack = q(".stack");
  const handheld = q(".console");
  const wire = q(".link-cord"),
    plug = q(".jack i"),
    route = q("#lead"),
    casing = q(".jacket");
  let wireLength = 0,
    cordFrame = 0;
  function traceCord() {
    if (!wireLength) return;
    const top = wire.getBoundingClientRect().top;
    const mobile = matchMedia("(max-width:740px)").matches;
    const fraction = less.matches
      ? 1
      : Math.max(
          0,
          Math.min(
            1,
            (innerHeight * 1.03 - top + (mobile ? innerHeight * 0.46 : 0)) /
              (innerHeight * (mobile ? 0.98 : 0.57)),
          ),
        );
    casing.style.strokeDashoffset = wireLength * (1 - fraction);
  }
  function routeCord() {
    if (!stack || !wire) return;
    const b = wire.getBoundingClientRect(),
      p = plug.getBoundingClientRect(),
      s = stack.getBoundingClientRect();
    const x = p.left + p.width / 2 - b.left,
      y = p.top + p.height / 2 - b.top,
      w = b.width;
    const mobile = matchMedia("(max-width:740px)").matches;
    const startX = s.left - b.left + s.width * (mobile ? 0.78 : 0.36),
      startY = s.top - b.top + s.height * 0.72;
    const start = "M" + startX + " " + startY;
    if (mobile) {
      const gutter = w * 1.039,
        turn = y - Math.min(30, w * 0.06);
      route.setAttribute(
        "d",
        start +
          " C" +
          gutter +
          " " +
          startY +
          " " +
          gutter +
          " " +
          (startY + w * 0.23) +
          " " +
          gutter +
          " 12 L" +
          gutter +
          " " +
          (turn - w * 0.14) +
          " Q" +
          gutter +
          " " +
          turn +
          " " +
          (gutter - w * 0.15) +
          " " +
          turn +
          " L" +
          (x + w * 0.063) +
          " " +
          turn +
          " Q" +
          (x + w * 0.004) +
          " " +
          turn +
          " " +
          x +
          " " +
          (y + 3),
      );
    } else {
      const c = (a, b) => " " + w * a + " " + w * b;
      route.setAttribute(
        "d",
        start +
          " C" +
          c(0.18, 0.12) +
          c(0.43, 0.147) +
          c(0.475, 0.069) +
          " C" +
          c(0.516, -0.005) +
          c(0.383, 0.013) +
          c(0.435, 0.078) +
          " C" +
          c(0.49, 0.15) +
          " " +
          (x + w * 0.022) +
          " " +
          (y - w * 0.13) +
          " " +
          x +
          " " +
          (y + 3),
      );
    }
    wireLength = route.getTotalLength();
    casing.style.strokeDasharray = wireLength + " " + wireLength;
    traceCord();
  }
  function syncWire() {
    if (cordFrame) return;
    function attach() {
      routeCord();
      cordFrame = handheld.getAnimations().length
        ? requestAnimationFrame(attach)
        : 0;
    }
    cordFrame = requestAnimationFrame(attach);
  }

  const size = new ResizeObserver(routeCord);
  for (const node of [
    q("#about .chapter"),
    q("#projects"),
    q(".arcade"),
    q(".hello"),
  ])
    if (node) size.observe(node);
  handheld?.addEventListener("transitionrun", syncWire, options);
  handheld?.addEventListener("transitionend", routeCord, options);
  function scroll() {
    traceCord();
    if (less.matches) return;
    const y = window.scrollY;
    if (y < innerHeight * 1.3) {
      sky.style.transform = "scale(" + (1 + (y / innerHeight) * 0.065) + ")";
      heading.style.translate = "0 " + y * 0.26 + "px";
      stage.style.translate = "0 " + y * 0.065 + "px";
    }
    if (flower) flower.style.rotate = y * 0.12 + "deg";
  }
  less.addEventListener(
    "change",
    () => {
      sky.style.removeProperty("transform");
      heading.style.removeProperty("translate");
      stage.style.removeProperty("translate");
      flower?.style.removeProperty("rotate");
      routeCord();
      scroll();
    },
    options,
  );
  window.addEventListener("scroll", scroll, options);
  routeCord();
  scroll();
  return () => {
    size.disconnect();
    cancelAnimationFrame(cordFrame);
    events.abort();
  };
}
