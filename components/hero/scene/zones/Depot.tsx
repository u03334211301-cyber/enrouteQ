"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { zoneById } from "@/content/zones";
import { ZoneShell } from "../ZoneShell";
import { Block } from "../primitives";
import { useZoneKit } from "../context";
import { Bus, Charger } from "./Vehicles";

const BAYS = [-3.6, -1.2, 1.2, 3.6];
const CANOPY_Y = 3.4;

function DepotModel() {
  const { mats, anim } = useZoneKit();
  const charge = useRef<(THREE.Mesh | null)[]>([]);
  const panto = useRef<(THREE.Group | null)[]>([]);
  const phases = useRef(BAYS.map((_, i) => i * 0.27));
  const live = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ clock }, dt) => {
    const a = anim.current.a;
    const t = clock.elapsedTime;
    BAYS.forEach((_, i) => {
      // Charging speed ramps up when the zone is open: "buses plug in".
      phases.current[i] = (phases.current[i] + dt * (0.03 + 0.22 * a)) % 1;
      const c = charge.current[i];
      if (c) {
        const level = 0.15 + 0.85 * phases.current[i];
        c.scale.z = Math.max(0.02, level * 3.8);
        c.position.z = (level * 3.8) / 2;
      }
      const p = panto.current[i];
      if (p) {
        // Pantograph lowers onto the roof when the depot is in focus.
        const k = THREE.MathUtils.clamp(a * 1.6 - i * 0.15, 0, 1);
        p.position.y = THREE.MathUtils.lerp(CANOPY_Y - 0.15, 1.62, k);
        const bar = p.children[1];
        const len = Math.max(0.01, CANOPY_Y - p.position.y);
        bar.scale.y = len;
        bar.position.y = len / 2;
      }
      const l = live.current[i];
      if (l) l.scale.setScalar(1 + 0.35 * Math.max(0, Math.sin(t * 3 + i)) * (0.3 + a));
    });
  });

  return (
    <group>
      {/* depot hall behind the bays */}
      <Block size={[10.6, 2.8, 1.4]} position={[0, 0, -3.3]} material={mats.body} edges={mats.edge} />
      <Block size={[9.8, 0.36, 0.04]} position={[0, 1.9, -2.58]} material={mats.glass} />
      {/* canopy */}
      <Block size={[10.6, 0.16, 5.6]} position={[0, CANOPY_Y, 0.2]} material={mats.body} edges={mats.edge} />
      {[-5.1, 0, 5.1].flatMap((x) =>
        [-2.4, 2.8].map((z) => (
          <Block key={`${x}${z}`} size={[0.16, CANOPY_Y, 0.16]} position={[x, 0, z]} material={mats.light} />
        )),
      )}
      {BAYS.map((x, i) => (
        <group key={x}>
          <Bus position={[x, 0, 0.6]} chargeRef={(m) => void (charge.current[i] = m)} />
          <Charger position={[x + 0.85, 0, -1.9]} liveRef={(m) => void (live.current[i] = m)} />
          {/* pantograph */}
          <group ref={(g) => void (panto.current[i] = g)} position={[x, CANOPY_Y - 0.15, 1.6]}>
            <Block size={[0.7, 0.06, 0.12]} material={mats.glow} centered />
            <mesh material={mats.line}>
              <boxGeometry args={[0.03, 1, 0.03]} />
            </mesh>
          </group>
          {/* bay markings */}
          <mesh rotation-x={-Math.PI / 2} position={[x + 1.2, 0.025, 0.6]} material={mats.line}>
            <planeGeometry args={[0.04, 5]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Depot() {
  return (
    <ZoneShell zone={zoneById.depot} surface="asphalt" footprint={[11.6, 9]} hit={[11.6, 4, 9]}>
      <DepotModel />
    </ZoneShell>
  );
}
