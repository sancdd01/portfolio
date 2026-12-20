import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line, useGLTF } from "@react-three/drei";
import { Box3, Matrix4, Object3D, Vector3 } from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import kc10Url from "../assets/kc10.glb?url";

gsap.registerPlugin(ScrollTrigger);

// How much of the path the contrail covers, as a share of the whole flight
const TRAIL_LENGTH = 0.32;
const TRAIL_SAMPLES = 40;
// Rear of the two wing engines, in the model's own units (centred model, nose towards -Z)
const ENGINE_OFFSETS = [new Vector3(-9.5, -4.5, 4), new Vector3(9.5, -4.5, 4)];
const HEADING = 0.38; // radians: the plane angles slightly towards the viewer

// The flight path: p goes 0 -> 1 as the section scrolls past.
function poseAt(p, span, target) {
  const x = -span + 2 * span * p;
  const y = 0.45 * Math.sin(Math.PI * p) - 0.15;
  const z = -1.2 + 2.4 * p * Math.tan(HEADING);
  target.position.set(x, y, z);
  // nose along +X, yawed towards the camera, banking gently as it climbs then levels
  target.rotation.set(0, -Math.PI / 2 - HEADING, 0);
  target.rotateZ(0.18 * Math.cos(Math.PI * p));
  return target;
}

function Plane({ progress }) {
  const { scene } = useGLTF(kc10Url);
  const { viewport } = useThree();
  const groupRef = useRef(null);
  const trailRefs = [useRef(null), useRef(null)];
  const smooth = useRef(progress.current);

  // Centre the model on its bounding box and work out its length.
  const { model, length } = useMemo(() => {
    const clone = scene.clone(true);
    const box = new Box3().setFromObject(clone);
    const centre = box.getCenter(new Vector3());
    clone.position.sub(centre);
    return { model: clone, length: box.getSize(new Vector3()).z };
  }, [scene]);

  // Plane is about a third of the screen wide on desktop, a bit more on phones.
  const planeLength = Math.min(viewport.width * (viewport.width < 5 ? 0.85 : 0.4), 4.4);
  const scale = planeLength / length;
  const span = viewport.width / 2 + planeLength;

  const helper = useMemo(() => new Object3D(), []);
  const scratch = useMemo(() => ({ m: new Matrix4(), v: new Vector3() }), []);
  const initialPoints = useMemo(
    () => Array.from({ length: TRAIL_SAMPLES }, () => [0, 0, 0]),
    []
  );
  // contrail fades out towards its tail
  const trailColors = useMemo(
    () => Array.from({ length: TRAIL_SAMPLES }, (_, i) => [1, 1, 1, (i / (TRAIL_SAMPLES - 1)) ** 1.6 * 0.55]),
    []
  );

  useFrame((_, delta) => {
    // ease towards the scroll position so wheel steps don't look jerky
    smooth.current += (progress.current - smooth.current) * Math.min(1, delta * 6);
    const p = smooth.current;
    if (!groupRef.current) return;
    poseAt(p, span, groupRef.current);
    groupRef.current.scale.setScalar(scale);

    ENGINE_OFFSETS.forEach((offset, e) => {
      const line = trailRefs[e].current;
      if (!line) return;
      const pts = [];
      for (let i = 0; i < TRAIL_SAMPLES; i++) {
        const t = Math.max(0, p - TRAIL_LENGTH * (1 - i / (TRAIL_SAMPLES - 1)));
        poseAt(t, span, helper);
        helper.scale.setScalar(scale);
        helper.updateMatrix();
        scratch.v.copy(offset).applyMatrix4(scratch.m.copy(helper.matrix));
        pts.push(scratch.v.x, scratch.v.y, scratch.v.z);
      }
      line.geometry.setPositions(pts);
    });
  });

  return (
    <>
      {trailRefs.map((ref, i) => (
        <Line
          key={i}
          ref={ref}
          points={initialPoints}
          vertexColors={trailColors}
          lineWidth={2.5}
          transparent
          depthWrite={false}
        />
      ))}
      <group ref={groupRef}>
        <primitive object={model} />
      </group>
    </>
  );
}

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
          <Canvas
            camera={{ position: [0, 2.4, 10], fov: 35 }}
            dpr={[1, 2]}
            gl={{ antialias: true, alpha: true }}
            resize={{ offsetSize: true, scroll: false }}
          >
            <ambientLight intensity={1.4} />
            <directionalLight position={[4, 8, 6]} intensity={2} />
            <directionalLight position={[-6, -2, 4]} intensity={0.5} color="#9fc4ff" />
            <Suspense fallback={null}>
              <Plane progress={progress} />
            </Suspense>
          </Canvas>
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
