"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { zones } from "@/content/zones";
import { C, THEME } from "./palette";
import { useTreeParts } from "./models";
import { SUN_POSITION } from "./SunRays";
import { zoneById } from "@/content/zones";
import { gableGeometry, inLake } from "./Landscape";

const SOLAR_POS = zoneById.solar.position;

/**
 * Non-interactive set dressing that makes the district feel lived in, and Swedish:
 * birch and spruce, maples along the avenue, granite boulders, plastered apartment
 * blocks with pitched metal roofs and Falu-red wooden houses on the edge of town. Positions are seeded, so the
 * city looks the same on every load. Everything avoids the places and the roads.
 */

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const AVENUE_Z = 9.6;
const CROSS_X = 11.65;

/** Rough keep-out radius around each place (world units). */
const KEEP_OUT: Record<string, number> = {
  depot: 7.5,
  charging: 5.8,
  solar: 7,
  battery: 6,
  grid: 7.5,
  eq: 5,
  wash: 6.2,
};

function clearOfPlaces(x: number, z: number, margin = 0) {
  for (const zn of zones) {
    const r = KEEP_OUT[zn.id] + margin;
    if (Math.hypot(x - zn.position[0], z - zn.position[2]) < r) return false;
  }
  return true;
}

/** Distance (on the ground plane) from (x, z) to the sunbeam corridor sun → solar field. */
function distToSunCorridor(x: number, z: number) {
  const ax = SUN_POSITION.x;
  const az = SUN_POSITION.z;
  const bx = SOLAR_POS[0];
  const bz = SOLAR_POS[2];
  const dx = bx - ax;
  const dz = bz - az;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - (ax + t * dx), z - (az + t * dz));
}

function isFree(x: number, z: number, margin = 0) {
  if (inLake(x, z, margin + 1.2)) return false;
  if (distToSunCorridor(x, z) < 6 + margin) return false; // keep the sunbeams unobstructed
  if (Math.abs(z - AVENUE_Z) < 2.8 + margin) return false; // avenue + sidewalks
  if (Math.abs(x - CROSS_X) < 1.4 + margin && z < AVENUE_Z && z > -14) return false; // cross street
  // pylon line from the substation toward the horizon (direction -1,-1)
  const px = x + 22.2;
  const pz = z + 5.8;
  if (px < 0 && pz < 0 && Math.abs(px - pz) < 3.5 + margin) return false;
  for (const zn of zones) {
    const r = KEEP_OUT[zn.id] + margin;
    if (Math.hypot(x - zn.position[0], z - zn.position[2]) < r) return false;
  }
  return true;
}

type TreeItem = { x: number; z: number; s: number; c: number };

function ProceduralTrees({ items }: { items: TreeItem[] }) {
  const crowns = useRef<THREE.InstancedMesh>(null);
  const tops = useRef<THREE.InstancedMesh>(null);
  const trunks = useRef<THREE.InstancedMesh>(null);

  const crownMat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), []);
  const trunkMat = useMemo(() => new THREE.MeshStandardMaterial({ color: THEME.treeTrunk, roughness: 1 }), []);
  useEffect(() => () => void (crownMat.dispose(), trunkMat.dispose()), [crownMat, trunkMat]);

  useEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const colors = THEME.treeCrown.map((h) => new THREE.Color(h));
    items.forEach((t, i) => {
      q.setFromEuler(new THREE.Euler(0, t.x * 1.7, 0));
      m.compose(new THREE.Vector3(t.x, 0.55 * t.s + 0.9 * t.s, t.z), q, new THREE.Vector3(t.s, t.s * 1.15, t.s));
      crowns.current?.setMatrixAt(i, m);
      crowns.current?.setColorAt(i, colors[t.c]);
      m.compose(
        new THREE.Vector3(t.x + 0.15 * t.s, 2.05 * t.s, t.z - 0.1 * t.s),
        q,
        new THREE.Vector3(t.s * 0.68, t.s * 0.75, t.s * 0.68),
      );
      tops.current?.setMatrixAt(i, m);
      tops.current?.setColorAt(i, colors[(t.c + 1) % colors.length]);
      m.compose(new THREE.Vector3(t.x, 0.45 * t.s, t.z), q, new THREE.Vector3(t.s, t.s, t.s));
      trunks.current?.setMatrixAt(i, m);
    });
    if (crowns.current) {
      crowns.current.instanceMatrix.needsUpdate = true;
      if (crowns.current.instanceColor) crowns.current.instanceColor.needsUpdate = true;
    }
    if (trunks.current) trunks.current.instanceMatrix.needsUpdate = true;
    if (tops.current) {
      tops.current.instanceMatrix.needsUpdate = true;
      if (tops.current.instanceColor) tops.current.instanceColor.needsUpdate = true;
    }
  }, [items]);

  return (
    <group>
      <instancedMesh ref={crowns} args={[undefined, undefined, items.length]} material={crownMat} castShadow receiveShadow>
        <icosahedronGeometry args={[0.85, 0]} />
      </instancedMesh>
      <instancedMesh ref={tops} args={[undefined, undefined, items.length]} material={crownMat} castShadow receiveShadow>
        <icosahedronGeometry args={[0.85, 0]} />
      </instancedMesh>
      <instancedMesh ref={trunks} args={[undefined, undefined, items.length]} material={trunkMat} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 0.9, 5]} />
      </instancedMesh>
    </group>
  );
}

/** Real maple trees (CC BY model), instanced: one draw call per part for the whole city. */
function ModelTrees({ items }: { items: TreeItem[] }) {
  const { parts } = useTreeParts();
  const refs = useRef<(THREE.InstancedMesh | null)[]>([]);
  useEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    items.forEach((t, i) => {
      q.setFromEuler(new THREE.Euler(0, t.x * 1.7 + t.z, 0));
      const k = 0.75 + t.s * 0.45;
      m.compose(new THREE.Vector3(t.x, 0, t.z), q, new THREE.Vector3(k, k * (0.9 + 0.2 * (t.c / 2)), k));
      refs.current.forEach((r) => r?.setMatrixAt(i, m));
    });
    refs.current.forEach((r) => {
      if (!r) return;
      r.instanceMatrix.needsUpdate = true;
      r.computeBoundingSphere();
    });
  }, [items, parts]);
  return (
    <group>
      {parts.map((p, i) => (
        <instancedMesh
          key={i}
          ref={(r) => void (refs.current[i] = r)}
          args={[p.geometry, p.material, items.length]}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}

type NordicTree = { x: number; z: number; s: number; c: number; spruce: boolean; r: number };

/**
 * Birch (white trunk, light airy crown) and spruce (dark, tiered cone): the two trees
 * that say "Sweden". Instanced: a handful of draw calls for every tree in the city.
 */
function NordicTrees({ items }: { items: NordicTree[] }) {
  const birchTrunks = useRef<THREE.InstancedMesh>(null);
  const birchCrowns = useRef<THREE.InstancedMesh>(null);
  const birchTops = useRef<THREE.InstancedMesh>(null);
  const spruceTrunks = useRef<THREE.InstancedMesh>(null);
  const tiers = useRef<(THREE.InstancedMesh | null)[]>([]);
  const birches = useMemo(() => items.filter((t) => !t.spruce), [items]);
  const spruces = useMemo(() => items.filter((t) => t.spruce), [items]);

  const mats = useMemo(
    () => ({
      bark: new THREE.MeshStandardMaterial({ color: THEME.nordic.birchBark, roughness: 0.8 }),
      leaf: new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }),
      needles: new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }),
      trunk: new THREE.MeshStandardMaterial({ color: THEME.nordic.spruceTrunk, roughness: 1 }),
    }),
    [],
  );
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);

  useEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    const leaf = THEME.nordic.birchLeaf.map((h) => new THREE.Color(h));
    const needle = THEME.nordic.spruce.map((h) => new THREE.Color(h));
    birches.forEach((t, i) => {
      const h = 2.6 * t.s; // slender: tall trunk, crown high up
      q.setFromEuler(new THREE.Euler(0, t.r, 0.04 * Math.sin(t.r * 3)));
      m.compose(v(t.x, h * 0.42, t.z), q, v(t.s, h * 0.84, t.s));
      birchTrunks.current?.setMatrixAt(i, m);
      m.compose(v(t.x, h * 0.78, t.z), q, v(t.s * 0.9, t.s * 1.35, t.s * 0.9));
      birchCrowns.current?.setMatrixAt(i, m);
      birchCrowns.current?.setColorAt(i, leaf[t.c]);
      m.compose(v(t.x + 0.12 * t.s, h * 1.02, t.z - 0.08 * t.s), q, v(t.s * 0.6, t.s * 0.95, t.s * 0.6));
      birchTops.current?.setMatrixAt(i, m);
      birchTops.current?.setColorAt(i, leaf[(t.c + 1) % leaf.length]);
    });
    spruces.forEach((t, i) => {
      q.setFromEuler(new THREE.Euler(0, t.r, 0));
      m.compose(v(t.x, 0.25 * t.s, t.z), q, v(t.s, t.s, t.s));
      spruceTrunks.current?.setMatrixAt(i, m);
      // three stacked cones, narrowing toward the top
      [0, 1, 2].forEach((k) => {
        const w = t.s * (1 - k * 0.24);
        m.compose(v(t.x, t.s * (0.55 + k * 0.78), t.z), q, v(w, t.s * 1.05, w));
        tiers.current[k]?.setMatrixAt(i, m);
        tiers.current[k]?.setColorAt(i, needle[(t.c + k) % needle.length]);
      });
    });
    const done = (r: THREE.InstancedMesh | null | undefined) => {
      if (!r) return;
      r.instanceMatrix.needsUpdate = true;
      if (r.instanceColor) r.instanceColor.needsUpdate = true;
      r.computeBoundingSphere();
    };
    [birchTrunks.current, birchCrowns.current, birchTops.current, spruceTrunks.current, ...tiers.current].forEach(done);
  }, [birches, spruces]);

  return (
    <group>
      <instancedMesh ref={birchTrunks} args={[undefined, undefined, birches.length]} material={mats.bark} castShadow receiveShadow>
        <cylinderGeometry args={[0.045, 0.07, 1, 6]} />
      </instancedMesh>
      <instancedMesh ref={birchCrowns} args={[undefined, undefined, birches.length]} material={mats.leaf} castShadow receiveShadow>
        <icosahedronGeometry args={[0.62, 1]} />
      </instancedMesh>
      <instancedMesh ref={birchTops} args={[undefined, undefined, birches.length]} material={mats.leaf} castShadow receiveShadow>
        <icosahedronGeometry args={[0.62, 0]} />
      </instancedMesh>
      <instancedMesh ref={spruceTrunks} args={[undefined, undefined, spruces.length]} material={mats.trunk} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 0.5, 5]} />
      </instancedMesh>
      {[0, 1, 2].map((k) => (
        <instancedMesh
          key={k}
          ref={(r) => void (tiers.current[k] = r)}
          args={[undefined, undefined, spruces.length]}
          material={mats.needles}
          castShadow
          receiveShadow
        >
          <coneGeometry args={[0.62, 1.15, 7]} />
        </instancedMesh>
      ))}
    </group>
  );
}

function Trees({ count }: { count: number }) {
  const { avenue, nordic } = useMemo(() => {
    const rand = mulberry32(42);
    // maples along the far side of the avenue (common Swedish street trees; the camera
    // side stays clear so trees never block the places)
    const avenue: TreeItem[] = [];
    for (let x = -34; x <= 34; x += 4.2) {
      const z = AVENUE_Z - 3.3;
      if (Math.abs(x - CROSS_X) < 2) continue;
      if (rand() < 0.15 || !clearOfPlaces(x, z, 0.8)) continue;
      avenue.push({ x: x + (rand() - 0.5) * 0.6, z, s: 0.6 + rand() * 0.25, c: Math.floor(rand() * 3) });
    }
    // birch groves near the district, spruce taking over toward the edge of town; they
    // grow in clumps, as in a Swedish forest edge
    const nordic: NordicTree[] = [];
    let guard = 0;
    while (nordic.length < count && guard++ < 6000) {
      const x = (rand() - 0.5) * 96;
      const z = -40 + rand() * 46;
      if (!isFree(x, z, 0.6)) continue;
      const r = Math.hypot(x, z + 6);
      const spruce = rand() < (r > 30 ? 0.65 : 0.25);
      const clump = 1 + Math.floor(rand() * 3);
      for (let k = 0; k < clump && nordic.length < count; k++) {
        const cx = x + (rand() - 0.5) * 2.4 * k;
        const cz = z + (rand() - 0.5) * 2.4 * k;
        if (k > 0 && !isFree(cx, cz, 0.6)) continue;
        nordic.push({ x: cx, z: cz, s: (spruce ? 0.75 : 0.65) + rand() * 0.45, c: Math.floor(rand() * 3), spruce, r: rand() * Math.PI * 2 });
      }
    }
    return { avenue, nordic };
  }, [count]);
  return (
    <group>
      <Suspense fallback={<ProceduralTrees items={avenue} />}>
        <ModelTrees items={avenue} />
      </Suspense>
      <NordicTrees items={nordic} />
    </group>
  );
}

/** Grey granite boulders (Swedish bedrock) on the lawns and along the lake shore. */
function Rocks({ count }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const rocks = useMemo(() => {
    const rand = mulberry32(23);
    const out: { x: number; z: number; s: number; r: number; k: number }[] = [];
    let guard = 0;
    while (out.length < count && guard++ < 4000) {
      const x = (rand() - 0.5) * 90;
      const z = -40 + rand() * 46;
      if (!isFree(x, z, 0.4)) continue;
      out.push({ x, z, s: 0.25 + rand() * rand() * 0.75, r: rand() * Math.PI, k: rand() });
    }
    return out;
  }, [count]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9, flatShading: true }), []);
  useEffect(() => () => mat.dispose(), [mat]);
  useEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const base = new THREE.Color(THEME.nordic.rock);
    rocks.forEach((b, i) => {
      q.setFromEuler(new THREE.Euler(b.k * 0.4, b.r, 0));
      m.compose(new THREE.Vector3(b.x, b.s * 0.18, b.z), q, new THREE.Vector3(b.s * (1.2 + b.k), b.s * 0.7, b.s));
      ref.current?.setMatrixAt(i, m);
      ref.current?.setColorAt(i, base.clone().multiplyScalar(0.88 + b.k * 0.22));
    });
    if (ref.current) {
      ref.current.instanceMatrix.needsUpdate = true;
      if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
      ref.current.computeBoundingSphere();
    }
  }, [rocks]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, rocks.length]} material={mat} castShadow receiveShadow>
      <dodecahedronGeometry args={[1, 0]} />
    </instancedMesh>
  );
}

function StreetLamps() {
  const poles = useRef<THREE.InstancedMesh>(null);
  const heads = useRef<THREE.InstancedMesh>(null);
  const xs = useMemo(() => {
    const out: [number, number][] = [];
    for (let x = -30; x <= 30; x += 6.4) {
      if (Math.abs(x - CROSS_X) < 1.5) continue;
      for (const p of [[x + 1.6, AVENUE_Z - 2.6], [x - 1.6, AVENUE_Z + 2.6]] as [number, number][]) {
        if (clearOfPlaces(p[0], p[1], 0.6)) out.push(p);
      }
    }
    return out;
  }, []);
  const poleMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5D646B", roughness: 0.4, metalness: 0.6 }), []);
  const headMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: C.amber.clone().multiplyScalar(THEME.mode === "dark" ? 2.6 : 1), toneMapped: false }),
    [],
  );
  useEffect(() => () => void (poleMat.dispose(), headMat.dispose()), [poleMat, headMat]);
  useEffect(() => {
    const m = new THREE.Matrix4();
    xs.forEach(([x, z], i) => {
      m.makeTranslation(x, 1.1, z);
      poles.current?.setMatrixAt(i, m);
      m.makeTranslation(x, 2.25, z);
      heads.current?.setMatrixAt(i, m);
    });
    if (poles.current) poles.current.instanceMatrix.needsUpdate = true;
    if (heads.current) heads.current.instanceMatrix.needsUpdate = true;
  }, [xs]);
  return (
    <group>
      <instancedMesh ref={poles} args={[undefined, undefined, xs.length]} material={poleMat} castShadow>
        <cylinderGeometry args={[0.04, 0.05, 2.2, 5]} />
      </instancedMesh>
      <instancedMesh ref={heads} args={[undefined, undefined, xs.length]} material={headMat}>
        <boxGeometry args={[0.32, 0.06, 0.14]} />
      </instancedMesh>
    </group>
  );
}

/** A canvas texture plus (in blue hour) a matching glow map for lit windows. */
function canvasPair(draw: (base: CanvasRenderingContext2D, glow: CanvasRenderingContext2D, rand: () => number) => void, seed: number) {
  const make = () => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    return { c, ctx: c.getContext("2d")! };
  };
  const base = make();
  const glow = make();
  glow.ctx.fillStyle = "#000";
  glow.ctx.fillRect(0, 0, 256, 256);
  draw(base.ctx, glow.ctx, mulberry32(seed));
  const tex = (c: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  return { map: tex(base.c), emissiveMap: THEME.facade.lit > 0 ? tex(glow.c) : null };
}

const LIT = ["#ffd08a", "#ffc677", "#ffe2b0"];

/**
 * Swedish apartment façade: a white wall (tinted per building to ochre, pale yellow,
 * off-white…), rows of white-framed windows, some curtains. White so instance colours
 * can tint the plaster.
 */
function apartmentTextures() {
  return canvasPair((b, g, rand) => {
    const f = THEME.facade;
    b.fillStyle = "#ffffff";
    b.fillRect(0, 0, 256, 256);
    const cols = 6;
    const rows = 5;
    const cw = 256 / cols;
    const rh = 256 / rows;
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < cols; k++) {
        const x = k * cw + cw * 0.26;
        const y = r * rh + rh * 0.24;
        const w = cw * 0.48;
        const h = rh * 0.5;
        b.fillStyle = "rgba(0,0,0,0.10)"; // window reveal
        b.fillRect(x - 3, y - 3, w + 6, h + 7);
        b.fillStyle = "#f7f6f2"; // white frame
        b.fillRect(x - 2, y - 2, w + 4, h + 4);
        b.fillStyle = THEME.mode === "dark" ? f.glassA : "#4B5866";
        b.fillRect(x, y, w, h);
        b.fillStyle = "#f7f6f2"; // mullion
        b.fillRect(x + w / 2 - 1, y, 2, h);
        if (rand() < 0.3) {
          b.fillStyle = "#e9e1cf"; // curtains
          b.fillRect(x, y, w * 0.3, h);
          b.fillRect(x + w * 0.7, y, w * 0.3, h);
        }
        b.fillStyle = "rgba(255,255,255,0.14)";
        b.fillRect(x, y, w * 0.3, h);
        if (f.lit > 0 && rand() < f.lit + 0.12) {
          g.fillStyle = LIT[Math.floor(rand() * LIT.length)];
          g.fillRect(x, y, w, h);
        }
      }
    }
    // plinth
    b.fillStyle = "rgba(0,0,0,0.12)";
    b.fillRect(0, 248, 256, 8);
  }, 3);
}

/** Falu-red wooden house: vertical board cladding, white corner boards and windows. */
function houseTextures() {
  const n = THEME.nordic;
  return canvasPair((b, g, rand) => {
    b.fillStyle = n.falu;
    b.fillRect(0, 0, 256, 256);
    b.fillStyle = "rgba(0,0,0,0.13)"; // board joints
    for (let x = 0; x < 256; x += 9) b.fillRect(x, 0, 1.5, 256);
    b.fillStyle = n.trim; // corner boards + eaves board
    b.fillRect(0, 0, 14, 256);
    b.fillRect(242, 0, 14, 256);
    b.fillRect(0, 0, 256, 10);
    for (const x of [58, 152]) {
      const y = 92;
      b.fillStyle = n.trim;
      b.fillRect(x - 7, y - 7, 60, 82);
      b.fillStyle = THEME.mode === "dark" ? "#0d131b" : "#3F4A55";
      b.fillRect(x, y, 46, 68);
      b.fillStyle = n.trim; // glazing bars
      b.fillRect(x + 21, y, 4, 68);
      b.fillRect(x, y + 32, 46, 4);
      if (THEME.facade.lit > 0 && rand() < 0.75) {
        g.fillStyle = LIT[Math.floor(rand() * LIT.length)];
        g.fillRect(x, y, 46, 68);
      }
    }
    b.fillStyle = "rgba(0,0,0,0.25)"; // stone plinth
    b.fillRect(0, 240, 256, 16);
  }, 5);
}

type Building = { x: number; z: number; w: number; h: number; d: number; roof: number; c: number };

/**
 * The town around the district: three-to-six-storey plastered apartment blocks with
 * pitched metal roofs at the back, and little Falu-red wooden houses with white trim
 * in two clusters on the edge of town.
 */
function Town({ blocks: blockCount, houses: houseCount }: { blocks: number; houses: number }) {
  const blockWalls = useRef<THREE.InstancedMesh>(null);
  const blockRoofs = useRef<THREE.InstancedMesh>(null);
  const houseWalls = useRef<THREE.InstancedMesh>(null);
  const houseRoofs = useRef<THREE.InstancedMesh>(null);

  const { blocks, houses } = useMemo(() => {
    const rand = mulberry32(9);
    const placed: Building[] = [];
    const overlaps = (x: number, z: number, w: number, d: number, gap: number) =>
      placed.some((b) => Math.abs(b.x - x) < (b.w + w) / 2 + gap && Math.abs(b.z - z) < (b.d + d) / 2 + gap);
    // Falu-red houses: one cluster on the left edge of town, one at the back right
    const houses: Building[] = [];
    let guard = 0;
    const clusters = [
      { x: -40, z: -12, sx: 11, sz: 12 },
      { x: 26, z: -18, sx: 6, sz: 4 },
    ];
    while (houses.length < houseCount && guard++ < 6000) {
      const cl = clusters[houses.length % clusters.length];
      const x = cl.x + (rand() - 0.5) * 2 * cl.sx;
      const z = cl.z + (rand() - 0.5) * 2 * cl.sz;
      const along = rand() < 0.5;
      const w = along ? 1.7 + rand() * 0.6 : 1.25 + rand() * 0.2;
      const d = along ? 1.25 + rand() * 0.2 : 1.7 + rand() * 0.6;
      if (!isFree(x, z, Math.max(w, d) / 2 + 0.4) || overlaps(x, z, w, d, 0.9)) continue;
      const b = { x, z, w, d, h: 0.95 + rand() * 0.2, roof: Math.min(w, d) * 0.62, c: 0 };
      houses.push(b);
      placed.push(b);
    }
    // apartment blocks: long slabs (lamellhus), a few square point blocks (punkthus)
    const blocks: Building[] = [];
    guard = 0;
    while (blocks.length < blockCount && guard++ < 6000) {
      const a = Math.PI * (1.05 + rand() * 0.9); // back half (z < centre)
      const r = 26 + rand() * 26;
      const x = Math.cos(a) * r * 1.1 - 1;
      const z = Math.sin(a) * r * 0.7 - 6;
      const point = rand() < 0.18;
      const long = 3.4 + rand() * 3.2;
      const short = 2.1 + rand() * 0.9;
      const along = rand() < 0.5;
      const w = point ? 2.6 : along ? long : short;
      const d = point ? 2.6 : along ? short : long;
      if (!isFree(x, z, Math.max(w, d) / 2 + 0.5) || overlaps(x, z, w, d, 1.1)) continue;
      const h = point ? 5.2 + rand() * 2.2 : 2.3 + Math.floor(rand() * 3) * 0.95;
      const b = { x, z, w, d, h, roof: Math.min(w, d) * (point ? 0.16 : 0.3), c: Math.floor(rand() * THEME.nordic.plaster.length) };
      blocks.push(b);
      placed.push(b);
    }
    return { blocks, houses };
  }, [blockCount, houseCount]);

  const res = useMemo(() => {
    const n = THEME.nordic;
    const apt = apartmentTextures();
    const hse = houseTextures();
    const glow = (map: THREE.Texture | null) =>
      map ? { emissiveMap: map, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 1.5 } : {};
    const aptWall = new THREE.MeshStandardMaterial({ map: apt.map, roughness: 0.85, ...glow(apt.emissiveMap) });
    const houseWall = new THREE.MeshStandardMaterial({ map: hse.map, roughness: 0.9, ...glow(hse.emissiveMap) });
    const plain = new THREE.MeshStandardMaterial({ color: n.roof, roughness: 0.9 });
    return {
      aptMats: [aptWall, aptWall, plain, plain, aptWall, aptWall],
      houseMats: [houseWall, houseWall, plain, plain, houseWall, houseWall],
      aptRoof: new THREE.MeshStandardMaterial({ color: n.roof, roughness: 0.5, metalness: 0.35 }),
      houseRoof: new THREE.MeshStandardMaterial({ color: n.houseRoof, roughness: 0.7, metalness: 0.15 }),
      gable: gableGeometry(),
      textures: [apt.map, apt.emissiveMap, hse.map, hse.emissiveMap],
      all: [aptWall, houseWall, plain],
    };
  }, []);
  useEffect(
    () => () => {
      res.textures.forEach((t) => t?.dispose());
      [...res.all, res.aptRoof, res.houseRoof].forEach((m) => m.dispose());
      res.gable.dispose();
    },
    [res],
  );

  useEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0));
    const plaster = THEME.nordic.plaster.map((h) => new THREE.Color(h));
    const fill = (list: Building[], walls: THREE.InstancedMesh | null, roofs: THREE.InstancedMesh | null, tint: boolean, overhang: number) => {
      list.forEach((b, i) => {
        m.compose(new THREE.Vector3(b.x, b.h / 2, b.z), q, new THREE.Vector3(b.w, b.h, b.d));
        walls?.setMatrixAt(i, m);
        if (tint) walls?.setColorAt(i, plaster[b.c]);
        // ridge along the long side
        const alongX = b.w >= b.d;
        m.compose(
          new THREE.Vector3(b.x, b.h, b.z),
          alongX ? q : turn,
          alongX
            ? new THREE.Vector3(b.w + overhang, b.roof, b.d + overhang)
            : new THREE.Vector3(b.d + overhang, b.roof, b.w + overhang),
        );
        roofs?.setMatrixAt(i, m);
      });
      [walls, roofs].forEach((r) => {
        if (!r) return;
        r.instanceMatrix.needsUpdate = true;
        if (r.instanceColor) r.instanceColor.needsUpdate = true;
        r.computeBoundingSphere();
      });
    };
    fill(blocks, blockWalls.current, blockRoofs.current, true, 0.3);
    fill(houses, houseWalls.current, houseRoofs.current, false, 0.22);
  }, [blocks, houses]);

  return (
    <group>
      <instancedMesh ref={blockWalls} args={[undefined, undefined, blocks.length]} material={res.aptMats} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh ref={blockRoofs} args={[res.gable, res.aptRoof, blocks.length]} castShadow receiveShadow />
      <instancedMesh ref={houseWalls} args={[undefined, undefined, houses.length]} material={res.houseMats} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh ref={houseRoofs} args={[res.gable, res.houseRoof, houses.length]} castShadow receiveShadow />
    </group>
  );
}

/** Grass verges along the avenue and lawn patches in open ground. */
function Lawns() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const patches = useMemo(() => {
    const rand = mulberry32(17);
    const out: { x: number; z: number; w: number; d: number }[] = [];
    // verges between sidewalk and the tree line
    for (let x = -60; x <= 60; x += 6) {
      for (const side of [-1, 1]) {
        const z = AVENUE_Z + side * 3.4;
        if (Math.abs(x - CROSS_X) < 3.5 || !clearOfPlaces(x, z, 0.5)) continue;
        out.push({ x, z, w: 5.6, d: 1.6 });
      }
    }
    let guard = 0;
    while (out.length < 70 && guard++ < 4000) {
      const x = (rand() - 0.5) * 90;
      const z = -40 + rand() * 46;
      const w = 4 + rand() * 7;
      const d = 3 + rand() * 6;
      if (!isFree(x, z, Math.max(w, d) / 2)) continue;
      out.push({ x, z, w, d });
    }
    return out;
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: THEME.grass, roughness: 1 }), []);
  useEffect(() => () => mat.dispose(), [mat]);
  useEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
    patches.forEach((p, i) => {
      m.compose(new THREE.Vector3(p.x, 0.003, p.z), q, new THREE.Vector3(p.w, p.d, 1));
      ref.current?.setMatrixAt(i, m);
    });
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [patches]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, patches.length]} material={mat} receiveShadow>
      <planeGeometry args={[1, 1]} />
    </instancedMesh>
  );
}

export function Details({ mobile }: { mobile: boolean }) {
  return (
    <group>
      <Lawns />
      <Trees count={mobile ? 50 : 110} />
      <Rocks count={mobile ? 14 : 34} />
      <StreetLamps />
      <Town blocks={mobile ? 14 : 28} houses={mobile ? 8 : 16} />
    </group>
  );
}

/**
 * Turn on shadows for the zone models (built from many small meshes) once they mount.
 * Only lit (standard) materials cast/receive; glow strips, lines and hit boxes don't.
 */
export function ShadowSetup({ enabled }: { enabled: boolean }) {
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    if (!enabled) return;
    const id = requestAnimationFrame(() => {
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh || (o as THREE.InstancedMesh).isInstancedMesh) return;
        const mat = mesh.material as THREE.Material;
        if (!(mat instanceof THREE.MeshStandardMaterial)) return;
        mesh.receiveShadow = true;
        if (mat.transparent) return;
        // Flat surfaces (ground, lawns, zone footprints, road paint) only receive. With the
        // low Nordic sun a plane casting onto itself would shade the whole ground.
        const geo = mesh.geometry;
        if (!geo.boundingBox) geo.computeBoundingBox();
        const b = geo.boundingBox!;
        const ws = mesh.getWorldScale(new THREE.Vector3());
        const thin = Math.min((b.max.x - b.min.x) * ws.x, (b.max.y - b.min.y) * ws.y, (b.max.z - b.min.z) * ws.z);
        mesh.castShadow = thin > 0.06;
      });
    });
    return () => cancelAnimationFrame(id);
  }, [scene, enabled]);
  return null;
}
