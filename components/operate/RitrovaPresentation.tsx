"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { chromeSnap, headerTravel } from "@/lib/motion";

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

export function RitrovaPresentation({ pricingHref }: { pricingHref?: string }) {
  const [index, setIndex] = useState(0);
  const [intro, setIntro] = useState(true);
  const filmRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const markRef = useRef<HTMLImageElement>(null);
  const ended = useRef(false);
  const [turn, setTurn] = useState(0);
  const last = SLIDES.length - 1;
  const slide = SLIDES[index];

  const go = useCallback((next: number) => {
    const value = Math.min(last, Math.max(0, next));
    setIndex((current) => {
      if (value > current) setTurn((count) => count + 1);
      return value;
    });
  }, [last]);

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
    mark.getAnimations().forEach((animation) => animation.cancel());
    mark.animate(
      [{ transform: "rotate(0turn)" }, { transform: "rotate(0.25turn)" }],
      { duration: 480, easing, fill: "none" },
    );
  }, [turn]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (intro) return;
      if (event.key === "ArrowRight" || event.key === "ArrowDown" || event.key === " ") {
        event.preventDefault();
        go(index + 1);
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        go(index - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, intro]);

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
      <img
        ref={markRef}
        className="ritrova__mark"
        src={slide.tone === "paper" ? "/bloom-mark.svg" : "/brand/mark.svg"}
        alt=""
      />
      <p className="ritrova__count">
        {String(index + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}
      </p>
      <div className="ritrova__stage" key={slide.id} inert={intro ? true : undefined}>
        {slide.id === "line" ? <Line /> : null}
        {slide.id === "position" ? <Position /> : null}
        {slide.id === "midas" ? <Midas /> : null}
        {slide.id === "audiences" ? <Audiences /> : null}
        {slide.id === "start" ? <Start /> : null}
        {slide.id === "windfall" ? <Windfall /> : null}
        {slide.id === "after" ? <After /> : null}
        {slide.id === "materials" ? <Materials /> : null}
        {slide.id === "pricing" ? <Pricing href={pricingHref} /> : null}
      </div>
      <div className="ritrova__nav" inert={intro ? true : undefined}>
        <button type="button" onClick={() => go(index - 1)} disabled={index === 0}>
          Back
        </button>
        <ol className="ritrova__dots">
          {SLIDES.map((item, dot) => (
            <li key={item.id}>
              <button
                type="button"
                aria-label={`Page ${dot + 1}`}
                aria-current={dot === index ? "true" : undefined}
                onClick={() => go(dot)}
              />
            </li>
          ))}
        </ol>
        {index === last && pricingHref ? (
          <a href={pricingHref}>Pricing</a>
        ) : (
          <button type="button" onClick={() => go(index + 1)} disabled={index === last}>
            Next
          </button>
        )}
      </div>
      </div>
    </section>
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
