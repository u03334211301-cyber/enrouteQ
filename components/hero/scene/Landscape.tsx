"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { THEME } from "./palette";

/**
 * The Swedish landscape around the district: a lake behind the district, in the low sun
 * and a wind farm on the horizon (wind is a large part of Sweden's power mix). All built
 * in code: no models or textures.
 */

/** The lake: an ellipse on the ground (centre, radii, rotation). Details.tsx keeps clear of it. */
export const LAKE = { x: -12, z: -37, rx: 11, rz: 6, rot: 0.25 };

/** true when (x, z) is within the lake (plus a margin, in world units). */
export function inLake(x: number, z: number, margin = 0) {
  const c = Math.cos(-LAKE.rot);
  const s = Math.sin(-LAKE.rot);
  const dx = x - LAKE.x;
  const dz = z - LAKE.z;
  const u = dx * c - dz * s;
  const v = dx * s + dz * c;
  return (u * u) / ((LAKE.rx + margin) ** 2) + (v * v) / ((LAKE.rz + margin) ** 2) < 1;
}

/**
 * Gable roof: a triangular prism on a unit footprint (x, z in -0.5…0.5), eaves at y = 0
 * and the ridge along x at y = 1. Scale it to the building; rotate 90° for a ridge on z.
 */
export function gableGeometry() {
  const a = [-0.5, 0, -0.5];
  const b = [0.5, 0, -0.5];
  const c = [0.5, 0, 0.5];
  const d = [-0.5, 0, 0.5];
  const r0 = [-0.5, 1, 0];
  const r1 = [0.5, 1, 0];
  // two roof slopes + two gable ends (counter-clockwise from outside)
  const tris = [
    [d, c, r1], [d, r1, r0], // front slope (+z)
    [b, a, r0], [b, r0, r1], // back slope (-z)
    [a, d, r0], // left gable (-x)
    [c, b, r1], // right gable (+x)
  ];
  const pos = new Float32Array(tris.flat(2));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** Wavy lake outline (seeded, so it's the same on every load). */
function lakeShape(rx: number, rz: number, wobble: number, seed: number) {
  const shape = new THREE.Shape();
  const n = 48;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    const k = 1 + wobble * (Math.sin(t * 3 + seed) * 0.6 + Math.sin(t * 7 + seed * 2) * 0.4);
    const x = Math.cos(t) * rx * k;
    const y = Math.sin(t) * rz * k;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  return shape;
}

function Lake() {
  const { water, shore, waterGeo, shoreGeo } = useMemo(() => {
    const n = THEME.nordic;
    return {
      // a little emissive sky tint stands in for the sky reflection (the HDRI is kept dim)
      water: new THREE.MeshStandardMaterial({
        color: n.water,
        roughness: 0.2,
        metalness: 0,
        emissive: new THREE.Color(n.waterSheen),
        emissiveIntensity: 0.35,
      }),
      shore: new THREE.MeshStandardMaterial({ color: n.shore, roughness: 1 }),
      waterGeo: new THREE.ShapeGeometry(lakeShape(LAKE.rx, LAKE.rz, 0.08, 1.3)),
      shoreGeo: new THREE.ShapeGeometry(lakeShape(LAKE.rx + 1.1, LAKE.rz + 1, 0.1, 1.3)),
    };
  }, []);
  useEffect(
    () => () => void (water.dispose(), shore.dispose(), waterGeo.dispose(), shoreGeo.dispose()),
    [water, shore, waterGeo, shoreGeo],
  );
  return (
    <group position={[LAKE.x, 0, LAKE.z]} rotation-y={LAKE.rot}>
      <mesh geometry={shoreGeo} material={shore} rotation-x={-Math.PI / 2} position-y={0.006} receiveShadow />
      <mesh geometry={waterGeo} material={water} rotation-x={-Math.PI / 2} position-y={0.012} receiveShadow />
    </group>
  );
}

/* ---------------- Wind farm on the horizon ---------------- */

const TURBINES: [number, number][] = [
  [76, -64],
  [90, -50],
  [62, -80],
  [-92, -62],
  [-78, -80],
];
const HUB = 15;
const BLADE = 6.2;

function WindTurbines({ count, reducedMotion }: { count: number; reducedMotion: boolean }) {
  const rotors = useRef<(THREE.Group | null)[]>([]);
  const beacons = useRef<(THREE.Mesh | null)[]>([]);
  const mats = useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({ color: THEME.nordic.turbine, roughness: 0.6 }),
      beacon: new THREE.MeshBasicMaterial({ color: new THREE.Color("#FF3B2F").multiplyScalar(2), toneMapped: false }),
    }),
    [],
  );
  useEffect(() => () => void (mats.body.dispose(), mats.beacon.dispose()), [mats]);
  const list = TURBINES.slice(0, count);

  useFrame(({ clock }, dt) => {
    if (!reducedMotion) rotors.current.forEach((r, i) => r && (r.rotation.z += dt * (0.55 + i * 0.07)));
    // aviation lights blink together (blue hour only)
    const on = Math.sin(clock.elapsedTime * 2.2) > 0.6 || reducedMotion;
    beacons.current.forEach((b) => b && (b.visible = on));
  });

  return (
    <group>
      {list.map(([x, z], i) => (
        // face the district, so the rotors read as discs from the camera
        <group key={i} position={[x, 0, z]} rotation-y={Math.atan2(-x, -z)}>
          <mesh material={mats.body} position-y={HUB / 2}>
            <cylinderGeometry args={[0.22, 0.42, HUB, 10]} />
          </mesh>
          <mesh material={mats.body} position={[0, HUB, -0.4]}>
            <boxGeometry args={[0.6, 0.6, 1.8]} />
          </mesh>
          {THEME.mode === "dark" && (
            <mesh ref={(m) => void (beacons.current[i] = m)} material={mats.beacon} position={[0, HUB + 0.38, -0.6]}>
              <sphereGeometry args={[0.16, 8, 6]} />
            </mesh>
          )}
          <group
            ref={(g) => void (rotors.current[i] = g)}
            position={[0, HUB, 0.55]}
            rotation-z={i * 1.3}
          >
            <mesh material={mats.body}>
              <sphereGeometry args={[0.32, 10, 8]} />
            </mesh>
            {[0, 1, 2].map((k) => (
              <group key={k} rotation-z={(k * Math.PI * 2) / 3}>
                <mesh material={mats.body} position-y={BLADE / 2}>
                  <boxGeometry args={[0.34, BLADE, 0.08]} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      ))}
    </group>
  );
}

export function Landscape({ mobile, reducedMotion }: { mobile: boolean; reducedMotion: boolean }) {
  return (
    <group>
      <Lake />
      <WindTurbines count={mobile ? 3 : TURBINES.length} reducedMotion={reducedMotion} />
    </group>
  );
}
