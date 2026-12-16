"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { chromeSnap, headerTravel } from "@/lib/motion";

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
  { id: "pricing", tone: "ink", label: "Pricing" },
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
          <nav
            className="ritrova__nav"
            aria-label="Pages"
            style={{ "--index": index } as CSSProperties}
            onPointerDown={(event) => event.stopPropagation()}
          >
            <span className="ritrova__menu-mark" aria-hidden="true" />
            {SLIDES.map((page, pageIndex) =>
              page.id === "pricing" && pageIndex === index && pricingHref ? (
                <a key={page.id} href={pricingHref} aria-current="page">
                  {page.label}
                </a>
              ) : (
                <button
                  key={page.id}
                  type="button"
                  aria-current={pageIndex === index ? "true" : undefined}
                  onClick={() => settle(pageIndex)}
                >
                  {page.label}
                </button>
              ),
            )}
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

const DELIVERABLES = [
  ["Brand system", "Built for agentic scale."],
  ["Web ecosystem", "The onboarding gateway for institutions and retail investors."],
  [
    "Simple and easy onboarding",
    "Account connectors, doc upload mechanics, and hook mechanics to deliver the windfall upfront.",
  ],
  [
    "Headless and headed product",
    "Remains fluid, conversational, and creates the platform for cross-selling opportunities in the future.",
  ],
  [
    "Lifecycle and comms",
    "Copilots for onboarding, drop off, account creation, windfall delivery, and a proactive customer lifecycle.",
  ],
] as const;

function Materials() {
  const [open, setOpen] = useState<number | null>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();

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
      <Eyebrow>The technical ecosystem</Eyebrow>
      <h1>Value in product execution</h1>
      <ul
        className="ritrova__list ritrova__deliverables"
        onPointerDown={(event) => event.stopPropagation()}
        onPointerEnter={(event) => {
          cursorRef.current?.classList.add("is-on");
          placeCursor(event);
        }}
        onPointerMove={placeCursor}
        onPointerLeave={() => cursorRef.current?.classList.remove("is-on", "is-hot")}
      >
        {DELIVERABLES.map(([name, note], index) => {
          const on = open === index;
          return (
            <li key={name}>
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : index)}>
                <span className="ritrova__deliverable-name">{name}</span>
                <span className="ritrova__deliverable-note">{note}</span>
              </button>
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
