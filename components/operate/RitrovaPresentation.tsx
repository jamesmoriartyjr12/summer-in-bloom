"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { chromeSnap, headerTravel } from "@/lib/motion";

/** Hero slide snap from design/MOTION.md. The curve is the header travel, which does not overshoot. */
const SCENE = 0.48;
/** The leaving page finishes before the next one starts, so the two never share the ground. */
const LEAVE = 0.28;
/** Enter travel cap from design/MOTION.md. */
const TRAVEL = 16;

type Tone = "paper" | "ink" | "orange";

const SLIDES: { id: string; tone: Tone }[] = [
  { id: "line", tone: "orange" },
  { id: "position", tone: "paper" },
  { id: "midas", tone: "ink" },
  { id: "audiences", tone: "paper" },
  { id: "start", tone: "paper" },
  { id: "windfall", tone: "orange" },
  { id: "after", tone: "paper" },
  { id: "materials", tone: "paper" },
  { id: "pricing", tone: "ink" },
];

/** Source time when the flowers have taken the mark. Playback is faster than realtime. */
const CUT = 6.45;
const RATE = 3.8;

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

export function RitrovaPresentation({ pricingHref }: { pricingHref?: string }) {
  const [index, setIndex] = useState(0);
  const [intro, setIntro] = useState(true);
  const [dir, setDir] = useState(1);
  const filmRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const groundRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const ended = useRef(false);
  const [turn, setTurn] = useState(0);
  const indexRef = useRef(0);
  const introRef = useRef(true);
  const dragRef = useRef({ active: false, pointer: -1, startX: 0, startY: 0, startT: 0, moved: false, dy: 0 });
  const prefersReduce = useReducedMotion();
  reduceMotion = !!prefersReduce;
  const last = SLIDES.length - 1;
  const slide = SLIDES[index];
  indexRef.current = index;
  introRef.current = intro;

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
      paint(SLIDES[from].tone, true);
      return;
    }
    const sign = value > from ? 1 : -1;
    setDir(sign);
    setTurn((count) => sign * (Math.abs(count) + 1));
    indexRef.current = value;
    setIndex(value);
    paint(SLIDES[value].tone, true);
  }, [last, paint]);

  const onPointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (introRef.current || event.button !== 0) return;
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
    if (!drag.active || event.pointerId !== drag.pointer) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved) {
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) {
        drag.active = false;
        return;
      }
      if (Math.abs(dy) < 8) return;
      drag.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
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
    if (!drag.active || event.pointerId !== drag.pointer) return;
    drag.active = false;
    if (!drag.moved) return;
    const height = frameRef.current?.clientHeight || 1;
    const dy = drag.dy;
    const velocity = dy / Math.max(performance.now() - drag.startT, 1);
    let next = indexRef.current;
    if (dy <= -height * 0.16 || velocity <= -0.55) next += 1;
    else if (dy >= height * 0.16 || velocity >= 0.55) next -= 1;
    settle(next);
  }, [settle]);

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
    const video = videoRef.current;
    if (!video) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const showFinished = () => {
      if (ended.current) return;
      const finish = () => endFilm();
      if (video.readyState >= 1 && Math.abs(video.currentTime - CUT) < 0.05) {
        finish();
        return;
      }
      const seek = () => {
        video.addEventListener("seeked", finish, { once: true });
        video.currentTime = CUT;
      };
      if (video.readyState >= 1) seek();
      else video.addEventListener("loadedmetadata", seek, { once: true });
    };

    if (reduce) {
      endFilm();
      return;
    }

    video.playbackRate = RATE;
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
        raf = requestAnimationFrame(watch);
      }).catch(showFinished);
    };
    if (video.readyState >= 2) start();
    else video.addEventListener("canplay", start, { once: true });
    const timer = window.setTimeout(showFinished, 2600);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      video.removeEventListener("canplay", start);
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
      if (event.key === "ArrowRight" || event.key === "ArrowDown" || event.key === " ") {
        event.preventDefault();
        settle(index + 1);
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        settle(index - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [settle, index, intro]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let locked = false;
    const onWheel = (event: WheelEvent) => {
      if (introRef.current || Math.abs(event.deltaY) <= Math.abs(event.deltaX) || Math.abs(event.deltaY) < 16) return;
      event.preventDefault();
      if (locked) return;
      locked = true;
      window.setTimeout(() => {
        locked = false;
      }, headerTravel.duration * 1000 + 40);
      settle(indexRef.current + (event.deltaY > 0 ? 1 : -1));
    };
    frame.addEventListener("wheel", onWheel, { passive: false });
    return () => frame.removeEventListener("wheel", onWheel);
  }, [settle]);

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
      <div ref={filmRef} className="ritrova-film" aria-hidden={intro ? undefined : true}>
        <video
          ref={videoRef}
          className="ritrova-film__video"
          muted
          playsInline
          preload="auto"
          poster="/brand/glyph-poster.jpg"
          aria-label="Bloom glyph"
          onEnded={endFilm}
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
                <div className="ritrova__stage">
                  <SlideBody id={slide.id} pricingHref={pricingHref} />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="ritrova__nav" onPointerDown={(event) => event.stopPropagation()}>
            <button type="button" className="ritrova__step" aria-label="Back" onClick={() => settle(index - 1)} disabled={index === 0}>
              <Chevron dir="left" />
            </button>
            <ol className="ritrova__dots" style={{ "--pages": SLIDES.length, "--index": index } as CSSProperties}>
              {SLIDES.map((page, pageIndex) => (
                <li key={page.id}>
                  <button
                    type="button"
                    aria-label={`Page ${pageIndex + 1}`}
                    aria-current={pageIndex === index ? "true" : undefined}
                    onClick={() => settle(pageIndex)}
                  />
                </li>
              ))}
            </ol>
            {index === last && pricingHref ? (
              <a href={pricingHref}>Pricing</a>
            ) : (
              <button type="button" className="ritrova__step" aria-label="Next" onClick={() => settle(index + 1)} disabled={index === last}>
                <Chevron dir="right" />
              </button>
            )}
          </div>
        </div>
        <div ref={markRef} className="ritrova__mark" aria-hidden="true">
          <img className={slide.tone === "paper" ? "is-on" : ""} src="/bloom-mark.svg" alt="" />
          <img className={slide.tone === "paper" ? "" : "is-on"} src="/brand/mark.svg" alt="" />
        </div>
      </div>
    </section>
  );
}

function SlideBody({ id, pricingHref }: { id: string; pricingHref?: string }) {
  if (id === "line") return <Line />;
  if (id === "position") return <Position />;
  if (id === "midas") return <Midas />;
  if (id === "audiences") return <Audiences />;
  if (id === "start") return <Start />;
  if (id === "windfall") return <Windfall />;
  if (id === "after") return <After />;
  if (id === "materials") return <Materials />;
  return <Pricing href={pricingHref} />;
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path
        d={dir === "left" ? "M9 2.5 L4 7 L9 11.5" : "M5 2.5 L10 7 L5 11.5"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
      />
    </svg>
  );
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
      <h1>A superpower you turn on.</h1>
      <p>
        Walk up, connect, and claim. The investor owns the outcome. The work can run in the
        background. What they feel is a product that stays on.
      </p>
    </>
  );
}

function Midas() {
  return (
    <>
      <Eyebrow>GlobeTax MIDAS</Eyebrow>
      <h1>The same recovery. A product you use.</h1>
      <p>
        MIDAS recovers over-withheld tax through relief at source, quick refund, and reclaim.
        Relationship managers and powers of attorney do the work, then a portal shows what came back.
      </p>
      <p>
        Ritrova is that recovery as something an investor turns on. Easier. Technologically forward.
        For a savvy retail investor and an institution.
      </p>
    </>
  );
}

function Audiences() {
  return (
    <>
      <Eyebrow>Who it is for</Eyebrow>
      <h1>One product. Two ways in.</h1>
      <ul className="ritrova__pair">
        <li>
          <span>Retail</span>
          <p>What you get back, and how little you have to do.</p>
        </li>
        <li>
          <span>Institutional</span>
          <p>A system that can hold large numbers, and that a firm can trust.</p>
        </li>
      </ul>
    </>
  );
}

function Start() {
  return (
    <>
      <Eyebrow>Starting</Eyebrow>
      <h1>Quick to start. Simple to connect.</h1>
      <p>
        Onboarding finishes fast. It connects to the systems an investor already uses. The claim is
        the action.
      </p>
    </>
  );
}

function Windfall() {
  return (
    <>
      <Eyebrow>The first recovery</Eyebrow>
      <h1>The windfall wins them for life.</h1>
      <p>What arrived. What it means. What happens next. This is the moment they leave it on.</p>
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
          <span>Delivery</span>
          The money, returned.
        </li>
        <li>
          <span>The portfolio</span>
          The ongoing work, connected.
        </li>
        <li>
          <span>Briefings</span>
          Expected windfalls, in time to plan.
        </li>
      </ul>
    </>
  );
}

function Materials() {
  return (
    <>
      <Eyebrow>What goes to market</Eyebrow>
      <h1>The brand is nailed first.</h1>
      <p>The site can start small. It is a full workup of this position.</p>
      <ul className="ritrova__list">
        <li>The line, and a brand that feels like a product.</li>
        <li>A site with a retail door and an institutional door.</li>
        <li>Onboarding a person can finish, connected to the systems they use.</li>
        <li>The windfall, designed as an experience.</li>
        <li>Briefings tied to the portfolio.</li>
        <li>A January announcement, and a note to send after a call.</li>
      </ul>
    </>
  );
}

function Pricing({ href }: { href?: string }) {
  return (
    <>
      <Eyebrow>Next</Eyebrow>
      <h1>The pricing follows.</h1>
      {href ? (
        <a className="ritrova__go" href={href}>
          Open the pricing
        </a>
      ) : (
        <p>The pricing sheet is the page after this one.</p>
      )}
    </>
  );
}
