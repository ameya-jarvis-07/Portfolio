import React, { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import LineWaves from "./LineWaves";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const letters = [
  { letter: "J", direction: "top" },
  { letter: "A", direction: "bottom" },
  { letter: "R", direction: "top" },
  { letter: "V", direction: "bottom" },
  { letter: "I", direction: "top" },
  { letter: "S", direction: "bottom" },
];

function App() {
  const stage = useRef(null);
  const [theme, setTheme] = useState(() =>
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(".intro, .shutter", { autoAlpha: 0 });
        return;
      }

      const entrance = gsap.timeline({ delay: 0.3 });

      entrance
        .from(".letter--top", {
          yPercent: -115,
          autoAlpha: 0,
          duration: 1.15,
          stagger: 0.1,
          ease: "power4.out",
        })
        .from(
          ".letter--bottom",
          {
            yPercent: 115,
            autoAlpha: 0,
            duration: 1.15,
            stagger: 0.1,
            ease: "power4.out",
          },
          "<",
        )
        .from(
          ".intro__note, .intro__scroll",
          { autoAlpha: 0, duration: 0.7, stagger: 0.12 },
          "-=0.45",
        );

      const reveal = gsap.timeline({
        scrollTrigger: {
          trigger: stage.current,
          start: "top top",
          end: "+=110%",
          scrub: 0.35,
          pin: true,
          anticipatePin: 1,
        },
      });

      reveal
        .fromTo(
          ".letter--top",
          { yPercent: 0 },
          { yPercent: -500, ease: "none", immediateRender: false },
          0,
        )
        .fromTo(
          ".letter--bottom",
          { yPercent: 0 },
          { yPercent: 500, ease: "none", immediateRender: false },
          0,
        )
        .to(".shutter--top", { yPercent: -100, ease: "none" }, 0.12)
        .to(".shutter--bottom", { yPercent: 100, ease: "none" }, 0.12)
        .to(
          ".intro__meta, .intro__note, .intro__scroll",
          { autoAlpha: 0, ease: "none" },
          0,
        );
    },
    { scope: stage },
  );

  return (
    <main>
      <section className="stage" ref={stage} aria-label="Jarvis portfolio intro">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__grain" aria-hidden="true" />
          <LineWaves
            className="hero__line-waves"
            color1={theme === "dark" ? "#048050" : "#024028"}
            color2={theme === "dark" ? "#1dbf81" : "#048050"}
            color3={theme === "dark" ? "#e1e8e5" : "#000000"}
            lightMode={theme === "light"}
            opacity={0.75}
          />
          <header className="hero__nav">
            <a className="hero__brand" href="#top" aria-label="Jarvis home">
              J<span>.</span>
            </a>
            <span className="hero__nav-label">Independent digital portfolio</span>
            <div className="hero__nav-actions">
              <button
                className="hero__theme-toggle"
                type="button"
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                onClick={() =>
                  setTheme((currentTheme) =>
                    currentTheme === "dark" ? "light" : "dark",
                  )
                }
              >
                <span aria-hidden="true">{theme === "dark" ? "☼" : "☾"}</span>
                <span>{theme === "dark" ? "Dark" : "Light"}</span>
              </button>
              <a className="hero__contact" href="#about">
                More soon <span aria-hidden="true">↗</span>
              </a>
            </div>
          </header>

          <div className="hero__content" id="top">
            <p className="eyebrow"><span /> Portfolio / 2026</p>
            <h1 id="hero-title">
              Ideas into
              <br />
              <span>experiences.</span>
            </h1>
            <div className="hero__foot">
              <p>
                A collection of digital things, made with intention
                <br className="desktop-break" /> and a little bit of curiosity.
              </p>
              <a className="hero__explore" href="#about">
                <span>Scroll to explore</span>
                <span className="hero__arrow" aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
          <div className="hero__index" aria-hidden="true">01 — 04</div>
        </section>

        <div className="shutter shutter--top" aria-hidden="true" />
        <div className="shutter shutter--bottom" aria-hidden="true" />

        <section className="intro" aria-label="Jarvis">
          <div className="intro__meta intro__meta--left">JARVIS</div>
          <div className="word word--brand" aria-label="JARVIS">
            {letters.map(({ letter, direction }, index) => (
              <span
                className={`letter letter--${direction}`}
                key={letter}
                style={{ "--i": index }}
              >
                {letter}
              </span>
            ))}
          </div>
          <div className="intro__meta intro__meta--right">CREATIVE PORTFOLIO</div>
          <p className="intro__note">A little something is coming into view.</p>
          <div className="intro__scroll">
            <span>Scroll to reveal</span>
            <span className="intro__scroll-mark" aria-hidden="true">↓</span>
          </div>
        </section>
      </section>

      <section className="afterword" id="about">
        <span className="eyebrow"><span /> Just getting started</span>
        <p>More soon.</p>
        <a href="#top">Back to the beginning ↑</a>
      </section>
    </main>
  );
}

export default App;
