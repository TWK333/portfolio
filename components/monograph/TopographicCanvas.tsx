"use client";

import { useEffect, useRef, type MutableRefObject } from "react";

import type {
  MonographTheme,
  MonographWorldState,
} from "@/lib/monograph/world-state";

const VERTEX_SHADER_SRC =
  "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";

const FRAGMENT_SHADER_SRC = [
  "precision highp float;",
  "uniform vec2 u_res;",
  "uniform float u_time;",
  "uniform vec2 u_ptr;",
  "uniform float u_dark;",
  "uniform float u_pan;",
  "uniform float u_theme;",
  "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }",
  "float noise(vec2 p){",
  "  vec2 i = floor(p); vec2 f = fract(p);",
  "  f = f*f*(3.0 - 2.0*f);",
  "  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), f.x),",
  "             mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), f.x), f.y);",
  "}",
  "float fbm(vec2 p){",
  "  float v = 0.0; float a = 0.5;",
  "  mat2 m = mat2(0.80, 0.60, -0.60, 0.80);",
  "  for(int i=0;i<4;i++){ v += a*noise(p); p = m*p*2.02; a *= 0.5; }",
  "  return v;",
  "}",
  "float field(vec2 p, float t){",
  "  vec2 mp = (u_ptr - 0.5) * vec2(u_res.x / u_res.y, 1.0) * 1.2;",
  "  float d = length(p - mp);",
  "  float warp = exp(-d * 2.1) * 0.24;",
  "  vec2 sp = p + vec2(u_pan * 0.45, 0.0);",
  "  vec2 q = vec2(fbm(sp * 1.25 + vec2(t * 0.09, -t * 0.05)),",
  "                fbm(sp * 1.25 + vec2(-t * 0.06, t * 0.10) + 3.7));",
  "  return fbm(sp * 1.45 + q * 1.7) + warp;",
  "}",
  "void main(){",
  "  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);",
  "  float t = u_time;",
  "  float e = 0.01;",
  "  float h  = field(uv, t);",
  "#ifdef HAS_DERIVATIVES",
  "  vec2 slope = vec2(dFdx(h), dFdy(h)) * min(u_res.x, u_res.y) * e;",
  "  vec3 N = normalize(vec3(-slope * 10.0, 1.0));",
  "#else",
  "  float hx = field(uv + vec2(e, 0.0), t);",
  "  float hy = field(uv + vec2(0.0, e), t);",
  "  vec3 N = normalize(vec3((h - hx) * 10.0, (h - hy) * 10.0, 1.0));",
  "#endif",
  "  vec3 V = vec3(0.0, 0.0, 1.0);",
  "  vec3 L = normalize(vec3(0.5 + (u_ptr.x - 0.5)*0.7, 0.72 + (u_ptr.y - 0.5)*0.5, 0.65));",
  "  float diff = max(dot(N, L), 0.0);",
  "  float spec = pow(max(dot(reflect(-L, N), V), 0.0), 36.0);",
  "  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);",
  "  vec3 richBase = mix(vec3(0.024, 0.122, 0.072), vec3(0.022, 0.068, 0.195), u_theme);",
  "  vec3 deepBase = mix(vec3(0.011, 0.014, 0.012), vec3(0.011, 0.016, 0.032), u_theme);",
  "  vec3 midTone  = mix(vec3(0.052, 0.235, 0.138), vec3(0.055, 0.175, 0.420), u_theme);",
  "  vec3 accCol   = mix(vec3(0.875, 1.000, 0.310), vec3(0.220, 0.580, 1.000), u_theme);",
  "  float lightFade = mix(1.0, 0.24, u_dark);",
  "  vec3 col = mix(richBase, deepBase, u_dark);",
  "  col += midTone * pow(diff, 1.5) * lightFade;",
  "  col += mix(vec3(0.95), accCol, 0.55) * spec * 0.62 * lightFade;",
  "  float contour = abs(fract(h * 13.0) - 0.5);",
  "  float line = 1.0 - smoothstep(0.0, 0.03, contour);",
  "  col += accCol * line * mix(0.15, 0.032, u_dark);",
  "  col += accCol * smoothstep(0.64, 0.94, h) * fres * mix(0.75, 0.14, u_dark);",
  "  float vig = 1.0 - smoothstep(0.45, 1.38, length(uv));",
  "  col *= mix(0.68, 1.0, vig);",
  "  gl_FragColor = vec4(col, 1.0);",
  "}",
].join("\n");

export function TopographicCanvas({
  worldStateRef,
  activeTheme,
}: {
  worldStateRef: MutableRefObject<MonographWorldState>;
  activeTheme: MonographTheme;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef<MonographTheme>(activeTheme);

  useEffect(() => {
    themeRef.current = activeTheme;
  }, [activeTheme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const onPointerMove = (event: PointerEvent) => {
      ptr.tx = event.clientX / Math.max(1, window.innerWidth);
      ptr.ty = 1.0 - event.clientY / Math.max(1, window.innerHeight);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const gl =
      (canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        depth: false,
        powerPreference: "high-performance",
      }) as WebGLRenderingContext | null) ||
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);

    if (!gl) {
      const ctx = canvas.getContext("2d");
      const drawFallback = () => {
        if (!ctx) return;
        const w = (canvas.width = window.innerWidth);
        const h = (canvas.height = window.innerHeight);
        const gradient = ctx.createRadialGradient(
          w * 0.55,
          h * 0.35,
          20,
          w * 0.5,
          h * 0.5,
          Math.max(w, h) * 0.8,
        );
        const isElectric = themeRef.current === "electric";
        gradient.addColorStop(0, isElectric ? "#07183c" : "#082417");
        gradient.addColorStop(1, isElectric ? "#03050a" : "#030403");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);
      };
      drawFallback();
      canvas.classList.add("is-ready");
      window.addEventListener("resize", drawFallback, { passive: true });
      return () => {
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("resize", drawFallback);
      };
    }

    const compileShader = (type: number, source: string): WebGLShader | null => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };

    const vertShader = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    // Reuse neighboring fragments for the surface normal instead of evaluating
    // the entire noise field three times per pixel.
    const prefix = gl.getExtension("OES_standard_derivatives")
      ? "#extension GL_OES_standard_derivatives : enable\n#define HAS_DERIVATIVES\n"
      : "";
    const fragShader = compileShader(gl.FRAGMENT_SHADER, prefix + FRAGMENT_SHADER_SRC);
    const program = gl.createProgram();

    if (!program || !vertShader || !fragShader) {
      window.removeEventListener("pointermove", onPointerMove);
      return;
    }

    const parallel = gl.getExtension("KHR_parallel_shader_compile");
    gl.attachShader(program, vertShader);
    gl.attachShader(program, fragShader);
    gl.bindAttribLocation(program, 0, "p");
    gl.linkProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );

    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    // Location queries can force a synchronous link. Only run them once the
    // driver signals completion, and leave the CSS background visible until then.
    const getUniforms = () => ({
      uRes: gl.getUniformLocation(program, "u_res"),
      uTime: gl.getUniformLocation(program, "u_time"),
      uPtr: gl.getUniformLocation(program, "u_ptr"),
      uDark: gl.getUniformLocation(program, "u_dark"),
      uPan: gl.getUniformLocation(program, "u_pan"),
      uTheme: gl.getUniformLocation(program, "u_theme"),
    });
    let uniforms: ReturnType<typeof getUniforms> | undefined;

    const resize = () => {
      const dpr = Math.min(
        window.devicePixelRatio || 1,
        1.4,
        Math.sqrt(2_000_000 / (window.innerWidth * window.innerHeight)),
      );
      const w = Math.max(1, Math.floor(window.innerWidth * dpr));
      const h = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    let frameId = 0;
    const t0 = performance.now();

    let previous = t0;
    const loop = (now: number) => {
      if (!uniforms) {
        if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
          frameId = requestAnimationFrame(loop);
          return;
        }
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
        gl.useProgram(program);
        uniforms = getUniforms();
        canvas.classList.add("is-ready");
      }
      const { uRes, uTime, uPtr, uDark, uPan, uTheme } = uniforms;
      frameId = requestAnimationFrame(loop);
      const state = worldStateRef.current;
      const frames = Math.max(0, Math.min(3, (now - previous) * 0.06));
      previous = now;
      const follow = 1 - Math.pow(0.94, frames);
      ptr.x += (ptr.tx - ptr.x) * follow;
      ptr.y += (ptr.ty - ptr.y) * follow;
      state.themeMix += (state.targetTheme - state.themeMix) * (1 - Math.pow(0.9, frames));

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reducedMotion ? 1.2 : (now - t0) * 0.001);
      gl.uniform2f(uPtr, ptr.x, ptr.y);
      gl.uniform1f(uDark, state.scrollDark);
      gl.uniform1f(uPan, state.panX);
      gl.uniform1f(uTheme, state.themeMix);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    frameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frameId);
      canvas.classList.remove("is-ready");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resize);
      if (buffer) gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertShader);
      gl.deleteShader(fragShader);
    };
  }, [worldStateRef]);

  return <canvas ref={canvasRef} className="mg-world-gl" aria-hidden="true" />;
}
