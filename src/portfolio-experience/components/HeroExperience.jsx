import { Suspense, lazy, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
// three.js is the heaviest dependency, so the globe loads in its own chunk after the text paints.
const GlobeScene = lazy(() => import("./GlobeScene"));
import pic from "../assets/headshot.webp";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const ABOUT_TEXT = `Welcome to my portfolio website! I'm Derrick, a dedicated software developer
with a background in aircraft mechanics and instruction in the Air Force. Currently completing
my degree in Computer Science, specializing in Java, I bring a unique blend of technical
expertise, military discipline, and meticulous attention to detail.`;

export default function HeroExperience() {
  const sectionRef = useRef(null);
  const globeWrapRef = useRef(null);
  const headshotRef = useRef(null);
  const nameRef = useRef(null);
  const titleRef = useRef(null);
  const aboutRef = useRef(null);
  const hintRef = useRef(null);
  const [interactive, setInteractive] = useState(true);

  useEffect(() => {
    let mm;

    const build = () => {
      mm = gsap.matchMedia(sectionRef);

      // Shared start: identity fades, globe zooms toward the viewer
      const intro = (tl) => {
        tl.to([headshotRef.current, nameRef.current, titleRef.current, hintRef.current], {
          opacity: 0,
          y: -50,
          duration: 0.15,
          stagger: 0.04,
        }, 0);
        tl.to(globeWrapRef.current, { scale: 2.2, x: 0, y: 0, duration: 0.2, ease: "power2.in" }, 0);
        tl.to(globeWrapRef.current, { scale: 0.6, x: 0, y: 0, duration: 0.1, ease: "power2.out" }, 0.2);
      };

      const makeTimeline = () =>
        gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "+=300%",
            scrub: 1,
            pin: true,
            onUpdate: (self) => setInteractive(self.progress === 0),
          },
        });

      // Reduced motion: no zoom or sweep. Cross-fade from the intro to About, with the globe
      // already sitting where the full timeline would leave it.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        const phone = window.innerWidth <= 768;
        const k = Math.min(window.innerWidth / 1440, 1.25);
        const tl = makeTimeline();
        tl.to([headshotRef.current, nameRef.current, titleRef.current, hintRef.current], {
          opacity: 0,
          duration: 0.3,
        }, 0);
        tl.to(globeWrapRef.current, { opacity: 0, duration: 0.2 }, 0.3);
        tl.set(globeWrapRef.current, phone
          ? { scale: 0.62, x: 0, y: -0.3 * window.innerHeight }
          : { scale: 0.75, x: 280 * k, y: 0 }, 0.5);
        tl.to(globeWrapRef.current, { opacity: 1, duration: 0.2 }, 0.5);
        tl.fromTo(aboutRef.current, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.6);
      });

      // Desktop and tablets: the arc from Derrick's original timeline, designed at 1440px wide
      // and scaled to the current viewport so the globe stays on screen.
      mm.add("(min-width: 769px) and (prefers-reduced-motion: no-preference)", () => {
        const k = Math.min(window.innerWidth / 1440, 1.25);
        const tl = makeTimeline();
        intro(tl);

        // Phase 3 (30–65%): sweep far left -> across centre -> far right
        tl.to(globeWrapRef.current, {
          scale: 0.55,
          duration: 0.35,
          ease: "none",
          motionPath: {
            path: [
              { x: 0, y: 0 },
              { x: -380 * k, y: 60 * k },
              { x: -160 * k, y: 140 * k },
              { x: 0, y: 100 * k },
              { x: 200 * k, y: 60 * k },
              { x: 380 * k, y: 0 },
            ],
            curviness: 1.8,
          },
        }, 0.3);

        // scale bump as it passes the centre
        tl.to(globeWrapRef.current, { scale: 0.85, duration: 0.08, ease: "power1.inOut", yoyo: true, repeat: 1 }, 0.46);

        // Phase 4 (65–80%): settle on the right
        tl.to(globeWrapRef.current, { scale: 0.75, x: 280 * k, y: 0, duration: 0.15, ease: "power2.out" }, 0.65);

        // Phase 5 (80–100%): About text fades in on the left
        tl.fromTo(aboutRef.current, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.2 }, 0.8);
      });

      // Phones: no room for a sideways arc, so the globe drifts down, swings and settles at the top
      mm.add("(max-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const h = window.innerHeight;
        const w = window.innerWidth;
        const tl = makeTimeline();
        intro(tl);

        tl.to(globeWrapRef.current, {
          scale: 0.6,
          duration: 0.35,
          ease: "none",
          motionPath: {
            path: [
              { x: 0, y: 0 },
              { x: -0.18 * w, y: 0.04 * h },
              { x: 0, y: 0.08 * h },
              { x: 0.18 * w, y: 0.02 * h },
              { x: 0, y: -0.12 * h },
            ],
            curviness: 1.5,
          },
        }, 0.3);

        // settle near the top, leaving the lower half for the About text
        tl.to(globeWrapRef.current, { scale: 0.62, x: 0, y: -0.3 * h, duration: 0.15, ease: "power2.out" }, 0.65);
        tl.fromTo(aboutRef.current, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.2 }, 0.8);
      });
    };

    build();

    // The offsets depend on the viewport, so rebuild after a resize settles.
    let timer;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        mm.revert();
        build();
        ScrollTrigger.refresh();
      }, 250);
    };
    window.addEventListener("resize", onResize);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      mm.revert();
    };
  }, []);

  return (
    <section className="hero-experience" ref={sectionRef}>
      {/* Headshot — left */}
      <img
        ref={headshotRef}
        src={pic}
        alt="Derrick Sanchez"
        className="hero-experience__headshot"
      />

      {/* Globe — center */}
      <div ref={globeWrapRef} className="hero-experience__globe-wrap">
        <Suspense fallback={<div className="globe-fallback" aria-hidden="true" />}>
          <GlobeScene interactive={interactive} />
        </Suspense>
      </div>

      {/* Name + Title — right */}
      <div className="hero-experience__identity">
        <p ref={titleRef} className="hero-experience__eyebrow">Software Engineer</p>
        <h1 ref={nameRef} className="hero-experience__title">Derrick<br />Sanchez</h1>
      </div>

      {/* About — appears on left after arc */}
      <div ref={aboutRef} className="hero-experience__about">
        <p className="hero-experience__about-label">About Me</p>
        <p className="hero-experience__about-text">{ABOUT_TEXT}</p>
      </div>

      {/* Scroll hint */}
      <div ref={hintRef} className="hero-experience__scroll">
        <span className="hero-experience__scroll-line"></span>
        <span>Scroll to explore</span>
      </div>
    </section>
  );
}
