import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line, useGLTF } from "@react-three/drei";
import { Box3, Matrix4, Object3D, Vector3 } from "three";
import kc10Url from "../assets/kc10.glb?url";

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

// The WebGL part of the flyover, split into its own chunk so it only downloads near the section.
export default function KC10Scene({ progress }) {
  return (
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
  );
}
