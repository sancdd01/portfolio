import { Suspense, lazy, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const KC10Scene = lazy(() => import("./KC10Scene"));

export default function KC10Flyover() {
  const sectionRef = useRef(null);
  const captionRef = useRef(null);
  const progress = useRef(0);
  const [near, setNear] = useState(false);

  // Only load the model and start WebGL once the section is about a screen away.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !("IntersectionObserver" in window)) {
      setNear(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "100% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      // No scroll-linked flight: show the plane parked mid-screen.
      progress.current = 0.5;
      return undefined;
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=150%",
          scrub: true,
          pin: true,
          onUpdate: (self) => {
            progress.current = self.progress;
          },
        },
      });
      tl.fromTo(captionRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3 }, 0.25);
      tl.to(captionRef.current, { opacity: 0, y: -30, duration: 0.2 }, 0.8);
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section className="kc10-flyover" ref={sectionRef} aria-label="KC-10 flyover">
      <div className="kc10-flyover__canvas" data-testid="kc10-canvas">
        {near && (
          <Suspense fallback={null}>
            <KC10Scene progress={progress} />
          </Suspense>
        )}
      </div>

      <div ref={captionRef} className="kc10-flyover__caption">
        <p className="kc10-flyover__eyebrow">Before code</p>
        <p className="kc10-flyover__text">
          I kept aircraft like the KC-10 flying in the Air Force. Now I bring the same discipline to
          software.
        </p>
      </div>

      <p className="kc10-flyover__credit">
        Model:{" "}
        <a
          href="https://sketchfab.com/3d-models/mcdonnell-douglas-kc-10-extender-3c45810c6a0c453c80bcf4b126abc493"
          target="_blank"
          rel="noreferrer"
        >
          McDonnell Douglas KC-10 Extender
        </a>{" "}
        by Muhamad Mirza Arrafi,{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
          CC BY 4.0
        </a>
        , modified (landing gear removed)
      </p>
    </section>
  );
}
