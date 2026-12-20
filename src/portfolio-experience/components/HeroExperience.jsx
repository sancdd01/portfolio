import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import GlobeScene from "./GlobeScene";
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
  const [interactive, setInteractive] = useState(true);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=300%",
          scrub: 1,
          pin: true,
          onUpdate: (self) => {
            setInteractive(self.progress === 0);
          },
        },
      });

      // Phase 1 (0–15%): fade out headshot, name, title
      tl.to([headshotRef.current, nameRef.current, titleRef.current], {
        opacity: 0,
        y: -50,
        duration: 0.15,
        stagger: 0.04,
      }, 0);

      // Phase 1 (0–20%): globe scales up large (zoom toward)
      tl.to(globeWrapRef.current, {
        scale: 2.2,
        x: 0,
        y: 0,
        duration: 0.2,
        ease: "power2.in",
      }, 0);

      // Phase 2 (20–30%): zoom back out to medium-small, still centered
      tl.to(globeWrapRef.current, {
        scale: 0.6,
        x: 0,
        y: 0,
        duration: 0.1,
        ease: "power2.out",
      }, 0.2);

      // Phase 3 (30–65%): elliptical sweep — far left → across center (bigger) → far right (smaller)
      tl.to(globeWrapRef.current, {
        scale: 0.55,
        duration: 0.35,
        ease: "none",
        motionPath: {
          path: [
            { x: 0,    y: 0   },   // center (small)
            { x: -380, y: 60  },   // far left
            { x: -160, y: 140 },   // sweeping forward/down
            { x: 0,    y: 100 },   // center of screen — closest point
            { x: 200,  y: 60  },   // sweeping right
            { x: 380,  y: 0   },   // far right
          ],
          curviness: 1.8,
        },
      }, 0.3);

      // mid-arc scale bump at center sweep (closest feel)
      tl.to(globeWrapRef.current, {
        scale: 0.85,
        duration: 0.08,
        ease: "power1.inOut",
        yoyo: true,
        repeat: 1,
      }, 0.46);

      // Phase 4 (65–80%): come forward to final resting position on right
      tl.to(globeWrapRef.current, {
        scale: 0.75,
        x: 280,
        y: 0,
        duration: 0.15,
        ease: "power2.out",
      }, 0.65);

      // Phase 5 (80–100%): about text fades in on the left
      tl.fromTo(aboutRef.current,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.2 },
        0.8
      );
    }, sectionRef);

    return () => ctx.revert();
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
        <GlobeScene interactive={interactive} />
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
      <div className="hero-experience__scroll">
        <span className="hero-experience__scroll-line"></span>
        <span>Scroll to explore</span>
      </div>
    </section>
  );
}
