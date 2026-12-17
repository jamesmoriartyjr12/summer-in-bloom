"use client";

import { useEffect, useRef } from "react";
import { headerTravel } from "@/lib/motion";

type Tone = "paper" | "ink" | "orange";

const PAPER: [number, number, number] = [249 / 255, 245 / 255, 235 / 255];
const DOT: [number, number, number] = [250 / 255, 246 / 255, 236 / 255];

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;
uniform sampler2D uTex;
uniform vec3 uPaper;
uniform vec3 uDot;
uniform float uFlat;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(uTex, vUv).rgb;
  float d = distance(c, uPaper);
  float a = smoothstep(0.04, 0.15, d);
  vec3 ink = mix(c, uDot, uFlat);
  gl_FragColor = vec4(ink * a, a);
}
`;

function easeTravel(t: number) {
  const [x1, y1, x2, y2] = headerTravel.ease;
  let u = t;
  for (let i = 0; i < 6; i++) {
    const x = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u;
    const dx = 3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2);
    if (Math.abs(dx) < 1e-5) break;
    u = Math.min(1, Math.max(0, u - (x - t) / dx));
  }
  return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function RitrovaObject({ tone }: { tone: Tone }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const toneRef = useRef(tone);
  toneRef.current = tone;

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true });
    if (!gl) return;
    const vert = compile(gl, gl.VERTEX_SHADER, VERT);
    const frag = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vert || !frag) return;
    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    gl.uniform3f(gl.getUniformLocation(program, "uPaper"), PAPER[0], PAPER[1], PAPER[2]);
    const dot = gl.getUniformLocation(program, "uDot");
    const flat = gl.getUniformLocation(program, "uFlat");
    gl.uniform3f(dot, DOT[0], DOT[1], DOT[2]);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let running = true;
    let flatNow = toneRef.current === "paper" ? 0 : 1;
    let flatFrom = flatNow;
    let flatTo = flatNow;
    let flatStart = performance.now();

    const paint = () => {
      const cssW = canvas.clientWidth;
      const cssH = canvas.clientHeight;
      if (cssW > 2 && cssH > 2 && video.readyState >= 2) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const W = Math.round(cssW * dpr);
        const H = Math.round(cssH * dpr);
        if (canvas.width !== W || canvas.height !== H) {
          canvas.width = W;
          canvas.height = H;
          gl.viewport(0, 0, W, H);
        }
        const want = toneRef.current === "paper" ? 0 : 1;
        if (want !== flatTo) {
          flatFrom = flatNow;
          flatTo = want;
          flatStart = performance.now();
        }
        if (reduce) flatNow = want;
        else {
          const u = Math.min(1, (performance.now() - flatStart) / (headerTravel.duration * 1000));
          flatNow = flatFrom + (flatTo - flatFrom) * easeTravel(u);
        }
        gl.uniform1f(flat, flatNow);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (running) frame = requestAnimationFrame(paint);
    };

    if (reduce) {
      const hold = () => {
        video.pause();
        video.currentTime = 0.6;
      };
      video.addEventListener("loadeddata", hold);
      if (video.readyState >= 2) hold();
    } else {
      video.play().catch(() => {});
    }

    frame = requestAnimationFrame(paint);
    return () => {
      running = false;
      cancelAnimationFrame(frame);
      video.pause();
    };
  }, []);

  return (
    <div className="ritrova__object" aria-hidden="true">
      <video ref={videoRef} src="/brand/ritrova-morph.mp4" muted loop playsInline autoPlay preload="auto" />
      <canvas ref={canvasRef} />
    </div>
  );
}
