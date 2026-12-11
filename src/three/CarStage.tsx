import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  OrbitControls,
} from "@react-three/drei";
import * as THREE from "three";
import type { BodyKey, Film } from "../data/catalog";
import { CAR_SPECS } from "./specs";
import { usePageVisible, useSafeReducedMotion } from "../lib/hooks";
import CarModel from "./CarModel";

function useOnScreen<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting && entry.intersectionRatio > 0.01),
      { threshold: [0, 0.01] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return { ref, onScreen };
}

const CAMERA: [number, number, number] = [4.55, 1.95, 5.25];

export interface CarStageProps {
  body: BodyKey;
  film: Film;
  frontVlt: number;
  sideVlt: number;
  rearVlt: number;
  paint: string;
  tinted?: boolean;
  className?: string;
}

export default function CarStage({
  body,
  film,
  frontVlt,
  sideVlt,
  rearVlt,
  paint,
  tinted = true,
  className = "stage-canvas",
}: CarStageProps) {
  const spec = CAR_SPECS[body];
  const fit = 4.25 / spec.L;
  const reduced = useSafeReducedMotion();
  const pageVisible = usePageVisible();
  const { ref, onScreen } = useOnScreen<HTMLDivElement>();
  const active = onScreen && pageVisible;

  return (
    <div ref={ref} className={className} aria-hidden="true">
      <Canvas
        shadows={false}
        dpr={[1, 1.65]}
        frameloop={active ? "always" : "never"}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ position: CAMERA, fov: 30, near: 0.2, far: 80 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.04;
        }}
      >
        <fog attach="fog" args={["#e9e3d4", 15, 36]} />
        <ambientLight intensity={0.52} />
        <directionalLight position={[4.5, 7.5, 4]} intensity={1.5} color="#fff6e4" />
        <directionalLight position={[-5, 3, -4]} intensity={1.1} color="#ef4a12" />
        <directionalLight position={[1, 2.4, -6]} intensity={0.7} color="#c9f24a" />

        <Suspense fallback={null}>
          <group scale={fit}>
            <CarModel
              body={body}
              film={film}
              frontVlt={frontVlt}
              sideVlt={sideVlt}
              rearVlt={rearVlt}
              paint={paint}
              tinted={tinted}
            />
          </group>

          {/* reflective studio floor */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.004, 0]}>
            <planeGeometry args={[70, 70]} />
            <MeshReflectorMaterial
              resolution={512}
              blur={[260, 90]}
              mixBlur={1.1}
              mixStrength={5.5}
              mirror={0.42}
              roughness={0.92}
              depthScale={1.15}
              minDepthThreshold={0.35}
              maxDepthThreshold={1.5}
              color="#e5dfcf"
              metalness={0.12}
            />
          </mesh>

          {/* turntable ring */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
            <ringGeometry args={[3.02, 3.06, 140]} />
            <meshBasicMaterial color="#8e8878" transparent opacity={0.5} side={THREE.DoubleSide} />
          </mesh>

          <ContactShadows
            key={body}
            position={[0, 0.01, 0]}
            scale={13}
            opacity={0.4}
            blur={2.7}
            far={4.4}
            resolution={512}
            frames={1}
            color="#37322a"
          />

          <Environment resolution={128} frames={1}>
            <Lightformer
              form="rect"
              intensity={3.4}
              color="#fff3d8"
              position={[0, 6, -2]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[14, 7, 1]}
            />
            <Lightformer
              form="rect"
              intensity={2.4}
              color="#ffd9c0"
              position={[-6, 2.4, 3]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[8, 4, 1]}
            />
            <Lightformer
              form="rect"
              intensity={1.5}
              color="#c9f24a"
              position={[6, 1.6, -4]}
              rotation={[0, -Math.PI / 2, 0]}
              scale={[6, 2.5, 1]}
            />
            <Lightformer
              form="ring"
              intensity={1.9}
              color="#ffffff"
              position={[2.5, 5, 4.5]}
              scale={[4, 4, 1]}
            />
          </Environment>
        </Suspense>

        <OrbitControls
          makeDefault
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.055}
          autoRotate={!reduced}
          autoRotateSpeed={0.55}
          rotateSpeed={0.7}
          target={[0, 0.68, 0]}
          minPolarAngle={0.55}
          maxPolarAngle={Math.PI / 2 - 0.07}
        />
      </Canvas>
    </div>
  );
}
