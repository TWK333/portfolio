"use client";

import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
} from "react";

import type { MonographDomain, MonographSkillNode } from "@/lib/monograph/data";
import type { MonographWorldState } from "@/lib/monograph/world-state";

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

function computeConstellationEdges(
  nodes: MonographSkillNode[],
): Array<[number, number]> {
  const edgeSet = new Set<string>();
  const edges: Array<[number, number]> = [];

  for (let i = 0; i < nodes.length; i += 1) {
    const dists: Array<{ j: number; d: number }> = [];
    for (let j = 0; j < nodes.length; j += 1) {
      if (i === j) continue;
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      dists.push({ j, d: dx * dx + dy * dy });
    }
    dists.sort((a, b) => a.d - b.d);
    const kMax = Math.min(2, dists.length);
    for (let k = 0; k < kMax; k += 1) {
      const a = Math.min(i, dists[k].j);
      const b = Math.max(i, dists[k].j);
      const key = `${a}-${b}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        edges.push([a, b]);
      }
    }
  }

  return edges;
}

export function TechAtlasStage({
  domains,
  totalTools,
  worldStateRef,
}: {
  domains: MonographDomain[];
  totalTools: number;
  worldStateRef: MutableRefObject<MonographWorldState>;
}) {
  const defaultIdx = domains.length > 1 ? 1 : 0;
  const [activeIdx, setActiveIdx] = useState(defaultIdx);
  const [hoveredNode, setHoveredNode] = useState(-1);
  const [isLedger, setIsLedger] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stagePtrRef = useRef({ x: 0.5, y: 0.5, active: false });

  const safeIdx = clamp(activeIdx, 0, Math.max(0, domains.length - 1));
  const activeDomain = domains[safeIdx];
  const totalDomainsLabel = String(domains.length).padStart(2, "0");

  const currentEdges = useMemo(
    () => (activeDomain ? computeConstellationEdges(activeDomain.nodes) : []),
    [activeDomain],
  );

  const linkedSet = useMemo(() => {
    const set = new Set<number>();
    if (hoveredNode < 0) return set;
    for (const [a, b] of currentEdges) {
      if (a === hoveredNode) set.add(b);
      if (b === hoveredNode) set.add(a);
    }
    return set;
  }, [currentEdges, hoveredNode]);

  const drawStateRef = useRef({
    activeDomain,
    currentEdges,
    hoveredNode,
    isLedger,
  });

  useEffect(() => {
    drawStateRef.current = {
      activeDomain,
      currentEdges,
      hoveredNode,
      isLedger,
    };
  }, [activeDomain, currentEdges, hoveredNode, isLedger]);

  const selectStratum = (idx: number) => {
    setActiveIdx(idx);
    setHoveredNode(-1);
    setIsLedger(false);
  };

  const handleStagePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      stagePtrRef.current.x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      stagePtrRef.current.y = clamp((event.clientY - rect.top) / rect.height, 0, 1);
      stagePtrRef.current.active = true;
    }
  };

  const handleStagePointerLeave = () => {
    stagePtrRef.current.active = false;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const stageEl = stageRef.current;
    if (!canvas || !stageEl) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cw = 640;
    let ch = 480;
    let dpr = 1;

    const resizeAtlas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = Math.max(1, stageEl.offsetWidth || 640);
      ch = Math.max(1, stageEl.offsetHeight || 480);
      const tw = Math.floor(cw * dpr);
      const th = Math.floor(ch * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
    };

    resizeAtlas();
    window.addEventListener("resize", resizeAtlas, { passive: true });
    if (document.fonts?.ready) {
      void document.fonts.ready.then(resizeAtlas);
    }

    const accentStr = (alpha: number) => {
      const m = worldStateRef.current.themeMix;
      const r = Math.round(223 + (56 - 223) * m);
      const g = Math.round(255 + (148 - 255) * m);
      const b = Math.round(79 + (255 - 79) * m);
      return `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
    };

    const inkStr = (alpha: number) => `rgba(242,246,244,${alpha.toFixed(3)})`;

    let frameId = 0;
    const tStart = performance.now();

    const drawAtlas = (now: number) => {
      frameId = requestAnimationFrame(drawAtlas);

      const {
        activeDomain: cap,
        currentEdges: edges,
        hoveredNode: hovered,
        isLedger: ledgerMode,
      } = drawStateRef.current;
      if (!cap) return;

      const t = reducedMotion ? 1.4 : (now - tStart) * 0.001;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      const cx = cw * 0.5;
      const cy = ch * 0.52;
      const rad = Math.min(cw, ch) * 0.44;
      const ptr = stagePtrRef.current;
      const px = (ptr.active ? ptr.x - 0.5 : 0) * 18;
      const py = (ptr.active ? ptr.y - 0.5 : 0) * 14;

      // 1. Soft Ambient Optical Halo
      const halo = ctx.createRadialGradient(
        cx + px,
        cy + py,
        8,
        cx,
        cy,
        rad * 1.18,
      );
      halo.addColorStop(0, accentStr(0.085));
      halo.addColorStop(0.55, accentStr(0.025));
      halo.addColorStop(1, accentStr(0));
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, cw, ch);

      // 2. Bespoke Domain Optical Geometry
      ctx.save();
      if (cap.art === "astrolabe") {
        for (let rIdx = 0; rIdx < 3; rIdx += 1) {
          const rr = rad * (0.48 + rIdx * 0.24);
          const rot = t * (rIdx % 2 === 0 ? 0.08 : -0.05) + rIdx;
          ctx.beginPath();
          ctx.arc(cx + px * 0.4, cy + py * 0.4, rr, 0, Math.PI * 2);
          ctx.strokeStyle = rIdx === 1 ? accentStr(0.18) : inkStr(0.075);
          ctx.lineWidth = 1;
          ctx.stroke();

          const ticks = rIdx === 1 ? 36 : 24;
          for (let tk = 0; tk < ticks; tk += 1) {
            const ang = rot + (tk / ticks) * Math.PI * 2;
            const len = tk % 3 === 0 ? 7 : 3;
            ctx.beginPath();
            ctx.moveTo(
              cx + px * 0.4 + Math.cos(ang) * (rr - len),
              cy + py * 0.4 + Math.sin(ang) * (rr - len),
            );
            ctx.lineTo(
              cx + px * 0.4 + Math.cos(ang) * rr,
              cy + py * 0.4 + Math.sin(ang) * rr,
            );
            ctx.strokeStyle = tk % 3 === 0 ? accentStr(0.24) : inkStr(0.08);
            ctx.stroke();
          }
        }
      } else if (cap.art === "planes") {
        for (let pIdx = 0; pIdx < 3; pIdx += 1) {
          const scale = 0.62 + pIdx * 0.2;
          const pw = rad * 1.48 * scale;
          const ph = rad * 0.88 * scale;
          const ox = cx + (pIdx - 1) * 26 + px * (0.35 + pIdx * 0.22);
          const oy =
            cy +
            (pIdx - 1) * 16 +
            py * (0.35 + pIdx * 0.22) +
            Math.sin(t * 0.9 + pIdx) * 5;
          ctx.save();
          ctx.translate(ox, oy);
          ctx.transform(1, -0.08, -0.14, 0.92, 0, 0);
          ctx.strokeStyle = pIdx === 1 ? accentStr(0.22) : inkStr(0.085);
          ctx.lineWidth = pIdx === 1 ? 1.15 : 0.9;
          ctx.strokeRect(-pw * 0.5, -ph * 0.5, pw, ph);
          ctx.strokeStyle = accentStr(0.32);
          ctx.beginPath();
          ctx.moveTo(-pw * 0.5, -ph * 0.5 + 12);
          ctx.lineTo(-pw * 0.5, -ph * 0.5);
          ctx.lineTo(-pw * 0.5 + 12, -ph * 0.5);
          ctx.moveTo(pw * 0.5 - 12, ph * 0.5);
          ctx.lineTo(pw * 0.5, ph * 0.5);
          ctx.lineTo(pw * 0.5, ph * 0.5 - 12);
          ctx.stroke();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.moveTo(cx - rad * 1.05, cy);
        ctx.lineTo(cx + rad * 1.05, cy);
        ctx.moveTo(cx, cy - rad * 0.95);
        ctx.lineTo(cx, cy + rad * 0.95);
        ctx.strokeStyle = inkStr(0.055);
        ctx.stroke();
      } else if (cap.art === "ripples") {
        const centers: Array<[number, number]> = [
          [0.28, 0.35],
          [0.7, 0.3],
          [0.5, 0.7],
        ];
        centers.forEach((cPos, ci) => {
          const rx = cw * cPos[0];
          const ry = 28 + (ch - 36) * cPos[1];
          for (let w = 0; w < 4; w += 1) {
            const phase = (t * 0.28 + w * 0.25 + ci * 0.17) % 1;
            const radius = 14 + phase * rad * 0.92;
            ctx.beginPath();
            ctx.arc(rx, ry, radius, 0, Math.PI * 2);
            ctx.strokeStyle = accentStr((1 - phase) * 0.22);
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        });
      } else if (cap.art === "streams") {
        for (let s = 0; s < 5; s += 1) {
          const sy = cy + (s - 2) * (rad * 0.34);
          ctx.beginPath();
          ctx.moveTo(cw * 0.06, sy + Math.sin(t + s) * 14);
          ctx.bezierCurveTo(
            cw * 0.35,
            sy - 34 + py,
            cw * 0.65,
            sy + 34 - py,
            cw * 0.94,
            sy - Math.cos(t + s) * 14,
          );
          ctx.strokeStyle = s === 2 ? accentStr(0.2) : inkStr(0.075);
          ctx.lineWidth = 1;
          ctx.stroke();

          const u = (t * (0.16 + s * 0.025) + s * 0.21) % 1;
          const bx = cw * (0.06 + u * 0.88);
          const by = sy + Math.sin(u * Math.PI * 2 + s) * 16;
          ctx.beginPath();
          ctx.arc(bx, by, 2.3, 0, Math.PI * 2);
          ctx.fillStyle = accentStr(0.68);
          ctx.fill();
        }
      } else if (cap.art === "orbital") {
        for (let o = 1; o <= 4; o += 1) {
          ctx.beginPath();
          ctx.ellipse(
            cx + px * 0.35,
            cy + py * 0.35,
            rad * (0.28 * o),
            rad * (0.22 * o),
            0,
            0,
            Math.PI * 2,
          );
          ctx.strokeStyle = o === 3 ? accentStr(0.18) : inkStr(0.07);
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        const sweep = t * 0.35;
        ctx.beginPath();
        ctx.moveTo(cx + px * 0.35, cy + py * 0.35);
        ctx.lineTo(
          cx + px * 0.35 + Math.cos(sweep) * rad * 1.12,
          cy + py * 0.35 + Math.sin(sweep) * rad * 0.88,
        );
        ctx.strokeStyle = accentStr(0.32);
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else if (cap.art === "compass") {
        ctx.strokeStyle = inkStr(0.08);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx - rad * 0.35, cy, rad * 0.78, -0.9, 0.9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + rad * 0.35, cy, rad * 0.78, Math.PI - 0.9, Math.PI + 0.9);
        ctx.stroke();
        ctx.strokeStyle = accentStr(0.2);
        ctx.beginPath();
        ctx.arc(
          cx + px * 0.3,
          cy + py * 0.3,
          rad * 0.56,
          t * 0.18,
          t * 0.18 + Math.PI * 1.35,
        );
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - rad * 0.95, cy + rad * 0.45);
        ctx.lineTo(cx + rad * 0.95, cy - rad * 0.45);
        ctx.strokeStyle = inkStr(0.07);
        ctx.stroke();
      } else {
        for (let nR = 0; nR < 2; nR += 1) {
          ctx.beginPath();
          ctx.arc(
            cx + px * 0.45,
            cy + py * 0.45,
            rad * (0.58 + nR * 0.34),
            t * (nR ? -0.1 : 0.14),
            t * (nR ? -0.1 : 0.14) + Math.PI * 1.5,
          );
          ctx.strokeStyle = nR === 0 ? accentStr(0.24) : inkStr(0.08);
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      }
      ctx.restore();

      // 3. Constellation Filament Web Between Floating Specimens
      if (!ledgerMode && window.innerWidth > 680) {
        const topOff = 28;
        const usableH = Math.max(1, ch - 36);
        const pts = cap.nodes.map((node) => ({
          x: (node.x / 100) * cw,
          y: topOff + (node.y / 100) * usableH,
        }));

        edges.forEach((edge, ei) => {
          const p1 = pts[edge[0]];
          const p2 = pts[edge[1]];
          if (!p1 || !p2) return;
          const mx =
            (p1.x + p2.x) * 0.5 + (cx - (p1.x + p2.x) * 0.5) * 0.14;
          const my =
            (p1.y + p2.y) * 0.5 + (cy - (p1.y + p2.y) * 0.5) * 0.14;
          const isLit = hovered === edge[0] || hovered === edge[1];

          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.quadraticCurveTo(mx, my, p2.x, p2.y);
          ctx.strokeStyle = isLit
            ? accentStr(0.58)
            : hovered >= 0
              ? inkStr(0.04)
              : accentStr(0.135);
          ctx.lineWidth = isLit ? 1.25 : 0.8;
          ctx.stroke();

          if (isLit || cap.art === "neural" || ei % 3 === 0) {
            const u = (t * (isLit ? 0.55 : 0.22) + ei * 0.29) % 1;
            const inv = 1 - u;
            const sx = inv * inv * p1.x + 2 * inv * u * mx + u * u * p2.x;
            const sy = inv * inv * p1.y + 2 * inv * u * my + u * u * p2.y;
            ctx.beginPath();
            ctx.arc(sx, sy, isLit ? 2.4 : 1.5, 0, Math.PI * 2);
            ctx.fillStyle = accentStr(isLit ? 0.92 : 0.42);
            ctx.fill();
          }
        });

        if (ptr.active) {
          const curX = ptr.x * cw;
          const curY = ptr.y * ch;
          pts.forEach((pt) => {
            const dist = Math.hypot(pt.x - curX, pt.y - curY);
            if (dist < 175) {
              const alpha = (1 - dist / 175) * 0.34;
              ctx.beginPath();
              ctx.moveTo(pt.x, pt.y);
              ctx.lineTo(curX, curY);
              ctx.strokeStyle = accentStr(alpha);
              ctx.lineWidth = 0.85;
              ctx.stroke();
            }
          });
        }
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !frameId) {
        frameId = requestAnimationFrame(drawAtlas);
      } else if (!entry.isIntersecting) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    }, { rootMargin: "180px" });
    observer.observe(stageEl);
    const sizeObserver = new ResizeObserver(resizeAtlas);
    sizeObserver.observe(stageEl);

    return () => {
      observer.disconnect();
      sizeObserver.disconnect();
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resizeAtlas);
    };
  }, [worldStateRef]);

  if (!activeDomain) return null;

  return (
    <div className="mg-bay-inner mg-atlas-layout">
      <div className="mg-atlas-nav-col">
        <div className="mg-atlas-title-block">
          <span className="mg-kicker">05 · Tech Stack</span>
          <h2>
            Technologies I
            <br />
            <span>build with.</span>
          </h2>
        </div>

        <div
          className="mg-atlas-strata"
          role="tablist"
          aria-label="Engineering domains"
        >
          {domains.map((domain, idx) => {
            const isSelected = idx === safeIdx;
            return (
              <button
                key={domain.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`mg-stratum-btn${isSelected ? " is-active" : ""}`}
                onClick={() => selectStratum(idx)}
                onPointerEnter={() => {
                  if (
                    typeof window.matchMedia === "function" &&
                    window.matchMedia("(pointer: fine)").matches &&
                    !isLedger &&
                    safeIdx !== idx
                  ) {
                    selectStratum(idx);
                  }
                }}
              >
                <span className="mg-stratum-dot" aria-hidden="true" />
                <span className="mg-stratum-num">{domain.num}</span>
                <span className="mg-stratum-name">{domain.title}</span>
                <span className="mg-stratum-count">
                  {String(domain.nodes.length).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mg-atlas-caption-block">
          <p className="mg-atlas-domain-note">{activeDomain.note}</p>
          <div className="mg-atlas-foot-row">
            <button
              type="button"
              className="mg-atlas-ledger-toggle"
              onClick={() => setIsLedger((prev) => !prev)}
            >
              {isLedger
                ? "← Back to Interactive Map"
                : `View All ${totalTools} Tools →`}
            </button>
          </div>
        </div>
      </div>

      <div
        ref={stageRef}
        className={`mg-atlas-stage${isLedger ? " is-ledger" : ""}`}
        onPointerMove={handleStagePointerMove}
        onPointerLeave={handleStagePointerLeave}
      >
        <div className="mg-atlas-stage-telemetry">
          {isLedger ? (
            <>
              <span>
                <strong>ALL DOMAINS</strong> · {totalDomainsLabel} CATEGORIES
              </span>
              <span>{totalTools} TOOLS</span>
            </>
          ) : (
            <>
              <span>
                <strong>
                  DOMAIN {activeDomain.num} / {totalDomainsLabel}
                </strong>{" "}
                · {activeDomain.title.toUpperCase()}
              </span>
              <span>
                {String(activeDomain.nodes.length).padStart(2, "0")} TOOLS
                <span className="mg-tel-hint"> · HOVER TO EXPLORE</span>
              </span>
            </>
          )}
        </div>

        <canvas
          ref={canvasRef}
          className="mg-atlas-canvas"
          aria-hidden="true"
        />

        <div
          key={activeDomain.id}
          className={`mg-atlas-nodes${hoveredNode >= 0 ? " has-hover" : ""}`}
          role="tabpanel"
        >
          {activeDomain.nodes.map((node, index) => {
            const isHovered = hoveredNode === index;
            const isLit = linkedSet.has(index);
            return (
              <div
                key={`${activeDomain.id}-${node.name}-${index}`}
                className={`mg-atlas-node${node.hero ? " is-hero" : ""}${isHovered ? " is-hovered" : ""}${isLit ? " is-lit" : ""}`}
                style={{
                  left: `${node.x}%`,
                  top: `${node.y}%`,
                  animationDelay: `${index * 32}ms`,
                }}
                onPointerEnter={() => setHoveredNode(index)}
                onPointerLeave={() => setHoveredNode(-1)}
              >
                <span className="mg-node-star" aria-hidden="true" />
                <span className="mg-node-meta">
                  <span className="mg-node-idx">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="mg-node-label">{node.name}</span>
                </span>
              </div>
            );
          })}
        </div>

        <div className="mg-atlas-ledger" aria-hidden={!isLedger}>
          {domains.map((domain) => (
            <div
              key={`ledger-${domain.id}`}
              className={`mg-ledger-entry${domain.wide ? " is-wide" : ""}`}
            >
              <div className="mg-ledger-entry-head">
                <span>
                  {domain.num} · {domain.title}
                </span>
                <span>{String(domain.nodes.length).padStart(2, "0")}</span>
              </div>
              <p>
                {domain.nodes.map((node, idx) => (
                  <Fragment key={`${domain.id}-tool-${node.name}-${idx}`}>
                    {idx > 0 ? <span className="mg-sep"> / </span> : null}
                    {node.name}
                  </Fragment>
                ))}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
