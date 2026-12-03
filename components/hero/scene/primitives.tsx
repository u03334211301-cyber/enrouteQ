"use client";

import { useMemo, type ReactNode } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";

const boxCache = new Map<string, THREE.BoxGeometry>();
const edgeCache = new Map<string, THREE.EdgesGeometry>();

function key(w: number, h: number, d: number) {
  return `${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}`;
}

export function boxGeo(w: number, h: number, d: number) {
  const k = key(w, h, d);
  let g = boxCache.get(k);
  if (!g) {
    g = new THREE.BoxGeometry(w, h, d);
    boxCache.set(k, g);
  }
  return g;
}

export function boxEdges(w: number, h: number, d: number) {
  const k = key(w, h, d);
  let g = edgeCache.get(k);
  if (!g) {
    g = new THREE.EdgesGeometry(boxGeo(w, h, d));
    edgeCache.set(k, g);
  }
  return g;
}

type GroupProps = ThreeElements["group"];

/**
 * A box sitting on its base (y = 0 is the bottom), with optional 1px edge lines.
 * Thin glowing edges are the core of the brand look.
 */
export function Block({
  size,
  material,
  edges,
  children,
  centered = false,
  ...group
}: {
  size: [number, number, number];
  material: THREE.Material;
  edges?: THREE.LineBasicMaterial;
  centered?: boolean;
  children?: ReactNode;
} & GroupProps) {
  const [w, h, d] = size;
  return (
    <group {...group}>
      <group position={[0, centered ? 0 : h / 2, 0]}>
        <mesh geometry={boxGeo(w, h, d)} material={material} />
        {edges && <lineSegments geometry={boxEdges(w, h, d)} material={edges} />}
      </group>
      {children}
    </group>
  );
}

/** Paint a short mono-caps label to a texture (no font download needed). */
export function useLabelTexture(
  text: string,
  { color = "#FFB547", bg = "rgba(0,0,0,0)", width = 512, height = 128, size = 64 } = {},
) {
  return useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = color;
    // next/font registers Inter under a generated name; read it from the CSS variable
    const inter = getComputedStyle(document.documentElement).getPropertyValue("--font-inter").trim() || "Inter";
    ctx.font = `600 ${size}px ${inter}, ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, width / 2, height / 2 + 2);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [text, color, bg, width, height, size]);
}

/** Rounded rectangle outline on the ground (used for zone footprints). */
export function roundedRectPoints(w: number, d: number, r: number, seg = 6) {
  const pts: THREE.Vector3[] = [];
  const hw = w / 2;
  const hd = d / 2;
  const corners: [number, number, number][] = [
    [hw - r, hd - r, 0],
    [-hw + r, hd - r, Math.PI / 2],
    [-hw + r, -hd + r, Math.PI],
    [hw - r, -hd + r, (3 * Math.PI) / 2],
  ];
  for (const [cx, cz, start] of corners) {
    for (let i = 0; i <= seg; i++) {
      const a = start + (i / seg) * (Math.PI / 2);
      pts.push(new THREE.Vector3(cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r));
    }
  }
  return pts;
}
