"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { headerTravel } from "@/lib/motion";

/** Source time when the flowers have taken the mark. Playback is faster than realtime. */
const CUT = 6.45;
const RATE = 3.8;
/** Safari advances the clock past 2× and leaves the first frame on screen. */
const WEBKIT_RATE = 2;

function isIOS() {
  const ua = navigator.userAgent;
  if (/iP(hone|ad|od)/.test(ua) || /CriOS|FxiOS|EdgiOS/.test(ua)) return true;
  if (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) return true;
  // Unfolded iPhone Duo Safari asks for the desktop site and identifies as a Mac.
  return navigator.vendor === "Apple Computer, Inc." && window.matchMedia("(pointer: coarse)").matches;
}

function filmRate() {
  // Apple documents that iOS cannot set playbackRate on a video element.
  if (isIOS()) return 1;
  return navigator.vendor === "Apple Computer, Inc." ? WEBKIT_RATE : RATE;
}

function setFilmRate(video: HTMLVideoElement, rate: number) {
  try {
    video.defaultPlaybackRate = rate;
    video.playbackRate = rate;
  } catch {
    // iOS can refuse a rate other than 1. The film still plays.
  }
}

export function OpeningFilm({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const filmRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const ended = useRef(false);

  const endFilm = useCallback(() => {
    if (ended.current) return;
    ended.current = true;
    const film = filmRef.current;
    const video = videoRef.current;
    video?.pause();
    if (film && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      film.style.transition = "none";
    }
    setOpen(true);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const fit = () => {
      const height = window.visualViewport?.height ?? window.innerHeight;
      root.style.setProperty("--ritrova-vh", `${Math.round(height)}px`);
    };
    fit();
    window.visualViewport?.addEventListener("resize", fit);
    window.visualViewport?.addEventListener("scroll", fit);
    window.addEventListener("resize", fit);
    return () => {
      window.visualViewport?.removeEventListener("resize", fit);
      window.visualViewport?.removeEventListener("scroll", fit);
      window.removeEventListener("resize", fit);
      root.style.removeProperty("--ritrova-vh");
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce) {
      endFilm();
      return;
    }

    const rate = filmRate();
    video.muted = true;
    video.playsInline = true;
    setFilmRate(video, rate);
    let raf = 0;
    const watch = () => {
      if (video.currentTime >= CUT) {
        endFilm();
        return;
      }
      raf = requestAnimationFrame(watch);
    };
    const start = () => {
      video.play().then(() => {
        setFilmRate(video, rate);
        if (!raf) raf = requestAnimationFrame(watch);
      }).catch(() => {
        // A phone can refuse autoplay. Keep the poster up until the timeout leaves.
      });
    };
    // iOS Safari does not preload, so canplay never fires until play() starts the load.
    start();
    video.addEventListener("canplay", start);
    video.addEventListener("loadeddata", start);
    video.addEventListener("error", endFilm);
    // iOS Safari can seek the film and never fire seeked, which left the story covered.
    const timer = window.setTimeout(endFilm, Math.max(2600, Math.round((CUT / rate) * 1000) + 900));
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      video.removeEventListener("canplay", start);
      video.removeEventListener("loadeddata", start);
      video.removeEventListener("error", endFilm);
    };
  }, [endFilm]);

  return (
    <div
      className={`operate-open${open ? " operate-open--ready" : ""}`}
      style={{
        "--ritrova-travel": `${headerTravel.duration}s`,
        "--ritrova-ease": `cubic-bezier(${headerTravel.ease.join(", ")})`,
      } as CSSProperties}
    >
      <noscript>
        <style>{`.operate-film{display:none}.operate-open__sheet{transform:none}`}</style>
      </noscript>
      <div ref={filmRef} className="operate-film" aria-hidden={open ? true : undefined}>
        <video
          ref={videoRef}
          className="operate-film__video"
          muted
          playsInline
          autoPlay
          preload="auto"
          poster="/brand/glyph-poster.jpg"
          aria-label="Bloom glyph"
          onEnded={endFilm}
          onError={endFilm}
        >
          <source src="/brand/bloom-glyph.mp4" type="video/mp4" />
        </video>
      </div>
      <div className="operate-open__sheet" aria-hidden={open ? undefined : true}>
        {children}
      </div>
    </div>
  );
}
