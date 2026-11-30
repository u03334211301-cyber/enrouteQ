"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { zones } from "@/content/zones";
import { C, THEME } from "./palette";
import { useTreeParts } from "./models";

/**
 * Non-interactive set dressing that makes the district feel lived in:
 * trees, street lamps and low neighbouring blocks. Positions are seeded, so the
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

function isFree(x: number, z: number, margin = 0) {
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

function Trees({ count }: { count: number }) {
  const items = useMemo(() => {
    const rand = mulberry32(42);
    const out: TreeItem[] = [];
    // a row along the far side of the avenue (the camera side stays clear so trees
    // never block the places)
    for (let x = -34; x <= 34; x += 4.2) {
      for (const side of [-1]) {
        const z = AVENUE_Z + side * 3.3;
        if (Math.abs(x - CROSS_X) < 2) continue;
        if (rand() < 0.15 || !clearOfPlaces(x, z, 0.8)) continue;
        out.push({ x: x + (rand() - 0.5) * 0.6, z, s: 0.6 + rand() * 0.25, c: Math.floor(rand() * 3) });
      }
    }
    // scattered clusters
    let guard = 0;
    while (out.length < count && guard++ < 4000) {
      const x = (rand() - 0.5) * 80;
      const z = -34 + rand() * 40;
      if (!isFree(x, z, 0.6)) continue;
      out.push({ x, z, s: 0.55 + rand() * 0.4, c: Math.floor(rand() * 3) });
    }
    return out.slice(0, count);
  }, [count]);
  return (
    <Suspense fallback={<ProceduralTrees items={items} />}>
      <ModelTrees items={items} />
    </Suspense>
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
  const headMat = useMemo(() => new THREE.MeshBasicMaterial({ color: C.amber.clone(), toneMapped: false }), []);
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

/** Office-style façade: light panels, dark glazing, a few blinds drawn. Drawn once to a canvas. */
function facadeTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#F1F2F0";
  ctx.fillRect(0, 0, 256, 256);
  const rand = mulberry32(3);
  const cols = 5;
  const rows = 6;
  const cw = 256 / cols;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      const x = k * cw + cw * 0.16;
      const y = r * rh + rh * 0.22;
      const w = cw * 0.68;
      const h = rh * 0.56;
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, "#56636F");
      g.addColorStop(1, "#7D8A95");
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      if (rand() < 0.25) {
        ctx.fillStyle = "#DCD8CF"; // blind
        ctx.fillRect(x, y, w, h * (0.3 + rand() * 0.5));
      }
      ctx.fillStyle = "rgba(255,255,255,0.18)"; // reflection
      ctx.fillRect(x, y, w * 0.35, h);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Neighbouring office/residential blocks around the district edge, so it sits inside a city. */
function Neighbours({ count }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const roofs = useRef<THREE.InstancedMesh>(null);
  const blocks = useMemo(() => {
    const rand = mulberry32(9);
    const out: { x: number; z: number; w: number; h: number; d: number }[] = [];
    let guard = 0;
    while (out.length < count && guard++ < 5000) {
      const a = Math.PI * (1.05 + rand() * 0.9); // back half (z < centre)
      const r = 26 + rand() * 26;
      const x = Math.cos(a) * r * 1.1 - 1;
      const z = Math.sin(a) * r * 0.7 - 6;
      const w = 2.5 + rand() * 4;
      const d = 2.5 + rand() * 4;
      if (!isFree(x, z, Math.max(w, d) / 2 + 0.5)) continue;
      if (out.some((b) => Math.abs(b.x - x) < (b.w + w) / 2 + 1 && Math.abs(b.z - z) < (b.d + d) / 2 + 1)) continue;
      out.push({ x, z, w, d, h: 1.2 + rand() * rand() * 6 });
    }
    return out;
  }, [count]);
  const { mats, roofMat } = useMemo(() => {
    const facade = new THREE.MeshStandardMaterial({ map: facadeTexture(), roughness: 0.55, metalness: 0.15 });
    const roof = new THREE.MeshStandardMaterial({ color: "#C9CDCC", roughness: 0.95 });
    // BoxGeometry face order: +x, -x, +y (roof), -y, +z, -z
    return { mats: [facade, facade, roof, roof, facade, facade], roofMat: roof };
  }, []);
  useEffect(
    () => () => void (mats[0].map?.dispose(), mats[0].dispose(), roofMat.dispose()),
    [mats, roofMat],
  );
  useEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    blocks.forEach((b, i) => {
      m.compose(new THREE.Vector3(b.x, b.h / 2, b.z), q, new THREE.Vector3(b.w, b.h, b.d));
      ref.current?.setMatrixAt(i, m);
      // small rooftop plant room
      m.compose(new THREE.Vector3(b.x + b.w * 0.18, b.h + 0.2, b.z - b.d * 0.15), q, new THREE.Vector3(b.w * 0.3, 0.4, b.d * 0.3));
      roofs.current?.setMatrixAt(i, m);
    });
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
    if (roofs.current) roofs.current.instanceMatrix.needsUpdate = true;
  }, [blocks]);
  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, blocks.length]} material={mats} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh ref={roofs} args={[undefined, undefined, blocks.length]} material={roofMat} castShadow>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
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
      <Trees count={mobile ? 34 : 60} />
      <StreetLamps />
      <Neighbours count={mobile ? 14 : 30} />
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
        if (mat.transparent) {
          mesh.receiveShadow = true;
          return;
        }
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      });
    });
    return () => cancelAnimationFrame(id);
  }, [scene, enabled]);
  return null;
}
