"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { THEME } from "./palette";

/**
 * Real 3D models (CC BY 4.0, from Sketchfab, credited in content/credits.ts).
 * Source files live in assets-src/sketchfab/ (not in git); the compressed copies in
 * public/models/ are produced with:
 *   npx @gltf-transform/cli optimize <in> public/models/<name>.glb \
 *     --compress meshopt --texture-compress webp --texture-size 512
 * (see README → "Swapping models").
 *
 * Every model is "fitted": rotated so its front faces +Z, scaled to a real-world size
 * in scene units (1 unit ≈ 2.7 m), centred on X/Z and stood on y = 0.
 */
/** Bump when any file in public/models changes, so browsers fetch the new version. */
const V = "?v=3";

export const MODEL = {
  bus: { url: "/models/bus.glb" + V, fit: { length: 4.4, yaw: 0 } },
  car: { url: "/models/car.glb" + V, fit: { length: 1.75, yaw: Math.PI / 2 } },
  truck: { url: "/models/truck.glb" + V, fit: { length: 2.8, yaw: 0 } },
  charger: { url: "/models/charger.glb" + V, fit: { height: 1.15, yaw: 0 } },
  tree: { url: "/models/tree.glb" + V, fit: { height: 2.7, yaw: 0 } },
} as const;

export type ModelName = keyof typeof MODEL;

interface Fit {
  length?: number;
  height?: number;
  yaw?: number;
}


/** Build a fitted, shadow-ready template from a loaded glTF scene. */
function fitScene(source: THREE.Object3D, fit: Fit) {
  const inner = source.clone(true);
  inner.rotation.y = fit.yaw ?? 0;
  const holder = new THREE.Group();
  holder.add(inner);
  holder.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(holder);
  const size = box.getSize(new THREE.Vector3());
  const s = fit.length ? fit.length / size.z : fit.height ? fit.height / size.y : 1;
  inner.scale.multiplyScalar(s);
  holder.updateMatrixWorld(true);
  box.setFromObject(holder);
  const c = box.getCenter(new THREE.Vector3());
  inner.position.x -= c.x;
  inner.position.z -= c.z;
  inner.position.y -= box.min.y;
  holder.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
  return holder;
}

export function useModel(name: ModelName) {
  // meshopt only (decoder is bundled; no Draco decoder download)
  const { scene } = useGLTF(MODEL[name].url, false, true);
  return useMemo(() => fitScene(scene, MODEL[name].fit), [scene, name]);
}

/* ---------- car: one template per paint colour (shared geometry) ---------- */

const paintCache = new Map<string, THREE.MeshStandardMaterial>();
function paintMaterial(i: number) {
  const idx = i % THEME.carPaint.length;
  const k = `${THEME.mode}:${idx}`;
  let m = paintCache.get(k);
  if (!m) {
    m = new THREE.MeshPhysicalMaterial({
      color: THEME.carPaint[idx],
      metalness: 0.5,
      roughness: 0.28,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    paintCache.set(k, m);
  }
  return m;
}

export function useCarModel(paint: number) {
  const base = useModel("car");
  return useMemo(() => {
    const t = base.clone(true);
    t.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && (m.material as THREE.Material).name === "WolfPaintBlue") m.material = paintMaterial(paint);
    });
    return t;
  }, [base, paint]);
}

/* ---------- truck: paint over the refrigeration snowflake decals ---------- */

export function useTruckModel() {
  const base = useModel("truck");
  return useMemo(() => {
    base.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      const img = mat.map?.image as (CanvasImageSource & { width: number; height: number }) | undefined;
      if (!mat.map || !img || mat.userData.decalRemoved) return;
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      // sample the plain side-panel colour next to the decal, then cover both decals
      const px = ctx.getImageData(Math.round(img.width * 0.47), Math.round(img.height * 0.06), 1, 1).data;
      ctx.fillStyle = `rgb(${px[0]},${px[1]},${px[2]})`;
      for (const [y0, y1] of [
        [0.012, 0.135],
        [0.16, 0.29],
      ]) {
        ctx.fillRect(img.width * 0.53, img.height * y0, img.width * 0.125, img.height * (y1 - y0));
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.flipY = mat.map.flipY;
      tex.anisotropy = 4;
      mat.map = tex;
      mat.userData.decalRemoved = true;
      mat.needsUpdate = true;
    });
    return base;
  }, [base]);
}

/* ---------- tree: baked into instanceable geometry ---------- */

/**
 * Meshopt files store positions/normals as normalised integers (KHR_mesh_quantization).
 * Baking a transform into those would clamp to ±1, so convert to float first.
 */
function toFloat(g: THREE.BufferGeometry) {
  for (const name of ["position", "normal"]) {
    const a = g.getAttribute(name) as THREE.BufferAttribute | undefined;
    if (!a || a.array instanceof Float32Array) continue;
    const out = new Float32Array(a.count * a.itemSize);
    for (let i = 0; i < a.count; i++) {
      out[i * a.itemSize] = a.getX(i);
      if (a.itemSize > 1) out[i * a.itemSize + 1] = a.getY(i);
      if (a.itemSize > 2) out[i * a.itemSize + 2] = a.getZ(i);
    }
    g.setAttribute(name, new THREE.BufferAttribute(out, a.itemSize));
  }
  return g;
}

export interface TreeParts {
  parts: { geometry: THREE.BufferGeometry; material: THREE.Material }[];
}

export function useTreeParts(): TreeParts {
  const tpl = useModel("tree");
  return useMemo(() => {
    tpl.updateMatrixWorld(true);
    const parts: TreeParts["parts"] = [];
    tpl.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const geometry = toFloat(m.geometry.clone()).applyMatrix4(m.matrixWorld);
      const material = m.material as THREE.MeshStandardMaterial;
      if (material.transparent || material.alphaTest > 0 || /leaf/i.test(material.name)) {
        // leaf cards: alpha-test (sorts correctly, casts leaf-shaped shadows)
        material.transparent = false;
        material.alphaTest = 0.35;
        material.side = THREE.DoubleSide;
        // the source's emissive map washes leaves out to white in daylight
        material.emissiveMap = null;
        material.emissive.setRGB(0, 0, 0);
        material.color.set(THEME.leafTint);
        material.needsUpdate = true;
      }
      parts.push({ geometry, material });
    });
    return { parts };
  }, [tpl]);
}

export function preloadModels() {
  (Object.keys(MODEL) as ModelName[]).forEach((k) => useGLTF.preload(MODEL[k].url, false, true));
}
