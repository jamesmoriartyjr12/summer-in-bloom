"use client";

import { useEffect, useRef } from "react";

type Tone = "paper" | "ink" | "orange";

const DOT: Record<Tone, [number, number, number]> = {
  paper: [250 / 255, 76 / 255, 31 / 255],
  ink: [250 / 255, 246 / 255, 236 / 255],
  orange: [250 / 255, 246 / 255, 236 / 255],
};

const PAPER: [number, number, number] = [249 / 255, 245 / 255, 235 / 255];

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
varying vec2 vUv;
void main() {
  vec3 c = texture2D(uTex, vUv).rgb;
  float d = distance(c, uPaper);
  float a = smoothstep(0.045, 0.16, d);
  gl_FragColor = vec4(uDot * a, a);
}
`;

function cut(
  gl: WebGLRenderingContext,
  canvas: HTMLCanvasElement,
  box: DOMRect,
  scaleX: number,
  scaleY: number,
  rect: DOMRect,
  padX: number,
  padY: number,
) {
  let x = Math.floor((rect.left - padX - box.left) * scaleX);
  const bottom = (rect.bottom + padY - box.top) * scaleY;
  let y = Math.floor(canvas.height - bottom);
  let w = Math.ceil((rect.right + padX - box.left) * scaleX) - x;
  let h = Math.ceil(bottom - (rect.top - padY - box.top) * scaleY);
  if (x < 0) {
    w += x;
    x = 0;
  }
  if (y < 0) {
    h += y;
    y = 0;
  }
  if (x + w > canvas.width) w = canvas.width - x;
  if (y + h > canvas.height) h = canvas.height - y;
  if (w < 1 || h < 1) return;
  gl.scissor(x, y, w, h);
  gl.clear(gl.COLOR_BUFFER_BIT);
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

    const paper = gl.getUniformLocation(program, "uPaper");
    const dot = gl.getUniformLocation(program, "uDot");
    gl.uniform3f(paper, PAPER[0], PAPER[1], PAPER[2]);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);

    let frame = 0;
    let running = true;

    const paint = () => {
      const cssW = canvas.clientWidth;
      const cssH = canvas.clientHeight;
      if (cssW < 2 || cssH < 2 || video.readyState < 2) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.round(cssW * dpr);
      const H = Math.round(cssH * dpr);
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
        gl.viewport(0, 0, W, H);
      }
      const color = DOT[toneRef.current];
      gl.uniform3f(dot, color[0], color[1], color[2]);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      const box = canvas.getBoundingClientRect();
      const scaleX = canvas.width / box.width;
      const scaleY = canvas.height / box.height;
      gl.enable(gl.SCISSOR_TEST);
      const holes = document.querySelectorAll(
        ".ritrova__stage h1, .ritrova__stage > p, .ritrova__deliverable-name, .ritrova__deliverable-note",
      );
      holes.forEach((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        cut(gl, canvas, box, scaleX, scaleY, range.getBoundingClientRect(), 12, 4);
      });
      const nav = document.querySelector(".ritrova__nav")?.getBoundingClientRect();
      if (nav) cut(gl, canvas, box, scaleX, scaleY, nav, 16, 12);
      gl.disable(gl.SCISSOR_TEST);
    };

    const draw = () => {
      if (!running) return;
      paint();
      frame = requestAnimationFrame(draw);
    };

    const start = () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        video.pause();
        video.currentTime = 0.6;
      } else {
        video.play().catch(() => {});
      }
      frame = requestAnimationFrame(draw);
    };

    video.addEventListener("loadeddata", start);
    if (video.readyState >= 2) start();

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      video.removeEventListener("loadeddata", start);
    };
  }, []);

  return (
    <div className="ritrova__object" aria-hidden="true">
      <video ref={videoRef} src="/brand/ritrova-morph.mp4" muted loop playsInline autoPlay preload="auto" />
      <canvas ref={canvasRef} />
    </div>
  );
}
