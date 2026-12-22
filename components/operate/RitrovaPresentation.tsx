"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type TouchEvent as ReactTouchEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { chromeSnap, headerTravel } from "@/lib/motion";
import { RitrovaObject } from "@/components/operate/RitrovaObject";

/** Hero slide snap from design/MOTION.md. The curve is the header travel, which does not overshoot. */
const SCENE = 0.48;
/** The leaving page finishes before the next one starts, so the two never share the ground. */
const LEAVE = 0.28;
/** Enter travel cap from design/MOTION.md. */
const TRAVEL = 16;

type Tone = "paper" | "ink" | "orange";

const SLIDES: { id: string; tone: Tone; label: string }[] = [
  { id: "line", tone: "orange", label: "Ritrova" },
  { id: "position", tone: "paper", label: "Positioning" },
  { id: "midas", tone: "ink", label: "The differentiator" },
  { id: "audiences", tone: "paper", label: "Who it is for" },
  { id: "start", tone: "paper", label: "Value up front" },
  { id: "windfall", tone: "orange", label: "Own the windfall" },
  { id: "after", tone: "paper", label: "Automated retention" },
  { id: "materials", tone: "paper", label: "Ecosystem" },
];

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

const TONE_RGB: Record<Tone, [number, number, number]> = {
  paper: [0xfa, 0xf6, 0xec],
  ink: [0x07, 0x0f, 0x18],
  orange: [0xfa, 0x4c, 0x1f],
};

function toneColor(tone: Tone) {
  const [r, g, b] = TONE_RGB[tone];
  return `rgb(${r}, ${g}, ${b})`;
}

function mixTone(from: Tone, to: Tone, amount: number) {
  const start = TONE_RGB[from];
  const end = TONE_RGB[to];
  const t = Math.min(1, Math.max(0, amount));
  const channel = start.map((value, i) => Math.round(value + (end[i] - value) * t));
  return `rgb(${channel[0]}, ${channel[1]}, ${channel[2]})`;
}

let reduceMotion = false;

const storyEase = headerTravel.ease;

const storyVariants = {
  enter: (dir: number) => (reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: dir * TRAVEL }),
  show: () => ({
    opacity: 1,
    y: 0,
    transition: reduceMotion ? { duration: 0 } : { duration: SCENE, ease: storyEase },
  }),
  exit: (dir: number) => ({
    opacity: reduceMotion ? 1 : 0,
    y: reduceMotion ? 0 : dir * -TRAVEL,
    transition: reduceMotion ? { duration: 0 } : { duration: LEAVE, ease: storyEase },
  }),
};

export function RitrovaPresentation({ pricingHref }: { companyName?: string; pricingHref?: string }) {
  const [index, setIndex] = useState(0);
  const [intro, setIntro] = useState(true);
  const [dir, setDir] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const filmRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const groundRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const ended = useRef(false);
  const [turn, setTurn] = useState(0);
  const indexRef = useRef(0);
  const introRef = useRef(true);
  const menuOpenRef = useRef(false);
  const dragRef = useRef({ active: false, pointer: -1, startX: 0, startY: 0, startT: 0, moved: false, dy: 0 });
  const prefersReduce = useReducedMotion();
  reduceMotion = !!prefersReduce;
  const last = SLIDES.length - 1;
  const slide = SLIDES[index];
  indexRef.current = index;
  introRef.current = intro;
  menuOpenRef.current = menuOpen;

  const paint = useCallback((tone: Tone, withMotion: boolean) => {
    const ground = groundRef.current;
    if (!ground) return;
    const next = toneColor(tone);
    if (!withMotion || reduceMotion) {
      ground.style.transition = "none";
      ground.style.backgroundColor = next;
      return;
    }
    ground.style.transition = `background-color ${headerTravel.duration}s cubic-bezier(${headerTravel.ease.join(", ")})`;
    void ground.offsetWidth;
    ground.style.backgroundColor = next;
  }, []);

  const settle = useCallback((next: number) => {
    const value = Math.min(last, Math.max(0, next));
    const from = indexRef.current;
    if (value === from) {
      setMenuOpen(false);
      paint(SLIDES[from].tone, true);
      return;
    }
    const sign = value > from ? 1 : -1;
    setDir(sign);
    setTurn((count) => sign * (Math.abs(count) + 1));
    indexRef.current = value;
    setIndex(value);
    setMenuOpen(false);
    paint(SLIDES[value].tone, true);
  }, [last, paint]);

  const go = useCallback((next: number) => {
    if (pricingHref && next > last) {
      window.location.assign(pricingHref);
      return;
    }
    settle(next);
  }, [pricingHref, last, settle]);

  const openPricing = useCallback((event: ReactMouseEvent<HTMLAnchorElement>) => {
    if (!pricingHref) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    window.location.assign(pricingHref);
  }, [pricingHref]);

  const onPointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (menuOpenRef.current) {
      setMenuOpen(false);
      return;
    }
    if (introRef.current || event.pointerType === "touch") return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if ((event.target as HTMLElement).closest("button, a")) return;
    dragRef.current = {
      active: true,
      pointer: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startT: performance.now(),
      moved: false,
      dy: 0,
    };
  }, []);

  const onPointerMove = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (event.pointerType === "touch" || !drag.active || event.pointerId !== drag.pointer) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved) {
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) {
        drag.active = false;
        return;
      }
      if (Math.abs(dy) < 8) return;
      drag.moved = true;
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        /* iOS Safari can refuse capture; the drag still tracks on the frame. */
      }
    }
    drag.dy = dy;
    const ground = groundRef.current;
    const height = frameRef.current?.clientHeight || 1;
    if (!ground) return;
    const from = indexRef.current;
    const sign = dy < 0 ? 1 : -1;
    const neighbor = from + sign;
    ground.style.transition = "none";
    if (neighbor < 0 || neighbor > last) {
      ground.style.backgroundColor = toneColor(SLIDES[from].tone);
      return;
    }
    const amount = Math.min(1, Math.abs(dy) / (height * 0.5));
    ground.style.backgroundColor = mixTone(SLIDES[from].tone, SLIDES[neighbor].tone, amount);
  }, [last]);

  const onPointerUp = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (event.pointerType === "touch" || !drag.active || event.pointerId !== drag.pointer) return;
    drag.active = false;
    if (!drag.moved) return;
    const height = frameRef.current?.clientHeight || 1;
    const dy = drag.dy;
    const velocity = dy / Math.max(performance.now() - drag.startT, 1);
    let next = indexRef.current;
    if (dy <= -height * 0.16 || velocity <= -0.55) next += 1;
    else if (dy >= height * 0.16 || velocity >= 0.55) next -= 1;
    go(next);
  }, [go]);

  const onTouchStart = useCallback((event: ReactTouchEvent<HTMLDivElement>) => {
    if (menuOpenRef.current) {
      setMenuOpen(false);
      return;
    }
    if (introRef.current || event.touches.length !== 1) return;
    if ((event.target as HTMLElement).closest("button, a")) return;
    const touch = event.touches[0];
    dragRef.current = {
      active: true,
      pointer: -2,
      startX: touch.clientX,
      startY: touch.clientY,
      startT: performance.now(),
      moved: false,
      dy: 0,
    };
  }, []);

  const onTouchMove = useCallback((event: ReactTouchEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointer !== -2 || event.touches.length !== 1) return;
    const touch = event.touches[0];
    const dx = touch.clientX - drag.startX;
    const dy = touch.clientY - drag.startY;
    if (!drag.moved) {
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) {
        drag.active = false;
        return;
      }
      if (Math.abs(dy) < 8) return;
      drag.moved = true;
    }
    drag.dy = dy;
    const ground = groundRef.current;
    const height = frameRef.current?.clientHeight || 1;
    if (!ground) return;
    const from = indexRef.current;
    const sign = dy < 0 ? 1 : -1;
    const neighbor = from + sign;
    ground.style.transition = "none";
    if (neighbor < 0 || neighbor > last) {
      ground.style.backgroundColor = toneColor(SLIDES[from].tone);
      return;
    }
    const amount = Math.min(1, Math.abs(dy) / (height * 0.5));
    ground.style.backgroundColor = mixTone(SLIDES[from].tone, SLIDES[neighbor].tone, amount);
  }, [last]);

  const onTouchEnd = useCallback(() => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointer !== -2) return;
    drag.active = false;
    if (!drag.moved) return;
    const height = frameRef.current?.clientHeight || 1;
    const dy = drag.dy;
    const velocity = dy / Math.max(performance.now() - drag.startT, 1);
    let next = indexRef.current;
    if (dy <= -height * 0.16 || velocity <= -0.55) next += 1;
    else if (dy >= height * 0.16 || velocity >= 0.55) next -= 1;
    go(next);
  }, [go]);

  const endFilm = useCallback(() => {
    if (ended.current) return;
    ended.current = true;
    const film = filmRef.current;
    const video = videoRef.current;
    video?.pause();
    if (film && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      film.style.transition = "none";
    }
    setIntro(false);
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

  useEffect(() => {
    const mark = markRef.current;
    if (!turn || !mark) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const easing = `cubic-bezier(${chromeSnap.ease.join(", ")})`;
    const direction = turn > 0 ? 1 : -1;
    mark.querySelectorAll("img").forEach((image) => {
      image.getAnimations().forEach((animation) => animation.cancel());
      image.animate(
        [{ transform: "rotate(0turn)" }, { transform: `rotate(${direction * 0.25}turn)` }],
        { duration: 480, easing, fill: "none" },
      );
    });
  }, [turn]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (intro) return;
      if (event.key === "Escape" && menuOpen) {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("button, a")) return;
      if (menuOpen) return;
      if (event.key === "ArrowRight" || event.key === "ArrowDown" || event.key === " ") {
        event.preventDefault();
        go(index + 1);
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        settle(index - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, settle, index, intro, menuOpen]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let locked = false;
    const onWheel = (event: WheelEvent) => {
      if (introRef.current || menuOpenRef.current || Math.abs(event.deltaY) <= Math.abs(event.deltaX) || Math.abs(event.deltaY) < 16) return;
      event.preventDefault();
      if (locked) return;
      locked = true;
      window.setTimeout(() => {
        locked = false;
      }, headerTravel.duration * 1000 + 40);
      go(indexRef.current + (event.deltaY > 0 ? 1 : -1));
    };
    frame.addEventListener("wheel", onWheel, { passive: false });
    return () => frame.removeEventListener("wheel", onWheel);
  }, [go]);

  return (
    <section
      className={`ritrova ritrova--${slide.tone}${intro ? "" : " ritrova--open"}`}
      style={{
        "--ritrova-travel": `${headerTravel.duration}s`,
        "--ritrova-ease": `cubic-bezier(${headerTravel.ease.join(", ")})`,
      } as CSSProperties}
      aria-roledescription="presentation"
      aria-label="Ritrova"
    >
      <noscript>
        <style>{`.ritrova-film{display:none}.ritrova__sheet{transform:none}`}</style>
      </noscript>
      <div ref={filmRef} className="ritrova-film" aria-hidden={intro ? undefined : true}>
        <video
          ref={videoRef}
          className="ritrova-film__video"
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
      <div className="ritrova__sheet">
        <div ref={groundRef} className="ritrova__ground" />
        <div
          ref={frameRef}
          className="ritrova__frame"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          onTouchCancel={onTouchEnd}
        >
          <div className="ritrova__story">
            <AnimatePresence initial={false} mode="wait" custom={dir}>
              <motion.div
                key={slide.id}
                className={`ritrova__page ritrova__page--${slide.tone}`}
                custom={dir}
                variants={storyVariants}
                initial="enter"
                animate="show"
                exit="exit"
              >
                <p className="ritrova__count">
                  {String(index + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}
                </p>
                <div className={`ritrova__stage${slide.id === "audiences" || slide.id === "windfall" || slide.id === "after" ? " ritrova__stage--clear" : ""}`}>
                  <SlideBody id={slide.id} />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          <RitrovaObject index={index} tone={slide.tone} />
          <nav
            className={`ritrova__nav${menuOpen ? " is-open" : ""}`}
            aria-label="Pages"
            style={{ "--index": index } as CSSProperties}
            onPointerDown={(event) => event.stopPropagation()}
            onTouchStart={(event) => event.stopPropagation()}
            onTouchMove={(event) => event.stopPropagation()}
            onTouchEnd={(event) => event.stopPropagation()}
          >
            <span className="ritrova__menu-mark" aria-hidden="true" />
            <button
              type="button"
              className="ritrova__menu-toggle"
              aria-expanded={menuOpen}
              aria-controls="ritrova-pages"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
            <div id="ritrova-pages" className="ritrova__menu-list">
              {SLIDES.map((page, pageIndex) => (
                <button
                  key={page.id}
                  type="button"
                  aria-current={pageIndex === index ? "true" : undefined}
                  onClick={() => settle(pageIndex)}
                >
                  {page.label}
                </button>
              ))}
              {pricingHref ? (
                <a href={pricingHref} onClick={openPricing}>
                  Pricing
                </a>
              ) : null}
            </div>
          </nav>
        </div>
        <div ref={markRef} className="ritrova__mark" aria-hidden="true">
          <img className={slide.tone === "paper" ? "is-on" : ""} src="/bloom-mark.svg" alt="" />
          <img className={slide.tone === "paper" ? "" : "is-on"} src="/brand/mark.svg" alt="" />
        </div>
      </div>
    </section>
  );
}

function SlideBody({ id }: { id: string }) {
  if (id === "line") return <Line />;
  if (id === "position") return <Position />;
  if (id === "midas") return <Midas />;
  if (id === "audiences") return <Audiences />;
  if (id === "start") return <Start />;
  if (id === "windfall") return <Windfall />;
  if (id === "after") return <After />;
  return <Materials />;
}

function Eyebrow({ children }: { children: string }) {
  return <p className="ritrova__eyebrow">{children}</p>;
}

function Line() {
  return (
    <>
      <Eyebrow>Ritrova</Eyebrow>
      <h1 className="ritrova__display">Modern Tax Recovery for Retail and Institutional Investors</h1>
      <p className="ritrova__deck">Always on tax recovery arbitrage.</p>
    </>
  );
}

function Position() {
  return (
    <>
      <Eyebrow>The position</Eyebrow>
      <h1>
        A superpower
        <br />
        Investors can own.
      </h1>
      <p>
        A competitor says call us and we will do it. The customer never owns the outcome.
        Ritrova is the tool they use themselves.
      </p>
      <p>
        Walk up, connect, and claim. The work runs in the background. What they feel is the
        arbitrage that stays on.
      </p>
    </>
  );
}

function Midas() {
  return (
    <>
      <Eyebrow>GlobeTax MIDAS</Eyebrow>
      <h1>
        The same recovery.
        <br />A product you use.
      </h1>
      <p>
        The recovery methods are the same. The difference is a product the customer uses, so
        the work feels like theirs.
      </p>
      <p>They can see the process the whole way, from the claim to the money.</p>
    </>
  );
}

function Audiences() {
  return (
    <>
      <Eyebrow>Who it is for</Eyebrow>
      <h1>
        One product.
        <br />
        Two ways in.
      </h1>
      <ul className="ritrova__pair">
        <li>
          <span>Retail</span>
          <p>Upload a document, click once, wait six months. The money is in their pocket.</p>
        </li>
        <li>
          <span>Institutional</span>
          <p>A system a firm can trust with large numbers. The windfall here is big.</p>
        </li>
      </ul>
    </>
  );
}

function Start() {
  return (
    <>
      <Eyebrow>Starting</Eyebrow>
      <h1>
        Quick to start.
        <br />
        Simple to connect.
      </h1>
      <p>
        Put a windfall number in front of them immediately, even if it moves later. On average,
        this much under management recovers this much.
      </p>
      <p>
        A balance is not enough. The product needs about three years of ledger. Fidelity, Schwab,
        and the others may need a direct path, or a statement the investor downloads.
      </p>
    </>
  );
}

function Windfall() {
  return (
    <>
      <Eyebrow>The first recovery</Eyebrow>
      <h1>The windfall wins them for life.</h1>
      <p>
        Find them one hundred thousand dollars. Then find them five hundred every quarter. Once
        they leave it on, that is where the lifetime value pays for itself.
      </p>
    </>
  );
}

function After() {
  return (
    <>
      <Eyebrow>After the windfall</Eyebrow>
      <h1>Then it stays on.</h1>
      <ul className="ritrova__list">
        <li>
          <span>The text</span>
          A monthly text. Dividends in, recovery expected. They never log in.
        </li>
        <li>
          <span>The path</span>
          How long it takes, where the money goes, and whether it is a bank, a brokerage, or a check.
        </li>
        <li>
          <span>The cash</span>
          Reinvest it in the asset it came from, or move it to a 401(k) or an IRA.
        </li>
      </ul>
    </>
  );
}

const DELIVERABLES = [
  ["Brand system", "From nothing. Tokens, social to product."],
  ["Web ecosystem", "The gateway for institutions and retail."],
  ["Simple and easy onboarding", "More technology, less interface, faster."],
  ["Headless and headed product", "A firm builds its own interface."],
  ["Lifecycle and comms", "The copilot for people on autopilot."],
] as const;

function Materials() {
  const [open, setOpen] = useState<number | null>(null);
  const [phone, setPhone] = useState(true);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const query = window.matchMedia("(max-width: 700px)");
    const sync = () => setPhone(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const placeCursor = (event: ReactPointerEvent<HTMLUListElement>) => {
    const el = cursorRef.current;
    if (!el || reduce) return;
    const button = (event.target as HTMLElement).closest("button");
    const hot = button instanceof HTMLButtonElement;
    el.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%) scale(${hot ? 1.75 : 1})`;
    el.classList.toggle("is-hot", hot);
    if (hot) {
      const rect = button.getBoundingClientRect();
      button.style.setProperty("--x", `${event.clientX - rect.left}px`);
    }
  };

  return (
    <>
      <ul
        className="ritrova__list ritrova__deliverables"
        onPointerDown={phone ? undefined : (event) => event.stopPropagation()}
        onPointerEnter={phone ? undefined : (event) => {
          cursorRef.current?.classList.add("is-on");
          placeCursor(event);
        }}
        onPointerMove={phone ? undefined : placeCursor}
        onPointerLeave={phone ? undefined : () => cursorRef.current?.classList.remove("is-on", "is-hot")}
      >
        {DELIVERABLES.map(([name, note], index) => {
          const on = open === index;
          return (
            <li key={name}>
              {phone ? (
                <div className="ritrova__deliverable-row">
                  <span className="ritrova__deliverable-name">{name}</span>
                  <span className="ritrova__deliverable-note">{note}</span>
                </div>
              ) : (
                <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : index)}>
                  <span className="ritrova__deliverable-name">{name}</span>
                  <span className="ritrova__deliverable-note">{note}</span>
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {reduce
        ? null
        : createPortal(<span ref={cursorRef} className="ritrova__cursor" aria-hidden="true" />, document.querySelector(".ritrova") ?? document.body)}
    </>
  );
}

