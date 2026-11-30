"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { zoneById } from "@/content/zones";
import { ZoneShell } from "../ZoneShell";
import { Block } from "../primitives";
import { useZoneKit } from "../context";
import { Bus, ModelTruck } from "./Vehicles";
import { Suspense } from "react";

function WashModel() {
  const { mats, anim } = useZoneKit();
  const brushes = useRef<THREE.Group>(null);
  const bus = useRef<THREE.Group>(null);
  const x = useRef(-6);

  useFrame((_, dt) => {
    const { a } = anim.current;
    brushes.current?.children.forEach((b, i) => (b.rotation.y += dt * (0.6 + 6 * a) * (i % 2 ? 1 : -1)));
    // a bus rolls slowly through the wash when the place is open
    x.current += dt * (0.25 + 0.9 * a);
    if (x.current > 6.5) x.current = -6.5;
    if (bus.current) {
      bus.current.position.x = x.current;
      bus.current.visible = a > 0.05 || Math.abs(x.current) < 4;
    }
  });

  return (
    <group>
      {/* wash tunnel (open along x) */}
      <group position={[-1, 0, 0]}>
        <Block size={[5.6, 2.6, 0.35]} position={[0, 0, -1.4]} material={mats.body} edges={mats.edge} />
        <Block size={[5.6, 2.6, 0.35]} position={[0, 0, 1.4]} material={mats.body} edges={mats.edge} />
        <Block size={[5.8, 0.35, 3.2]} position={[0, 2.6, 0]} material={mats.body} edges={mats.edge} />
        <Block size={[5.4, 0.06, 0.1]} position={[0, 2.25, 1.22]} material={mats.glow} />
        <group ref={brushes}>
          {[-1.6, 0.2, 2].flatMap((bx) =>
            [-0.95, 0.95].map((bz) => (
              <mesh key={`${bx}${bz}`} position={[bx, 1.2, bz]} material={mats.glass}>
                <cylinderGeometry args={[0.28, 0.28, 2, 8]} />
              </mesh>
            )),
          )}
        </group>
        <group ref={bus} position={[-6, 0, 0]} rotation-y={Math.PI / 2}>
          <Bus />
        </group>
      </group>
      {/* box truck backed up to the workshop door */}
      <group position={[3.4, 0, 3.4]}>
        <Suspense fallback={null}>
          <ModelTruck />
        </Suspense>
      </group>
      {/* workshop */}
      <Block size={[2.6, 3, 3.4]} position={[3.4, 0, 0]} material={mats.body} edges={mats.edge}>
        <mesh position={[0, 1.1, 1.71]} material={mats.dark}>
          <boxGeometry args={[1.8, 2.2, 0.02]} />
        </mesh>
        {Array.from({ length: 6 }, (_, i) => (
          <mesh key={i} position={[0, 0.25 + i * 0.34, 1.725]} material={mats.line}>
            <boxGeometry args={[1.8, 0.02, 0.01]} />
          </mesh>
        ))}
        <mesh position={[0, 2.5, 1.72]} material={mats.glow}>
          <boxGeometry args={[1.9, 0.05, 0.02]} />
        </mesh>
      </Block>
    </group>
  );
}

export function Wash() {
  return (
    <ZoneShell zone={zoneById.wash} surface="asphalt" footprint={[10, 5]} hit={[10, 3.4, 5]}>
      <WashModel />
    </ZoneShell>
  );
}
