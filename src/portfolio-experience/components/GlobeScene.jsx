import { Suspense, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls, useTexture } from "@react-three/drei";
import { AdditiveBlending, BackSide, Vector3 } from "three";
import earthTexture from "../assets/earth-muted.jpg";
import { LOCATIONS, PIN_COLORS } from "../data/locations";

const GLOBE_RADIUS = 1;
const AUTO_ROTATE_SPEED = 0.06; // radians per second
const REDUCED_MOTION =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const SCROLL_ROTATE_FACTOR = 0.0012; // radians per pixel scrolled

// lat/lon -> point on a sphere
function latLonToVec3(lat, lon, radius) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function TravelPin({ location, onHover, hovered }) {
  const pos = useMemo(
    () => latLonToVec3(location.lat, location.lon, GLOBE_RADIUS * 1.01),
    [location.lat, location.lon]
  );
  const color = PIN_COLORS[location.type];

  // Only the front-most hit counts, so pins behind the globe can't be hovered.
  const isFrontHit = (e) => e.intersections[0]?.object === e.object;

  return (
    <group position={pos}>
      <mesh>
        <sphereGeometry args={[hovered ? 0.018 : 0.011, 12, 12]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      {/* soft glow */}
      <mesh>
        <sphereGeometry args={[0.03, 12, 12]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={hovered ? 0.45 : 0.18}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      {/* larger invisible hit area so small pins are easy to hover */}
      <mesh
        name={`pin-${location.name}`}
        onPointerOver={(e) => {
          if (!isFrontHit(e)) return;
          e.stopPropagation();
          onHover(location.name);
        }}
        onPointerOut={() => onHover(null)}
      >
        <sphereGeometry args={[0.045, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {hovered && (
        <Html center distanceFactor={2.2} zIndexRange={[20, 10]} style={{ pointerEvents: "none" }}>
          <div className="globe-pin-label" role="tooltip">
            {location.name}
          </div>
        </Html>
      )}
    </group>
  );
}

// Thin fresnel rim around the globe
function Atmosphere() {
  const material = useMemo(
    () => ({
      uniforms: {},
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
          gl_FragColor = vec4(0.34, 0.82, 1.0, 1.0) * intensity;
        }
      `,
    }),
    []
  );

  return (
    <mesh scale={1.14}>
      <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
      <shaderMaterial
        args={[material]}
        side={BackSide}
        blending={AdditiveBlending}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

function Globe({ hoveredPin, onHoverPin }) {
  const groupRef = useRef();
  const autoRotation = useRef(0);
  const colorMap = useTexture(earthTexture);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    // Pause the idle spin while a pin is hovered so its label can be read.
    if (!hoveredPin && !REDUCED_MOTION) autoRotation.current += AUTO_ROTATE_SPEED * delta;
    const target = autoRotation.current + (REDUCED_MOTION ? 0 : window.scrollY * SCROLL_ROTATE_FACTOR);
    const current = groupRef.current.rotation.y;
    groupRef.current.rotation.y = current + (target - current) * Math.min(1, delta * 6);
  });

  return (
    // Start with the Americas and Europe facing the camera
    <group ref={groupRef} rotation={[0.35, -0.4, 0]}>
      <mesh name="globe">
        <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
        <meshStandardMaterial map={colorMap} roughness={0.9} metalness={0} />
      </mesh>
      {LOCATIONS.map((loc) => (
        <TravelPin
          key={loc.name}
          location={loc}
          hovered={hoveredPin === loc.name}
          onHover={onHoverPin}
        />
      ))}
    </group>
  );
}

// Plain dark sphere shown while the texture loads
function GlobePlaceholder() {
  return (
    <mesh>
      <sphereGeometry args={[GLOBE_RADIUS, 48, 48]} />
      <meshStandardMaterial color="#13233a" roughness={1} />
    </mesh>
  );
}

export default function GlobeScene({ interactive = true }) {
  const [hoveredPin, setHoveredPin] = useState(null);
  // Dragging the globe would swallow touch scrolling on phones, so only allow it with a mouse.
  const finePointer = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches,
    []
  );

  return (
    <Canvas
      camera={{ position: [0, 0, 2.8], fov: 45 }}
      dpr={[1, 2]}
      // Measure the frame without CSS transforms; GSAP scales the frame while scrolling.
      resize={{ offsetSize: true, scroll: false }}
      data-testid="globe-canvas"
      style={{ cursor: hoveredPin ? "pointer" : interactive && finePointer ? "grab" : "default" }}
    >
      <ambientLight intensity={1.6} />
      <directionalLight position={[0, 1.5, 5]} intensity={1.3} />
      <directionalLight position={[-5, -3, -5]} intensity={0.35} color="#56d0ff" />
      <Suspense fallback={<GlobePlaceholder />}>
        <Globe hoveredPin={hoveredPin} onHoverPin={setHoveredPin} />
      </Suspense>
      <Atmosphere />
      {interactive && finePointer && (
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          rotateSpeed={0.5}
          minPolarAngle={Math.PI * 0.2}
          maxPolarAngle={Math.PI * 0.8}
        />
      )}
    </Canvas>
  );
}
