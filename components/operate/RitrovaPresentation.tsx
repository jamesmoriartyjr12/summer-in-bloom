"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Tone = "paper" | "ink" | "orange";

const SLIDES: { id: string; tone: Tone }[] = [
  { id: "line", tone: "paper" },
  { id: "position", tone: "paper" },
  { id: "midas", tone: "ink" },
  { id: "audiences", tone: "paper" },
  { id: "start", tone: "paper" },
  { id: "windfall", tone: "orange" },
  { id: "after", tone: "paper" },
  { id: "materials", tone: "paper" },
  { id: "pricing", tone: "ink" },
];

/** Flower silhouette inside the 1920×1080 glyph film, measured on the finished frame. */
const MARK_W = 405 / 1920;
const MARK_H = 414 / 1080;
const OPEN = 1.22;
/** Source time when the flowers have taken the mark. Playback is faster than realtime. */
const CUT = 6.45;
const RATE = 3.8;

export function RitrovaPresentation({ pricingHref }: { pricingHref?: string }) {
  const [index, setIndex] = useState(0);
  const [intro, setIntro] = useState(true);
  const filmRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const cornerRef = useRef<HTMLSpanElement>(null);
  const dockedOnce = useRef(false);
  const last = SLIDES.length - 1;

  const go = useCallback((next: number) => {
    setIndex(Math.min(last, Math.max(0, next)));
  }, [last]);

  const placeFilm = useCallback((animate: boolean) => {
    const film = filmRef.current;
    const corner = cornerRef.current?.getBoundingClientRect();
    if (!film || !corner) return;
    const width = film.offsetWidth;
    const height = film.offsetHeight;
    const videoAR = 16 / 9;
    const boxAR = width / Math.max(height, 1);
    const frameW = (boxAR > videoAR ? width : height * videoAR) * OPEN;
    const frameH = frameW / videoAR;
    const markW = frameW * MARK_W;
    const markH = frameH * MARK_H;
    const scale = Math.min(corner.width / markW, corner.height / markH);
    const dx = corner.left + corner.width / 2 - width / 2;
    const dy = corner.top + corner.height / 2 - height / 2;
    const transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
    film.style.setProperty("--fw", `${frameW}px`);
    film.style.setProperty("--fh", `${frameH}px`);
    film.classList.add("ritrova-film--dock");
    if (!animate) {
      film.style.transition = "none";
      film.style.transform = transform;
      return;
    }
    film.style.transform = transform;
  }, []);

  const dockFilm = useCallback(() => {
    if (dockedOnce.current) return;
    dockedOnce.current = true;
    const video = videoRef.current;
    if (!filmRef.current || !video || !cornerRef.current) {
      setIntro(false);
      return;
    }
    video.pause();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    placeFilm(!reduce);
    setIntro(false);
  }, [placeFilm]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const preload = new Image();
    preload.src = "/brand/glyph-mask.png";

    const showFinished = () => {
      if (dockedOnce.current) return;
      const dock = () => dockFilm();
      if (video.readyState >= 1 && Math.abs(video.currentTime - CUT) < 0.05) {
        dock();
        return;
      }
      const seek = () => {
        video.addEventListener("seeked", dock, { once: true });
        video.currentTime = CUT;
      };
      if (video.readyState >= 1) seek();
      else video.addEventListener("loadedmetadata", seek, { once: true });
    };

    const onResize = () => {
      if (dockedOnce.current) placeFilm(false);
    };
    window.addEventListener("resize", onResize);

    if (reduce) {
      showFinished();
      return () => {
        window.removeEventListener("resize", onResize);
      };
    }

    video.playbackRate = RATE;
    let raf = 0;
    const watch = () => {
      if (video.currentTime >= CUT) {
        dockFilm();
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
      window.removeEventListener("resize", onResize);
    };
  }, [dockFilm, placeFilm]);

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

  const slide = SLIDES[index];

  return (
    <section
      className={`ritrova ritrova--${slide.tone}`}
      aria-roledescription="presentation"
      aria-label="Ritrova"
    >
      <div ref={filmRef} className="ritrova-film">
        <video
          ref={videoRef}
          className="ritrova-film__video"
          muted
          playsInline
          preload="auto"
          poster="/brand/glyph-poster.jpg"
          aria-label="Bloom glyph"
          onEnded={dockFilm}
        >
          <source src="/brand/bloom-glyph.mp4" type="video/mp4" />
        </video>
      </div>
      <span ref={cornerRef} className="ritrova__mark" aria-hidden="true" />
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
