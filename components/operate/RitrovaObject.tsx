"use client";

import { useEffect, useRef } from "react";

type Tone = "paper" | "ink" | "orange";

const DOT: Record<Tone, [number, number, number]> = {
  paper: [0xfa, 0x4c, 0x1f],
  ink: [0xfa, 0xf6, 0xec],
  orange: [0xfa, 0xf6, 0xec],
};

const LIGHT = { x: -0.15, y: 0.9, z: 0.4 };

function ease(t: number) {
  return 1 - (1 - t) ** 3;
}

export function RitrovaObject({ index, tone }: { index: number; tone: Tone }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointsRef = useRef<Float32Array | null>(null);
  const progressRef = useRef(0);
  const toneRef = useRef(tone);
  toneRef.current = tone;

  const paint = useRef<(progress: number) => void>(() => {});
  paint.current = (progress: number) => {
    const canvas = canvasRef.current;
    const pts = pointsRef.current;
    if (!canvas || !pts) return;
    const cssW = canvas.clientWidth;
    const cssH = canvas.clientHeight;
    if (cssW < 2 || cssH < 2) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.round(cssW * dpr);
    const H = Math.round(cssH * dpr);
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const cell = Math.max(2, Math.round(3 * dpr));
    const cols = Math.ceil(W / cell);
    const rows = Math.ceil(H / cell);
    const depth = new Float32Array(cols * rows).fill(1e9);
    const shade = new Float32Array(cols * rows);
    const lookX = -0.2 + progress * 0.08;
    const lookY = 0.05 - progress * 0.02;
    const yaw = 0.48 - progress * 0.16;
    const frame = 0.58 + progress * 0.32;
    const fx = Math.sin(yaw);
    const fz = Math.cos(yaw);
    const fl = Math.hypot(fx, fz) || 1;
    const f = { x: fx / fl, y: 0, z: fz / fl };
    const right = { x: f.z, y: 0, z: -f.x };
    const eye = { x: lookX - f.x * 3, y: lookY, z: -f.z * 3 };
    const box = canvas.getBoundingClientRect();
    const scaleX = box.width / W;
    const scaleY = box.height / H;
    const blocks = [...document.querySelectorAll(".ritrova__stage h1, .ritrova__stage > p, .ritrova__deliverable-note")].map((node) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      const bounds = range.getBoundingClientRect();
      return { left: bounds.left - 16, right: bounds.right + 20, top: bounds.top - 6, bottom: bounds.bottom + 6 };
    });
    const nav = document.querySelector(".ritrova__nav")?.getBoundingClientRect();
    const count = pts.length / 6;
    for (let i = 0; i < count; i++) {
      const x = pts[i * 6];
      const y = pts[i * 6 + 1];
      const z = pts[i * 6 + 2];
      const dx = x - lookX;
      const dy = y - lookY;
      const cx = dx * right.x + z * right.z;
      const cy = dy;
      const cz = (x - eye.x) * f.x + (y - eye.y) * f.y + (z - eye.z) * f.z;
      const sx = W * (0.86 + cx / frame);
      const sy = H * (0.34 - cy / frame);
      if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
      const pageX = box.left + sx * scaleX;
      const pageY = box.top + sy * scaleY;
      if (blocks.some((block) => pageX >= block.left && pageX <= block.right && pageY >= block.top && pageY <= block.bottom)) continue;
      if (nav && pageX > nav.left - 12 && pageY > nav.top - 12) continue;
      const nx = pts[i * 6 + 3];
      const ny = pts[i * 6 + 4];
      const nz = pts[i * 6 + 5];
      const lambert = Math.max(0, nx * LIGHT.x + ny * LIGHT.y + nz * LIGHT.z);
      const col = Math.floor(sx / cell);
      const row = Math.floor(sy / cell);
      const k = row * cols + col;
      if (cz < depth[k]) {
        depth[k] = cz;
        shade[k] = 0.45 + 0.55 * lambert;
      }
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const image = ctx.createImageData(W, H);
    const data = image.data;
    const [cr, cg, cb] = DOT[toneRef.current];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const k = row * cols + col;
        if (depth[k] > 1e8) continue;
        const sh = shade[k];
        const size = sh > 0.8 ? cell : sh > 0.58 ? Math.max(1, cell - 1) : Math.max(1, cell - 2);
        const ox = col * cell + ((cell - size) >> 1);
        const oy = row * cell + ((cell - size) >> 1);
        for (let yy = 0; yy < size; yy++) {
          const y = oy + yy;
          if (y < 0 || y >= H) continue;
          for (let xx = 0; xx < size; xx++) {
            const x = ox + xx;
            if (x < 0 || x >= W) continue;
            const o = (y * W + x) * 4;
            data[o] = cr;
            data[o + 1] = cg;
            data[o + 2] = cb;
            data[o + 3] = 255;
          }
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  };

  useEffect(() => {
    let dead = false;
    fetch("/brand/ritrova-span.bin")
      .then((response) => response.arrayBuffer())
      .then((buffer) => {
        if (dead) return;
        pointsRef.current = new Float32Array(buffer);
        paint.current(progressRef.current);
      })
      .catch(() => {});
    return () => {
      dead = true;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => paint.current(progressRef.current));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const to = index / 8;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      progressRef.current = to;
      paint.current(to);
      return;
    }
    const from = progressRef.current;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const u = Math.min(1, (now - start) / 650);
      const t = from + (to - from) * ease(u);
      progressRef.current = t;
      paint.current(t);
      if (u < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [index, tone]);

  return (
    <div className="ritrova__object" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
