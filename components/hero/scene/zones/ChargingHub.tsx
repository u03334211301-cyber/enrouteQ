"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { zoneById } from "@/content/zones";
import { ZoneShell } from "../ZoneShell";
import { Block } from "../primitives";
import { useZoneKit } from "../context";
import { easeInOutCubic } from "../palette";
import { Car, Charger } from "./Vehicles";

const POSTS = [-2.4, -0.8, 0.8, 2.4];
// Parked cars [x, side]; side 1 = south row (+z), -1 = north row.
const PARKED: [number, number][] = [
  [-2.4, 1],
  [0.8, 1],
  [-0.8, -1],
  [2.4, -1],
];
// Arriving cars: [bay x, side, phase offset]
const ARRIVING: [number, number, number][] = [
  [-0.8, 1, 0],
  [2.4, 1, 0.45],
  [-2.4, -1, 0.7],
];

function HubModel() {
  const { mats, anim } = useZoneKit();
  const cars = useRef<(THREE.Group | null)[]>([]);
  const phase = useRef(ARRIVING.map((a) => a[2]));
  const live = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ clock }, dt) => {
    const a = anim.current.a;
    const t = clock.elapsedTime;
    ARRIVING.forEach(([, side], i) => {
      phase.current[i] = (phase.current[i] + dt * (0.06 + 0.1 * a)) % 1;
      const p = phase.current[i];
      // 0-.25 drive in, .25-.8 charge, .8-1 reverse out
      let k: number;
      if (p < 0.25) k = easeInOutCubic(p / 0.25);
      else if (p < 0.8) k = 1;
      else k = 1 - easeInOutCubic((p - 0.8) / 0.2);
      const g = cars.current[i];
      if (g) {
        const parkedZ = side * 1.55;
        const farZ = side > 0 ? 7.5 : -4.4;
        g.position.z = THREE.MathUtils.lerp(farZ, parkedZ, k);
        g.visible = k > 0.02;
      }
    });
    live.current.forEach((m, i) => {
      if (m) m.scale.setScalar(1 + 0.4 * Math.max(0, Math.sin(t * 4 + i * 1.3)) * (0.3 + a));
    });
  });

  return (
    <group>
      {/* canopy */}
      <Block size={[7, 0.14, 4.6]} position={[0, 3, 0]} material={mats.body} edges={mats.edge} />
      <Block size={[6.6, 0.05, 0.2]} position={[0, 2.95, 2.25]} material={mats.glow} />
      <Block size={[6.6, 0.05, 0.2]} position={[0, 2.95, -2.25]} material={mats.glow} />
      {[-3.2, 3.2].map((x) => (
        <Block key={x} size={[0.18, 3, 0.18]} position={[x, 0, 0]} material={mats.light} />
      ))}
      {/* island */}
      <Block size={[6.8, 0.12, 0.7]} material={mats.dark} edges={mats.edgeSoft} />
      {POSTS.map((x, i) => (
        <group key={x}>
          <Charger position={[x, 0.12, 0.12]} liveRef={(m) => void (live.current[i * 2] = m)} />
          <Charger
            position={[x, 0.12, -0.12]}
            rotation={[0, Math.PI, 0]}
            liveRef={(m) => void (live.current[i * 2 + 1] = m)}
          />
        </group>
      ))}
      {PARKED.map(([x, side], i) => (
        <Car key={`${x}${side}`} paint={i * 2 + 1} position={[x, 0, side * 1.55]} rotation={[0, side > 0 ? Math.PI : 0, 0]} />
      ))}
      {ARRIVING.map(([x, side], i) => (
        <Car
          key={`a${i}`}
          paint={i * 3 + 2}
          ref={(g) => void (cars.current[i] = g)}
          position={[x, 0, side * 7.5]}
          rotation={[0, side > 0 ? Math.PI : 0, 0]}
        />
      ))}
    </group>
  );
}

export function ChargingHub() {
  return (
    <ZoneShell zone={zoneById.charging} surface="asphalt" footprint={[8, 7]} hit={[8, 3.4, 7]}>
      <HubModel />
    </ZoneShell>
  );
}
