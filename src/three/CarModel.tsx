import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { BodyKey, Film } from "../data/catalog";
import {
  CAR_SPECS,
  archRadiusFor,
  bodyGeometry,
  bodyWidthProfile,
  bodyBottomAt,
  canopyWidth,
  curvedGlassGeometry,
  roofWidth,
  vignetteColor,
} from "./specs";

const FILM_LOOK: Record<Film["key"], { tint: string; roughness: number; clearcoat: number; env: number; metalness: number; smoke: number }> = {
  polyester: { tint: "#6a4a2d", roughness: 0.16, clearcoat: 0.35, env: 0.7, metalness: 0.02, smoke: 0.2 },
  carbon: { tint: "#2a2a26", roughness: 0.1, clearcoat: 0.7, env: 1.0, metalness: 0.08, smoke: 0.38 },
  nanocarbon: { tint: "#141618", roughness: 0.07, clearcoat: 1.0, env: 1.35, metalness: 0.06, smoke: 0.52 },
  ceramic: { tint: "#0f2a24", roughness: 0.04, clearcoat: 1.2, env: 1.8, metalness: 0.03, smoke: 0.62 },
};

function useTintMaterial(vlt: number, film: Film, tinted: boolean) {
  const look = FILM_LOOK[film.key];
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(film.tone),
        transparent: true,
        opacity: vignetteColor(vlt),
        roughness: 0.06,
        metalness: 0.05,
        clearcoat: 0.9,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.2,
        side: THREE.DoubleSide,
        depthWrite: false,
        ior: 1.52,
        specularIntensity: 0.75,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const target = useRef({
    op: vignetteColor(vlt),
    color: new THREE.Color(film.tone),
    roughness: look.roughness,
    clearcoat: look.clearcoat,
    env: look.env,
    metalness: look.metalness,
  });

  useEffect(() => {
    const l = FILM_LOOK[film.key];
    if (!tinted) {
      target.current.op = 0.1;
      target.current.color.set("#d7e8e2");
      target.current.roughness = 0.05;
      target.current.clearcoat = 0.8;
      target.current.env = 1.1;
      target.current.metalness = 0.02;
      return;
    }
    const darkness = Math.min(1, Math.max(0, (70 - vlt) / 65));
    const privacyBoost = vlt <= 20 ? ((20 - vlt) / 15) * 0.08 : 0;
    target.current.op = Math.min(0.985, vignetteColor(vlt) + privacyBoost);
    const c = new THREE.Color(l.tint);
    c.lerp(new THREE.Color("#010101"), l.smoke * 0.45 + darkness * 0.35);
    target.current.color.copy(c);
    target.current.roughness = l.roughness;
    target.current.clearcoat = l.clearcoat;
    target.current.env = l.env;
    target.current.metalness = l.metalness;
  }, [vlt, film, tinted]);

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame((_, dt) => {
    const k = 1 - Math.exp(-9 * Math.min(dt, 0.1));
    mat.opacity = THREE.MathUtils.lerp(mat.opacity, target.current.op, k);
    mat.color.lerp(target.current.color, k);
    mat.roughness = THREE.MathUtils.lerp(mat.roughness, target.current.roughness, k);
    mat.clearcoat = THREE.MathUtils.lerp(mat.clearcoat, target.current.clearcoat, k);
    mat.envMapIntensity = THREE.MathUtils.lerp(mat.envMapIntensity, target.current.env, k);
    mat.metalness = THREE.MathUtils.lerp(mat.metalness, target.current.metalness, k);
  });

  return mat;
}

type Vec3 = [number, number, number];

/** Round metal tube between two points — pillars and mirror stalks. */
function Beam({
  a,
  b,
  radius,
  material,
  segments = 12,
}: {
  a: Vec3;
  b: Vec3;
  radius: number;
  material: THREE.Material;
  segments?: number;
}) {
  const { mid, quat, len } = useMemo(() => {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const dir = end.clone().sub(start);
    const length = Math.max(dir.length(), 1e-4);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.normalize(),
    );
    return {
      mid: start.add(end).multiplyScalar(0.5),
      quat: q,
      len: length,
    };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]);

  return (
    <mesh position={mid} quaternion={quat} material={material} castShadow>
      <cylinderGeometry args={[radius, radius, len, segments, 1]} />
    </mesh>
  );
}

function Wheel({
  x,
  z,
  r,
  side,
  tireMat,
  rimMat,
  barrelMat,
  brakeMat,
  caliperMat,
  chromeMat,
}: {
  x: number;
  z: number;
  r: number;
  side: 1 | -1;
  tireMat: THREE.Material;
  rimMat: THREE.Material;
  barrelMat: THREE.Material;
  brakeMat: THREE.Material;
  caliperMat: THREE.Material;
  chromeMat: THREE.Material;
}) {
  const tireGeo = useMemo(() => {
    const hw = r * 0.4;
    const profile = [
      [r * 0.6, -hw * 0.84],
      [r * 0.78, -hw],
      [r * 0.94, -hw * 0.9],
      [r * 0.996, -hw * 0.58],
      [r * 0.996, hw * 0.58],
      [r * 0.94, hw * 0.9],
      [r * 0.78, hw],
      [r * 0.6, hw * 0.84],
    ].map(([radius, y]) => new THREE.Vector2(radius, y));
    return new THREE.LatheGeometry(profile, 44);
  }, [r]);

  useEffect(() => () => tireGeo.dispose(), [tireGeo]);

  const faceY = side * r * 0.26;
  const spokes = 5;

  return (
    <group position={[x, r, side * z]} rotation={[Math.PI / 2, 0, 0]}>
      {/* tire with rounded shoulders */}
      <mesh geometry={tireGeo} material={tireMat} castShadow receiveShadow />

      {/* wheel barrel and brake disc */}
      <mesh material={barrelMat}>
        <cylinderGeometry args={[r * 0.64, r * 0.64, r * 0.36, 36, 1, true]} />
      </mesh>
      <mesh position={[0, -side * r * 0.12, 0]} material={tireMat}>
        <cylinderGeometry args={[r * 0.62, r * 0.62, 0.012, 36]} />
      </mesh>
      <mesh position={[0, side * r * 0.08, 0]} material={brakeMat}>
        <cylinderGeometry args={[r * 0.47, r * 0.47, 0.024, 36]} />
      </mesh>

      {/* caliper peeking through the spokes */}
      <RoundedBox
        args={[r * 0.2, 0.045, r * 0.1]}
        radius={0.012}
        smoothness={3}
        position={[r * 0.36, side * r * 0.11, -r * 0.3]}
        rotation={[0, 0.55, 0]}
        material={caliperMat}
      />

      {/* open rim barrel: the brake stays visible between the spokes */}
      <mesh position={[0, faceY, 0]} rotation={[-Math.PI / 2, 0, 0]} material={barrelMat}>
        <ringGeometry args={[r * 0.2, r * 0.62, 44]} />
      </mesh>

      {/* five tapered spokes */}
      {new Array(spokes).fill(0).map((_, i) => {
        const angle = (i * Math.PI * 2) / spokes;
        return (
          <RoundedBox
            key={`spoke-${i}`}
            args={[r * 0.5, 0.03, r * 0.085]}
            radius={0.012}
            smoothness={3}
            position={[Math.cos(angle) * r * 0.37, faceY + side * 0.012, Math.sin(angle) * r * 0.37]}
            rotation={[0, -angle, 0]}
            material={rimMat}
          />
        );
      })}

      {/* rim lip + hub */}
      <mesh position={[0, faceY + side * 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={rimMat}>
        <torusGeometry args={[r * 0.61, r * 0.028, 10, 44]} />
      </mesh>
      <mesh position={[0, faceY + side * 0.03, 0]} material={chromeMat}>
        <cylinderGeometry args={[r * 0.13, r * 0.13, 0.02, 24]} />
      </mesh>

      {/* lug nuts */}
      {new Array(5).fill(0).map((_, i) => {
        const angle = (i * Math.PI * 2) / 5 + Math.PI / 5;
        return (
          <mesh
            key={`lug-${i}`}
            position={[
              Math.cos(angle) * r * 0.2,
              faceY + side * 0.022,
              Math.sin(angle) * r * 0.2,
            ]}
            material={chromeMat}
          >
            <cylinderGeometry args={[r * 0.026, r * 0.026, 0.016, 10]} />
          </mesh>
        );
      })}
    </group>
  );
}

export interface CarModelProps {
  body: BodyKey;
  film: Film;
  frontVlt: number;
  sideVlt: number;
  rearVlt: number;
  paint: string;
  tinted?: boolean;
}

export default function CarModel({
  body,
  film,
  frontVlt,
  sideVlt,
  rearVlt,
  paint,
  tinted = true,
}: CarModelProps) {
  const spec = CAR_SPECS[body];
  const glassW = canopyWidth(spec);
  const roofW = roofWidth(spec);
  const archR = archRadiusFor(spec);

  const bodyGeo = useMemo(() => bodyGeometry(spec), [spec]);

  const windshieldGeo = useMemo(() => {
    // Narrower than the side glass so panels meet at the A-pillar instead of
    // crossing through each other (crossing transparent surfaces = seams).
    const wb = glassW - 0.22;
    const wt = roofW - 0.12;
    return curvedGlassGeometry({
      bl: [spec.cowl + 0.02, spec.belt + 0.02, -wb / 2],
      br: [spec.cowl + 0.02, spec.belt + 0.02, wb / 2],
      tl: [spec.wsTop + 0.03, spec.roof - 0.03, -wt / 2],
      tr: [spec.wsTop + 0.03, spec.roof - 0.03, wt / 2],
      bulge: [0.05, 0.018, 0],
      segmentsU: 18,
      segmentsV: 8,
    });
  }, [spec, glassW, roofW]);

  const rearGlassGeo = useMemo(() => {
    const wb = glassW - 0.18;
    const wt = roofW - 0.08;
    return curvedGlassGeometry({
      bl: [spec.rearBase - 0.06, spec.belt + 0.015, -wb / 2],
      br: [spec.rearBase - 0.06, spec.belt + 0.015, wb / 2],
      tl: [spec.roofRear - 0.045, spec.roof - 0.04, -wt / 2],
      tr: [spec.roofRear - 0.045, spec.roof - 0.04, wt / 2],
      bulge: [-0.055, 0.015, 0],
      segmentsU: 16,
      segmentsV: 8,
    });
  }, [spec, glassW, roofW]);

  const sideGlasses = useMemo(
    () =>
      ([1, -1] as const).map((side) => {
        // Side glass sits just inside the body skin. Front/rear edges taper
        // to the windshield/backlight width so panels meet at the pillars
        // instead of crossing (crossing transparent surfaces = visible seams).
        const zBottomMid = side * (glassW / 2 - 0.01);
        const zTopMid = side * (roofW / 2 - 0.01);
        const zBottomPillar = side * ((glassW - 0.22) / 2);
        const zTopPillar = side * ((roofW - 0.12) / 2);
        return {
          side,
          front: curvedGlassGeometry({
            bl: [spec.cowl + 0.05, spec.belt + 0.012, zBottomPillar],
            br: [spec.bPillar - 0.028, spec.belt + 0.012, zBottomMid],
            tl: [spec.wsTop + 0.055, spec.roof - 0.04, zTopPillar],
            tr: [spec.bPillar - 0.028, spec.roof - 0.04, zTopMid],
            bulge: [0, 0, side * 0.003],
            segmentsU: 10,
            segmentsV: 6,
          }),
          // Single rear side panel meets the backlight edges directly, avoiding
          // a mismatched rectangular patch at the C-pillar.
          rear: curvedGlassGeometry({
            bl: [spec.bPillar + 0.028, spec.belt + 0.012, zBottomMid],
            br: [spec.rearBase - 0.02, spec.belt + 0.02, zBottomPillar],
            tl: [spec.bPillar + 0.028, spec.roof - 0.04, zTopMid],
            tr: [spec.roofRear - 0.02, spec.roof - 0.03, zTopPillar],
            bulge: [0, 0, side * 0.003],
            segmentsU: 10,
            segmentsV: 6,
          }),
        };
      }),
    [spec, glassW, roofW],
  );

  const frontGlass = useTintMaterial(frontVlt, film, tinted);
  const sideGlass = useTintMaterial(sideVlt, film, tinted);
  const rearGlass = useTintMaterial(rearVlt, film, tinted);

  const paintMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(paint),
        metalness: 0.55,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.075,
        envMapIntensity: 1.5,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const paintTarget = useRef(new THREE.Color(paint));
  useEffect(() => {
    paintTarget.current.set(paint);
  }, [paint]);
  useEffect(() => () => paintMat.dispose(), [paintMat]);
  useFrame((_, dt) => {
    paintMat.color.lerp(paintTarget.current, 1 - Math.exp(-7 * Math.min(dt, 0.1)));
  });

  const chromeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#c4bca9",
        metalness: 1,
        roughness: 0.18,
      }),
    [],
  );
  const rimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#aaa18e",
        metalness: 1,
        roughness: 0.26,
      }),
    [],
  );
  const barrelMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#2b2a25",
        metalness: 0.72,
        roughness: 0.42,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const tireMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#171713",
        roughness: 0.95,
        metalness: 0.02,
      }),
    [],
  );
  const brakeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#504c43",
        metalness: 0.7,
        roughness: 0.55,
      }),
    [],
  );
  const caliperMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ef4a12",
        metalness: 0.35,
        roughness: 0.5,
      }),
    [],
  );
  const interiorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#211c16",
        roughness: 0.94,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const seatMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#33291f",
        roughness: 0.82,
        metalness: 0.02,
      }),
    [],
  );
  const trimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#171712",
        roughness: 0.6,
        metalness: 0.35,
      }),
    [],
  );
  const wellMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#121310",
        roughness: 0.98,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
    [],
  );

  useEffect(
    () => () => {
      chromeMat.dispose();
      rimMat.dispose();
      barrelMat.dispose();
      tireMat.dispose();
      brakeMat.dispose();
      caliperMat.dispose();
      interiorMat.dispose();
      seatMat.dispose();
      trimMat.dispose();
      wellMat.dispose();
      bodyGeo.dispose();
      windshieldGeo.dispose();
      rearGlassGeo.dispose();
      sideGlasses.forEach((g) => {
        g.front.dispose();
        g.rear.dispose();
      });
    },
    [
      chromeMat,
      rimMat,
      barrelMat,
      tireMat,
      brakeMat,
      caliperMat,
      interiorMat,
      seatMat,
      trimMat,
      wellMat,
      bodyGeo,
      windshieldGeo,
      rearGlassGeo,
      sideGlasses,
    ],
  );

  const roofLen = spec.wsTop - spec.roofRear + 0.08;
  const roofX = (spec.wsTop + spec.roofRear) / 2 + 0.005;
  const front = spec.L / 2;
  const rear = -spec.L / 2;
  const halfWidthAt = (x: number) => bodyWidthProfile(spec)(x) * spec.W * 0.5;

  const archLips = useMemo(() => {
    const lips: { key: string; geo: THREE.TubeGeometry }[] = [];
    const base = spec.r * 0.52 + 0.018;
    const archTop = spec.r * 2 + 0.048;
    const rockerR = Math.min(0.085, (spec.W * 0.5) * 0.1);
    for (const axle of [spec.frontAxle, spec.rearAxle]) {
      for (const side of [1, -1] as const) {
        const pts: THREE.Vector3[] = [];
        const steps = 22;
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI;
          const x = axle + Math.cos(a) * archR;
          const y = bodyBottomAt(spec, x);
          const t = Math.max(0, Math.min(1, (y - base) / (archTop - base)));
          const tuck = rockerR * (1 - THREE.MathUtils.smoothstep(t, 0.02, 0.18));
          pts.push(
            new THREE.Vector3(
              x,
              y + 0.004,
              side * (halfWidthAt(x) - tuck + 0.004),
            ),
          );
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        lips.push({
          key: `${axle}-${side}`,
          geo: new THREE.TubeGeometry(curve, 30, 0.012, 6, false),
        });
      }
    }
    return lips;
  }, [spec, archR]);

  useEffect(
    () => () => archLips.forEach((l) => l.geo.dispose()),
    [archLips],
  );

  const bedStart = spec.rearBase - 0.04;
  const bedEnd = rear + 0.12;
  const bedLen = Math.abs(bedStart - bedEnd);
  const bedCenter = (bedStart + bedEnd) / 2;

  const lampX = front - 0.045;
  const lampHalfW = halfWidthAt(lampX);
  const lampZ = Math.min(lampHalfW * 0.55, spec.W * 0.23);
  const lampY = spec.nose - 0.055;
  const tailX = rear + 0.012;
  const tailHalfW = halfWidthAt(tailX);
  const tailZ = Math.min(tailHalfW * 0.5, spec.W * 0.21);
  const tailY = spec.tail - 0.12;

  return (
    <group>
      {/* body */}
      <mesh geometry={bodyGeo} material={paintMat} castShadow receiveShadow />

      {/* chassis / underbody */}
      <mesh position={[0, 0.08, 0]} material={trimMat}>
        <boxGeometry args={[spec.L - 1.25, 0.06, spec.W - 0.6]} />
      </mesh>

      {/* dark arch liners behind the wheels */}
      {[spec.frontAxle, spec.rearAxle].map((x) =>
        ([1, -1] as const).map((side) => (
          <mesh
            key={`liner-${x}-${side}`}
            position={[x, spec.r, side * (spec.W / 2 - 0.28)]}
            material={wellMat}
          >
            <circleGeometry args={[archR * 1.04, 30]} />
          </mesh>
        )),
      )}

      {/* wheels */}
      {[spec.frontAxle, spec.rearAxle].map((x, xi) =>
        ([1, -1] as const).map((side) => (
          <Wheel
            key={`wheel-${xi}-${side}`}
            x={x}
            z={spec.W / 2 - 0.11}
            r={spec.r}
            side={side}
            tireMat={tireMat}
            rimMat={rimMat}
            barrelMat={barrelMat}
            brakeMat={brakeMat}
            caliperMat={caliperMat}
            chromeMat={chromeMat}
          />
        )),
      )}

      {/* rolled wheel-arch lips follow the body cut-out */}
      {archLips.map((l) => (
        <mesh key={`archlip-${l.key}`} geometry={l.geo} material={paintMat} castShadow />
      ))}

      {/* cabin headliner */}
      <mesh
        position={[roofX, spec.roof - 0.06, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        material={interiorMat}
      >
        <planeGeometry args={[roofLen, roofW - 0.06]} />
      </mesh>



      {/* dashboard, wheel and seats */}
      <RoundedBox
        args={[0.16, 0.1, glassW - 0.24]}
        radius={0.04}
        smoothness={3}
        position={[spec.cowl - 0.36, spec.belt - 0.16, 0]}
        material={seatMat}
      />
      <group position={[spec.cowl - 0.5, spec.belt - 0.1, -0.33]} rotation={[0, 0, -0.24]}>
        <mesh rotation={[0, Math.PI / 2, 0]} material={trimMat}>
          <torusGeometry args={[0.092, 0.013, 12, 28]} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]} material={trimMat}>
          <cylinderGeometry args={[0.024, 0.024, 0.02, 16]} />
        </mesh>
        <mesh position={[0.05, -0.03, 0]} rotation={[0, 0, Math.PI / 2]} material={trimMat}>
          <cylinderGeometry args={[0.01, 0.01, 0.1, 10]} />
        </mesh>
      </group>
      {[-1, 1].map((side) => {
        const seatY = spec.belt - 0.46;
        return (
          <group key={`seat-front-${side}`}>
            <RoundedBox
              args={[0.34, 0.075, 0.34]}
              radius={0.035}
              smoothness={3}
              position={[spec.cowl - 0.84, seatY, side * 0.34]}
              material={seatMat}
            />
            <RoundedBox
              args={[0.1, 0.3, 0.3]}
              radius={0.05}
              smoothness={3}
              position={[spec.cowl - 1.0, seatY + 0.18, side * 0.34]}
              rotation={[0, 0, -0.18]}
              material={seatMat}
            />
            <RoundedBox
              args={[0.06, 0.11, 0.15]}
              radius={0.03}
              smoothness={3}
              position={[spec.cowl - 1.03, seatY + 0.39, side * 0.34]}
              rotation={[0, 0, -0.14]}
              material={seatMat}
            />
          </group>
        );
      })}
      {[-1, 1].map((side) => {
        const seatY = spec.belt - 0.46;
        return (
          <group key={`seat-rear-${side}`}>
            <RoundedBox
              args={[0.32, 0.075, 0.32]}
              radius={0.035}
              smoothness={3}
              position={[spec.bPillar - 0.5, seatY, side * 0.3]}
              material={seatMat}
            />
            <RoundedBox
              args={[0.1, 0.28, 0.28]}
              radius={0.05}
              smoothness={3}
              position={[spec.bPillar - 0.64, seatY + 0.17, side * 0.3]}
              rotation={[0, 0, -0.14]}
              material={seatMat}
            />
            <RoundedBox
              args={[0.06, 0.1, 0.14]}
              radius={0.03}
              smoothness={3}
              position={[spec.bPillar - 0.67, seatY + 0.37, side * 0.3]}
              rotation={[0, 0, -0.1]}
              material={seatMat}
            />
          </group>
        );
      })}

      {/* pillars */}
      {([1, -1] as const).map((side) => {
        const zB = side * (glassW / 2 - 0.02);
        const zT = side * (roofW / 2 - 0.02);
        const zAB = side * ((glassW - 0.22) / 2);
        const zAT = side * ((roofW - 0.12) / 2);
        return (
          <group key={`pillar-${side}`}>
            {/* A-pillar sits exactly on the windshield / side glass seam */}
            <Beam
              a={[spec.cowl + 0.05, spec.belt + 0.005, zAB]}
              b={[spec.wsTop + 0.055, spec.roof - 0.01, zAT]}
              radius={0.04}
              material={paintMat}
            />
            {/* B-pillar divides front/rear side windows */}
            <Beam
              a={[spec.bPillar, spec.belt + 0.005, zB]}
              b={[spec.bPillar, spec.roof - 0.01, zT]}
              radius={0.042}
              material={trimMat}
            />
          </group>
        );
      })}



      {/* roof */}
      <RoundedBox
        args={[roofLen, 0.062, roofW + 0.01]}
        radius={0.027}
        smoothness={4}
        position={[roofX, spec.roof - 0.012, 0]}
        material={paintMat}
        castShadow
      />
      {(body === "suv" || body === "pickup") && (
        <>
          {([1, -1] as const).map((side) => (
            <RoundedBox
              key={`rail-${side}`}
              args={[roofLen * 0.86, 0.024, 0.045]}
              radius={0.011}
              smoothness={3}
              position={[roofX, spec.roof + 0.035, side * (roofW / 2 - 0.03)]}
              material={trimMat}
            />
          ))}
        </>
      )}
      {(body === "hatch" || body === "suv") && (
        <RoundedBox
          args={[0.26, 0.035, roofW * 0.94]}
          radius={0.014}
          smoothness={3}
          position={[spec.roofRear + 0.02, spec.roof + 0.008, 0]}
          rotation={[0, 0, -0.1]}
          material={paintMat}
        />
      )}

      {/* glass */}
      <mesh geometry={windshieldGeo} material={frontGlass} renderOrder={4} />
      <mesh geometry={rearGlassGeo} material={rearGlass} renderOrder={4} />
      {sideGlasses.map(({ side, front: fg, rear: rg }) => (
        <group key={`glass-${side}`}>
          <mesh geometry={fg} material={sideGlass} renderOrder={4} />
          <mesh geometry={rg} material={sideGlass} renderOrder={4} />
        </group>
      ))}

      {/* mirrors */}
      {([1, -1] as const).map((side) => {
        const baseZ = side * (glassW / 2 - 0.005);
        const tipZ = side * (glassW / 2 + 0.135);
        return (
          <group key={`mirror-${side}`}>
            <Beam
              a={[spec.cowl + 0.03, spec.belt + 0.05, baseZ]}
              b={[spec.cowl - 0.02, spec.belt + 0.12, tipZ]}
              radius={0.018}
              material={trimMat}
            />
            <RoundedBox
              args={[0.16, 0.095, 0.19]}
              radius={0.035}
              smoothness={3}
              position={[spec.cowl - 0.03, spec.belt + 0.135, tipZ]}
              rotation={[0, side * 0.13, 0]}
              material={paintMat}
            />
            <mesh
              position={[spec.cowl - 0.112, spec.belt + 0.135, tipZ]}
              rotation={[0, -Math.PI / 2, 0]}
              material={trimMat}
            >
              <planeGeometry args={[0.125, 0.07]} />
            </mesh>
          </group>
        );
      })}

      {/* door handles */}
      {([1, -1] as const).map((side) =>
        [spec.bPillar + 0.26, spec.bPillar - 0.6].map((x) => (
          <RoundedBox
            key={`handle-${side}-${x}`}
            args={[0.16, 0.024, 0.018]}
            radius={0.008}
            smoothness={3}
            position={[x, spec.belt - 0.2, side * (spec.W / 2 - 0.015)]}
            material={chromeMat}
          />
        )),
      )}

      {/* rocker panels */}
      {([1, -1] as const).map((side) => (
        <RoundedBox
          key={`rocker-${side}`}
          args={[Math.abs(spec.frontAxle - spec.rearAxle) - archR * 2 + 0.12, 0.05, 0.035]}
          radius={0.014}
          smoothness={3}
          position={[(spec.frontAxle + spec.rearAxle) / 2, 0.215, side * (spec.W / 2 - 0.02)]}
          material={trimMat}
        />
      ))}

      {/* headlights */}
      {([1, -1] as const).map((side) => (
        <group key={`head-${side}`} position={[lampX, lampY, side * lampZ]} rotation={[0, side * 0.16, 0]}>
          <RoundedBox
            args={[0.11, 0.085, 0.3]}
            radius={0.026}
            smoothness={3}
            material={trimMat}
          />
          <mesh position={[0.058, 0.006, 0]}>
            <boxGeometry args={[0.012, 0.034, 0.25]} />
            <meshStandardMaterial
              color="#fff8e8"
              emissive="#fff0cc"
              emissiveIntensity={2.8}
              roughness={0.15}
            />
          </mesh>
          <mesh position={[0.058, -0.032, 0]}>
            <boxGeometry args={[0.012, 0.008, 0.23]} />
            <meshStandardMaterial
              color="#ffd9a1"
              emissive="#ffc37a"
              emissiveIntensity={1.4}
              roughness={0.2}
            />
          </mesh>
        </group>
      ))}

      {/* grille + front splitter */}
      <RoundedBox
        args={[0.06, 0.15, 0.44]}
        radius={0.02}
        smoothness={3}
        position={[front - 0.005, lampY - 0.17, 0]}
        material={trimMat}
      />
      {[-0.045, 0, 0.045].map((y) => (
        <mesh key={`slat-${y}`} position={[front + 0.026, lampY - 0.17 + y, 0]}>
          <boxGeometry args={[0.008, 0.006, 0.4]} />
          <meshStandardMaterial color="#8f8776" metalness={0.9} roughness={0.3} />
        </mesh>
      ))}
      <RoundedBox
        args={[0.2, 0.032, Math.min(spec.W * 0.48, 0.92)]}
        radius={0.012}
        smoothness={3}
        position={[front - 0.015, 0.205, 0]}
        material={trimMat}
      />

      {/* tail light bar + corner lamps */}
      <RoundedBox
        args={[0.022, 0.045, 0.76]}
        radius={0.012}
        smoothness={3}
        position={[rear - 0.018, tailY, 0]}
      >
        <meshStandardMaterial
          color="#ef4a12"
          emissive="#ef4a12"
          emissiveIntensity={2}
          roughness={0.28}
        />
      </RoundedBox>
      {([1, -1] as const).map((side) => (
        <RoundedBox
          key={`tail-${side}`}
          args={[0.05, 0.075, 0.24]}
          radius={0.02}
          smoothness={3}
          position={[rear - 0.014, tailY - 0.045, side * tailZ]}
          rotation={[0, -side * 0.1, 0]}
        >
          <meshStandardMaterial
            color="#d63c0c"
            emissive="#c42c07"
            emissiveIntensity={1.2}
            roughness={0.3}
          />
        </RoundedBox>
      ))}

      {/* rear diffuser, exhaust and plate */}
      <RoundedBox
        args={[0.12, 0.075, Math.min(spec.W * 0.62, 1.12)]}
        radius={0.016}
        smoothness={3}
        position={[rear + 0.02, 0.26, 0]}
        material={trimMat}
      />
      {!spec.bed &&
        ([1, -1] as const).map((side) => (
          <mesh
            key={`exhaust-${side}`}
            position={[rear - 0.035, 0.24, side * 0.37]}
            rotation={[0, 0, Math.PI / 2]}
            material={chromeMat}
          >
            <cylinderGeometry args={[0.042, 0.042, 0.09, 18, 1, true]} />
          </mesh>
        ))}
      <RoundedBox
        args={[0.018, 0.105, 0.33]}
        radius={0.008}
        smoothness={3}
        position={[rear - 0.004, 0.46, 0]}
        material={chromeMat}
      />

      {/* pickup bed */}
      {spec.bed && (
        <>
          <mesh position={[bedCenter, spec.belt + 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]} material={trimMat}>
            <planeGeometry args={[bedLen, spec.W - 0.4]} />
          </mesh>
          {([1, -1] as const).map((side) => (
            <RoundedBox
              key={`bedrail-${side}`}
              args={[bedLen, 0.075, 0.06]}
              radius={0.02}
              smoothness={3}
              position={[bedCenter, spec.belt + 0.042, side * (spec.W / 2 - 0.17)]}
              material={paintMat}
            />
          ))}
          <RoundedBox
            args={[0.024, 0.3, spec.W - 0.3]}
            radius={0.008}
            smoothness={3}
            position={[rear - 0.004, spec.belt - 0.19, 0]}
            material={paintMat}
          />
          <mesh position={[rear - 0.018, spec.belt - 0.06, 0]}>
            <boxGeometry args={[0.012, 0.014, spec.W - 0.42]} />
            <meshStandardMaterial color="#8f8776" metalness={0.9} roughness={0.3} />
          </mesh>
        </>
      )}
    </group>
  );
}
