import * as THREE from "three";
import type { BodyKey } from "../data/catalog";

export interface CarSpec {
  L: number;
  W: number;
  r: number;
  belt: number;
  roof: number;
  cowl: number;
  wsTop: number;
  roofRear: number;
  rearBase: number;
  bPillar: number;
  frontAxle: number;
  rearAxle: number;
  nose: number;
  hood: number;
  tail: number;
  bed?: boolean;
}

export const CAR_SPECS: Record<BodyKey, CarSpec> = {
  hatch: {
    L: 4.1,
    W: 1.78,
    r: 0.31,
    belt: 0.95,
    roof: 1.45,
    cowl: 0.66,
    wsTop: 0.12,
    roofRear: -0.9,
    rearBase: -1.52,
    bPillar: -0.24,
    frontAxle: 1.24,
    rearAxle: -1.26,
    nose: 0.8,
    hood: 0.9,
    tail: 0.92,
  },
  sedan: {
    L: 4.68,
    W: 1.83,
    r: 0.325,
    belt: 0.96,
    roof: 1.45,
    cowl: 0.78,
    wsTop: 0.2,
    roofRear: -1.02,
    rearBase: -1.6,
    bPillar: -0.3,
    frontAxle: 1.44,
    rearAxle: -1.44,
    nose: 0.82,
    hood: 0.92,
    tail: 0.93,
  },
  suv: {
    L: 4.58,
    W: 1.9,
    r: 0.37,
    belt: 1.08,
    roof: 1.72,
    cowl: 0.74,
    wsTop: 0.22,
    roofRear: -1.3,
    rearBase: -1.96,
    bPillar: -0.44,
    frontAxle: 1.4,
    rearAxle: -1.38,
    nose: 0.94,
    hood: 1.03,
    tail: 1.05,
  },
  pickup: {
    L: 5.6,
    W: 1.92,
    r: 0.385,
    belt: 1.06,
    roof: 1.7,
    cowl: 0.92,
    wsTop: 0.42,
    roofRear: -1.16,
    rearBase: -1.46,
    bPillar: -0.3,
    frontAxle: 1.6,
    rearAxle: -1.72,
    nose: 0.93,
    hood: 1.01,
    tail: 1.04,
    bed: true,
  },
};

const TAU = Math.PI * 2;

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(a: number, b: number, x: number) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

type Profile = [number, number][];

/**
 * Monotone cubic interpolation over (x, y) pairs. Keeps hood lines and
 * decklids from overshooting the way a plain Catmull-Rom does.
 */
function monotoneProfile(points: Profile) {
  const pts = [...points].sort((a, b) => a[0] - b[0]);
  const xs: number[] = [];
  const ys: number[] = [];
  for (const [x, y] of pts) {
    if (xs.length && Math.abs(x - xs[xs.length - 1]) < 1e-4) {
      ys[ys.length - 1] = y;
    } else {
      xs.push(x);
      ys.push(y);
    }
  }

  const n = xs.length;
  const dx: number[] = [];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = xs[i + 1] - xs[i];
    slope[i] = (ys[i + 1] - ys[i]) / dx[i];
  }

  const tangents: number[] = new Array(n);
  tangents[0] = slope[0];
  tangents[n - 1] = slope[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (slope[i - 1] * slope[i] <= 0) {
      tangents[i] = 0;
    } else {
      const w1 = 2 * dx[i] + dx[i - 1];
      const w2 = dx[i] + 2 * dx[i - 1];
      tangents[i] = (w1 + w2) / (w1 / slope[i - 1] + w2 / slope[i]);
    }
  }

  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = dx[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * h * tangents[i] +
      (-2 * t3 + 3 * t2) * ys[i + 1] +
      (t3 - t2) * h * tangents[i + 1]
    );
  };
}

function topPoints(spec: CarSpec): Profile {
  const front = spec.L / 2;
  const rear = -spec.L / 2;
  const hoodX = spec.cowl + (front - spec.cowl) * 0.42;
  const noseX = front - (front - spec.cowl) * 0.15;

  const deck: Profile = spec.bed
    ? [
        [rear, spec.belt],
        [rear + 0.2, spec.belt + 0.004],
        [spec.rearBase, spec.belt],
      ]
    : [
        [rear, spec.tail - 0.1],
        [rear + 0.18, spec.tail],
        [spec.rearBase, spec.belt],
      ];

  return [
    ...deck,
    [spec.cowl, spec.belt],
    [hoodX, spec.hood],
    [noseX, spec.nose + 0.035],
    [front, spec.nose - 0.012],
  ];
}

function widthPoints(spec: CarSpec): Profile {
  const front = spec.L / 2;
  const rear = -spec.L / 2;
  return [
    [rear, 0.84],
    [rear + 0.14, 0.91],
    [rear + 0.4, 0.97],
    [spec.rearAxle, 1],
    [0, 0.996],
    [spec.frontAxle, 1],
    [front - 0.5, 0.975],
    [front - 0.14, 0.91],
    [front, 0.84],
  ];
}

export function bodyTopProfile(spec: CarSpec) {
  return monotoneProfile(topPoints(spec));
}

export function bodyWidthProfile(spec: CarSpec) {
  return monotoneProfile(widthPoints(spec));
}

function archRadius(spec: CarSpec) {
  return spec.r * 1.34;
}

/** Bottom edge of the visible body side, raised over each wheel. */
export function bodyBottomAt(spec: CarSpec, x: number) {
  const base = spec.r * 0.52 + 0.018;
  const archTop = spec.r * 2 + 0.048;
  const archR = archRadius(spec);
  let y = base;
  for (const axle of [spec.frontAxle, spec.rearAxle]) {
    const dx = (x - axle) / archR;
    if (Math.abs(dx) < 1) {
      y = Math.max(y, base + (archTop - base) * Math.sqrt(1 - dx * dx));
    }
  }
  return y;
}

/* ------------------------------------------------------------------ */
/* Body cross-section: rounded rectangle, not a ridge-shaped loft.
   A real door is almost vertical up to the belt, then rolls over a
   shoulder into a wide, lightly crowned hood / deck. That flat top is
   what the greenhouse sits on, so it has to be wide.                  */
/* ------------------------------------------------------------------ */

const BOTTOM_SEG = 3;
const ROCKER_SEG = 6;
const SIDE_SEG = 12;
const SHOULDER_SEG = 8;
const TOP_SEG = 7;

function sectionHalf(halfW: number, yb: number, yt: number): [number, number][] {
  const pts: [number, number][] = [];
  const rockerR = Math.min(0.085, halfW * 0.1);
  const shoulderR = Math.min(0.095, halfW * 0.105);
  const tumble = halfW * 0.03;
  const crown = Math.min(0.018, (yt - yb) * 0.05);

  const bottomZ = Math.max(0, halfW - rockerR);
  for (let i = 0; i <= BOTTOM_SEG; i++) {
    pts.push([(bottomZ * i) / BOTTOM_SEG, yb]);
  }

  const rcx = halfW - rockerR;
  const rcy = yb + rockerR;
  for (let i = 1; i <= ROCKER_SEG; i++) {
    const a = -Math.PI / 2 + (Math.PI / 2) * (i / ROCKER_SEG);
    pts.push([rcx + rockerR * Math.cos(a), rcy + rockerR * Math.sin(a)]);
  }

  const sideY0 = yb + rockerR;
  const sideY1 = yt - shoulderR;
  const sideSpan = sideY1 - sideY0;
  for (let i = 1; i <= SIDE_SEG; i++) {
    const u = i / SIDE_SEG;
    pts.push([
      halfW - tumble * u * u + halfW * 0.01 * Math.sin(Math.PI * u),
      sideY0 + sideSpan * u,
    ]);
  }

  const sideTopZ = halfW - tumble;
  const scy = sideY1;
  for (let i = 1; i <= SHOULDER_SEG; i++) {
    const a = (Math.PI / 2) * (i / SHOULDER_SEG);
    pts.push([
      sideTopZ - shoulderR + shoulderR * Math.cos(a),
      scy + shoulderR * Math.sin(a),
    ]);
  }

  const topZ = Math.max(0.001, sideTopZ - shoulderR);
  for (let i = 1; i <= TOP_SEG; i++) {
    const u = i / TOP_SEG;
    const z = topZ * (1 - u);
    pts.push([z, yt + crown * (1 - (z / topZ) ** 2)]);
  }

  return pts;
}

function sectionRing(halfW: number, yb: number, yt: number): [number, number][] {
  const half = sectionHalf(halfW, yb, yt);
  const ring = half.slice();
  for (let i = half.length - 2; i >= 1; i--) {
    ring.push([-half[i][0], half[i][1]]);
  }
  return ring;
}

const RING_SIZE = 2 * (BOTTOM_SEG + ROCKER_SEG + SIDE_SEG + SHOULDER_SEG + TOP_SEG);

interface Station {
  x: number;
  yb: number;
  yt: number;
  halfW: number;
}

export function bodyGeometry(spec: CarSpec) {
  const front = spec.L / 2;
  const rear = -spec.L / 2;
  const top = bodyTopProfile(spec);
  const width = bodyWidthProfile(spec);
  const stations: Station[] = [];

  const at = (x: number): Station => ({
    x,
    yb: bodyBottomAt(spec, Math.max(rear, Math.min(front, x))),
    yt: top(Math.max(rear, Math.min(front, x))),
    halfW: width(Math.max(rear, Math.min(front, x))) * spec.W * 0.5,
  });

  const rearEnd = at(rear + 0.085);
  const frontEnd = at(front - 0.085);
  const rearYc = (rearEnd.yb + rearEnd.yt) / 2;
  const frontYc = (frontEnd.yb + frontEnd.yt) / 2;

  // rounded bumper ends, kept inside the nominal length so the nose and
  // tail faces line up with the lamps and grille. A pickup bed stays wide
  // all the way to the tailgate, so its rear cap barely pulls in.
  const rearCaps: [number, number, number][] = spec.bed
    ? [
        [0.085, 0.93, 0.98],
        [0.058, 0.97, 0.99],
        [0.03, 0.99, 1],
      ]
    : [
        [0.085, 0.8, 0.94],
        [0.058, 0.9, 0.97],
        [0.03, 0.96, 0.985],
      ];
  for (const [dx, wScale, hScale] of rearCaps) {
    const h = (rearEnd.yt - rearEnd.yb) / 2;
    stations.push({
      x: rear + 0.085 - dx,
      yb: rearYc - h * hScale,
      yt: rearYc + h * hScale,
      halfW: rearEnd.halfW * wScale,
    });
  }

  const STATIONS = 88;
  for (let i = 0; i <= STATIONS; i++) {
    stations.push(at(rear + 0.085 + ((front - rear - 0.17) * i) / STATIONS));
  }

  const frontCaps: [number, number, number][] = [
    [0.058, 0.96, 0.985],
    [0.03, 0.9, 0.97],
    [0.0, 0.8, 0.94],
  ];
  for (const [dx, wScale, hScale] of frontCaps) {
    const h = (frontEnd.yt - frontEnd.yb) / 2;
    stations.push({
      x: front - dx,
      yb: frontYc - h * hScale,
      yt: frontYc + h * hScale,
      halfW: frontEnd.halfW * wScale,
    });
  }

  const ringSize = RING_SIZE;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (const station of stations) {
    const ring = sectionRing(station.halfW, station.yb, station.yt);
    for (const [z, y] of ring) {
      positions.push(station.x, y, z);
      uvs.push((station.x - rear) / (front - rear), 0);
    }
  }

  for (let s = 0; s < stations.length - 1; s++) {
    for (let j = 0; j < ringSize; j++) {
      const a = s * ringSize + j;
      const b = s * ringSize + ((j + 1) % ringSize);
      const c = (s + 1) * ringSize + ((j + 1) % ringSize);
      const d = (s + 1) * ringSize + j;
      indices.push(a, d, b, d, c, b);
    }
  }

  // flat cap faces, flush with the last station (no pinched nose)
  const rearCenter = positions.length / 3;
  positions.push(rear, rearYc, 0);
  uvs.push(0, 0);
  for (let j = 0; j < ringSize; j++) {
    const a = j;
    const b = (j + 1) % ringSize;
    indices.push(rearCenter, a, b);
  }

  const frontCenter = positions.length / 3;
  const lastRing = (stations.length - 1) * ringSize;
  positions.push(front, frontYc, 0);
  uvs.push(1, 0);
  for (let j = 0; j < ringSize; j++) {
    const a = lastRing + j;
    const b = lastRing + ((j + 1) % ringSize);
    indices.push(frontCenter, b, a);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function canopyWidth(spec: CarSpec) {
  return spec.W - 0.3;
}

export function roofWidth(spec: CarSpec) {
  return spec.W - 0.44;
}

export function archRadiusFor(spec: CarSpec) {
  return archRadius(spec);
}

interface GlassQuad {
  bl: [number, number, number];
  br: [number, number, number];
  tl: [number, number, number];
  tr: [number, number, number];
  bulge?: [number, number, number];
  segmentsU?: number;
  segmentsV?: number;
}

/**
 * A gently curved glass panel. Bilinear quad plus an outward bulge, which
 * catches the studio reflections instead of reading as a flat polygon.
 */
export function curvedGlassGeometry({
  bl,
  br,
  tl,
  tr,
  bulge = [0, 0, 0],
  segmentsU = 12,
  segmentsV = 6,
}: GlassQuad) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  for (let v = 0; v <= segmentsV; v++) {
    const tv = v / segmentsV;
    for (let u = 0; u <= segmentsU; u++) {
      const tu = u / segmentsU;
      const bx = lerp(bl[0], br[0], tu);
      const by = lerp(bl[1], br[1], tu);
      const bz = lerp(bl[2], br[2], tu);
      const tx = lerp(tl[0], tr[0], tu);
      const ty = lerp(tl[1], tr[1], tu);
      const tz = lerp(tl[2], tr[2], tu);
      const shape = Math.sin(Math.PI * tu) * Math.sin(Math.PI * tv);
      positions.push(
        lerp(bx, tx, tv) + bulge[0] * shape,
        lerp(by, ty, tv) + bulge[1] * shape,
        lerp(bz, tz, tv) + bulge[2] * shape,
      );
      uvs.push(tu, tv);
    }
  }

  for (let v = 0; v < segmentsV; v++) {
    for (let u = 0; u < segmentsU; u++) {
      const a = v * (segmentsU + 1) + u;
      const b = a + 1;
      const c = a + segmentsU + 2;
      const d = a + segmentsU + 1;
      indices.push(a, d, b, d, c, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function vignetteColor(vlt: number) {
  // 70% VLT = leve, 5% VLT = muito escuro (privacidade alta)
  const t = Math.min(1, Math.max(0, (70 - vlt) / 65));
  return 0.08 + Math.pow(t, 0.7) * 0.91;
}
