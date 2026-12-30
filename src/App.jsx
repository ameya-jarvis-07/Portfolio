import React, { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import emailjs from "@emailjs/browser";
import LineWaves from "./LineWaves";
import DotGrid from "./DotGrid";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const letters = [
  { letter: "J", direction: "top" },
  { letter: "A", direction: "bottom" },
  { letter: "R", direction: "top" },
  { letter: "V", direction: "bottom" },
  { letter: "I", direction: "top" },
  { letter: "S", direction: "bottom" },
];

const projectPagesData = [
  [
    {
      id: "cardioscan-ai",
      name: "CardioScan AI",
      description:
        "A machine-learning model estimates heart disease risk from clinical metrics. It is a project demo, not a medical diagnosis.",
      image: "/assets/projects/cardioscan-ai.png",
      imageAlt: "CardioScan AI interface for estimating heart disease risk",
      github: "https://github.com/ameya-jarvis-07/HeartDisease-ML-Model",
      live: "https://heart.ameyajarvis.qzz.io/",
    },
    {
      id: "student-performance",
      name: "StudentPerformance Model",
      description:
        "Predicts a student's final academic score from demographic and educational background factors using a trained machine-learning model.",
      image: "/assets/projects/student-performance.png",
      imageAlt: "Student Performance Predictor machine-learning interface",
      github:
        "https://github.com/ameya-jarvis-07/StudentPerformance-ML-Model",
    },
  ],
  [
    {
      id: "bizele",
      name: "Bizele",
      description:
        "A creator collaboration platform connecting brands with creators for paid partnerships, with AI-assisted campaign planning and creator matching.",
      image: "/assets/projects/bizele.png",
      imageAlt: "BizEle landing screen for choosing a creator or business account",
      live: "https://bizele.in",
    },
    {
      id: "atoe",
      name: "ATOE",
      description:
        "An editorial field guide to India's hospitality culture, with an interactive state map and carefully verified place stories.",
      image: "/assets/projects/atoe.png",
      imageAlt: "ATOE field guide homepage introducing India's hospitality culture",
      live: "https://atoesv.in",
    },
  ],
  [
    {
      id: "uno-gram",
      name: "Uno-Gram",
      description:
        "A photo-sharing social app with a personalized feed for posting photos, liking and commenting on posts, and viewing profiles.",
      image: "/assets/projects/uno-gram.png",
      imageAlt:
        "Uno-Gram feed showing photo posts, like and comment controls, and profile navigation",
      github: "https://github.com/ameya-jarvis-07/uno-gram",
      live: "https://uno-gram.vercel.app/",
    },
  ],
];

const contactLinks = [
  {
    label: "LinkedIn",
    href: "https://jarvis.linklee.in/linkedin",
    external: true,
  },
  { label: "Email", href: "mailto:ameyaramteke07.work@gmail.com" },
  {
    label: "GitHub",
    href: "https://github.com/ameya-jarvis-07",
    external: true,
  },
  { label: "LinkLee", href: "https://jarvis.linklee.in/", external: true },
];

function App() {
  const page = useRef(null);
  const stage = useRef(null);
  const projects = useRef(null);
  const projectTrack = useRef(null);
  const [contactStatus, setContactStatus] = useState("idle");
  const [theme, setTheme] = useState(() =>
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
  );
  const [nameDisplay, setNameDisplay] = useState({
    showJarvis: false,
    cycle: 0,
  });
  const { showJarvis, cycle } = nameDisplay;
  const emailjsServiceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const emailjsTemplateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const emailjsPublicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
  const emailjsConfigured = Boolean(
    emailjsServiceId && emailjsTemplateId && emailjsPublicKey,
  );
  const contactStatusMessage = {
    idle: emailjsConfigured
      ? "Your message will be sent using EmailJS."
      : "Contact form unavailable: add the required VITE_EMAILJS_* environment variables.",
    sending: "Sending your message...",
    success: "Message sent. Thanks for reaching out.",
    error: "Could not send your message. Please try again or email me directly.",
  }[contactStatus];

  const handleContactSubmit = async (event) => {
    event.preventDefault();
    if (!emailjsConfigured) {
      setContactStatus("error");
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const subject = String(formData.get("subject") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();

    setContactStatus("sending");
    try {
      await emailjs.send(
        emailjsServiceId,
        emailjsTemplateId,
        {
          title: subject,
          name,
          email,
          from_name: name,
          from_email: email,
          message,
        },
        { publicKey: emailjsPublicKey },
      );
      form.reset();
      setContactStatus("success");
    } catch (error) {
      console.error("EmailJS contact form submission failed:", error);
      setContactStatus("error");
    }
  };

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNameDisplay(({ showJarvis: showingJarvis, cycle: currentCycle }) => ({
        showJarvis: !showingJarvis,
        cycle: currentCycle + 1,
      }));
    }, 1500);

    return () => window.clearInterval(interval);
  }, []);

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

      const track = projectTrack.current;
      const gallery = projects.current;
      if (track && gallery && track.children.length > 1) {
        gsap.to(track, {
          x: () => -(track.scrollWidth - gallery.clientWidth),
          ease: "none",
          scrollTrigger: {
            trigger: gallery,
            start: "top top",
            end: () => `+=${track.scrollWidth - gallery.clientWidth}`,
            scrub: 0.8,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
      }
    },
    { scope: page },
  );

  return (
    <main ref={page}>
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
                About me <span aria-hidden="true">↗</span>
              </a>
            </div>
          </header>

          <div className="hero__content" id="top">
            <h1 id="hero-title">
              I am
              <br />
              <span
                key={cycle}
                className={`hero__name${cycle ? " hero__name--glitch" : ""}`}
                data-text={showJarvis ? "Jarvis" : "Ameya Ramteke"}
              >
                {showJarvis ? "Jarvis" : "Ameya Ramteke"}
              </span>
            </h1>
            <div className="hero__foot">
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

      <section className="about" id="about" aria-labelledby="about-title">
        <div className="about__topline">
          <span className="eyebrow"><span /> 02 / About</span>
          <span className="about__index">A little more about me</span>
        </div>
        <div className="about__content">
          <div className="about__headline">
            <p className="about__kicker">AI &amp; Data Science · Full-stack development</p>
            <h2 id="about-title">Applied AI,<br /><span>built end to end.</span></h2>
          </div>
          <div className="about__details">
            <p className="about__summary">
              I build intelligent products by bringing machine learning and
              computer vision together with full-stack engineering. As an AI
              &amp; Data Science undergraduate, I have hands-on experience
              developing APIs, ERP modules, and web applications.
            </p>
            <div className="about__actions">
              <a
                className="about__resume"
                href="/assets/RESUME.pdf"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View resume (opens in a new tab)"
              >
                View resume <span aria-hidden="true">↗</span>
              </a>
              <a className="about__next" href="#projects">
                <span>Explore selected projects</span>
                <span className="hero__arrow" aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
        </div>
        <span className="about__watermark" aria-hidden="true">ABOUT</span>
      </section>

      <section
        className="projects"
        id="projects"
        ref={projects}
        aria-label="Selected projects"
      >
        <div className="projects__track" ref={projectTrack}>
          {projectPagesData.map((projectPage, pageIndex) => (
            <article
              className="project-page"
              key={pageIndex}
              aria-label={`Project page ${String(pageIndex + 1).padStart(2, "0")}`}
            >
              <div className="project-page__topline">
                <span className="eyebrow"><span /> 03 / Projects</span>
                <span className="project-page__count">
                  {String(pageIndex + 1).padStart(2, "0")} /{" "}
                  {String(projectPagesData.length).padStart(2, "0")}
                </span>
              </div>
              <div
                className={`project-page__cards${projectPage.length === 1 ? " project-page__cards--single" : ""}`}
              >
                {projectPage.map((project) => (
                  <article
                    className="project-card"
                    key={project.id}
                    aria-labelledby={`${project.id}-title`}
                  >
                    <img
                      className="project-card__image"
                      src={project.image}
                      alt={project.imageAlt}
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="project-card__body">
                      <h2 id={`${project.id}-title`}>{project.name}</h2>
                      <p>{project.description}</p>
                      <div className="project-card__links">
                        {project.github && (
                          <a
                            href={project.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View ${project.name} source on GitHub (opens in a new tab)`}
                          >
                            GitHub <span aria-hidden="true">↗</span>
                          </a>
                        )}
                        {project.live && (
                          <a
                            href={project.live}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Visit the live ${project.name} project (opens in a new tab)`}
                          >
                            Live project <span aria-hidden="true">↗</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        className="contact"
        id="contact"
        aria-labelledby="contact-title"
      >
        <div className="contact__dot-grid" aria-hidden="true">
          <DotGrid
            baseColor={theme === "dark" ? "#048050" : "#024028"}
            activeColor={theme === "dark" ? "#1dbf81" : "#048050"}
            dotSize={4}
            gap={22}
            proximity={150}
            strength={0.8}
            bounce={0.4}
            tension={0.4}
            returnDuration={0.7}
            shockRadius={240}
            shockStrength={2}
            swell={0.5}
            stretch={0.35}
            glow={0.35}
            fade={0.3}
            opacity={0.72}
            mouseInteraction
            clickShock={false}
          />
        </div>
        <div className="contact__topline">
          <span className="eyebrow"><span /> 04 / Contact</span>
          <a className="contact__back-to-top" href="#top">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
        <div className="contact__content">
          <div className="contact__intro">
            <p className="contact__kicker">Have a project in mind?</p>
            <h2 id="contact-title">Let's make<br />something matter.</h2>
            <p className="contact__summary">
              Have an idea, project, or collaboration in mind? Send me a note
              and tell me what you're working on.
            </p>
            <div className="contact__socials">
              <h3>Find me online</h3>
              <p>Connect with me on these platforms.</p>
              <ul>
                {contactLinks.map(({ label, href, external }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noreferrer" : undefined}
                    >
                      <span>{label}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <form
            className="contact__form"
            onSubmit={handleContactSubmit}
            aria-busy={contactStatus === "sending"}
          >
            <div className="contact__fields">
              <label className="contact__field" htmlFor="contact-name">
                Name
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                />
              </label>
              <label className="contact__field" htmlFor="contact-email">
                Email
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                />
              </label>
              <label
                className="contact__field contact__field--full"
                htmlFor="contact-subject"
              >
                Subject
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  autoComplete="off"
                  required
                />
              </label>
              <label
                className="contact__field contact__field--full"
                htmlFor="contact-message"
              >
                Message
                <textarea
                  id="contact-message"
                  name="message"
                  rows="5"
                  required
                />
              </label>
            </div>
            <div className="contact__submit-row">
              <p
                id="contact-form-note"
                className={`contact__status contact__status--${contactStatus}`}
                role="status"
                aria-live="polite"
                aria-atomic="true"
              >
                <span className="contact__status-indicator" aria-hidden="true" />
                {contactStatusMessage}
              </p>
              <button
                type="submit"
                disabled={!emailjsConfigured || contactStatus === "sending"}
                aria-describedby="contact-form-note"
              >
                {contactStatus === "sending" ? "Sending..." : "Send message"}
                <span
                  className={
                    contactStatus === "sending"
                      ? "contact__button-indicator contact__button-indicator--loading"
                      : "contact__button-indicator"
                  }
                  aria-hidden="true"
                >
                  {contactStatus === "sending" ? "" : "↗"}
                </span>
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}

export default App;
