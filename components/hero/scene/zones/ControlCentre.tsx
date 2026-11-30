"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { zoneById } from "@/content/zones";
import { ZoneShell } from "../ZoneShell";
import { Block } from "../primitives";
import { useZoneKit } from "../context";

const TOWER_H = 9;

function ControlModel() {
  const { mats, anim } = useZoneKit();
  const halo = useRef<THREE.Group>(null);
  const beacon = useRef<THREE.Mesh>(null);
  const bands = useRef<THREE.Group>(null);

  useFrame(({ clock }, dt) => {
    const { a, lvl } = anim.current;
    const t = clock.elapsedTime;
    if (halo.current) {
      halo.current.rotation.y += dt * (0.25 + 1.2 * a);
      halo.current.position.y = TOWER_H + 0.7 + Math.sin(t * 1.2) * 0.12;
    }
    if (beacon.current) {
      const p = 0.5 + 0.5 * Math.sin(t * 2.4);
      beacon.current.scale.setScalar(0.8 + 0.6 * p * (0.4 + lvl));
    }
    // light bands climbing the tower when eQ is in focus
    bands.current?.children.forEach((c, i) => {
      const w = Math.max(0, Math.sin(t * (1.5 + 2 * a) - i * 0.7));
      c.scale.x = c.scale.z = 1 + 0.025 * w * (0.3 + a);
    });
  });

  return (
    <group>
      <Block size={[5.2, 0.6, 5.2]} material={mats.body} edges={mats.edge} />
      {/* tower */}
      <Block size={[1.7, TOWER_H, 1.7]} position={[0, 0.6, 0]} material={mats.dark} edges={mats.edge} />
      <group ref={bands}>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} position={[0, 1.4 + i * 1.0, 0]} material={mats.glass}>
            <boxGeometry args={[1.76, 0.42, 1.76]} />
          </mesh>
        ))}
      </group>
      {/* vertical amber light strips on the corners */}
      {[
        [0.87, 0.87],
        [-0.87, 0.87],
        [0.87, -0.87],
        [-0.87, -0.87],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.6 + TOWER_H / 2, z]} material={mats.glow}>
          <boxGeometry args={[0.03, TOWER_H, 0.03]} />
        </mesh>
      ))}
      {/* halo ring */}
      <group ref={halo} position={[0, TOWER_H + 0.7, 0]}>
        <mesh rotation-x={Math.PI / 2} material={mats.glow}>
          <torusGeometry args={[1.6, 0.03, 8, 64]} />
        </mesh>
        <mesh rotation-x={Math.PI / 2 + 0.25} material={mats.line}>
          <torusGeometry args={[2.1, 0.015, 6, 64]} />
        </mesh>
      </group>
      {/* antenna + live beacon */}
      <mesh position={[0, TOWER_H + 1.1, 0]} material={mats.line}>
        <boxGeometry args={[0.05, 1.0, 0.05]} />
      </mesh>
      <mesh ref={beacon} position={[0, TOWER_H + 1.65, 0]} material={mats.live}>
        <sphereGeometry args={[0.11, 12, 12]} />
      </mesh>
      {/* operations wing */}
      <Block size={[2.6, 1.6, 1.8]} position={[2.6, 0.6, 1.1]} material={mats.body} edges={mats.edge}>
        <mesh position={[0, 1.2, 0.91]} material={mats.glass}>
          <boxGeometry args={[2.3, 0.5, 0.02]} />
        </mesh>
      </Block>
    </group>
  );
}

export function ControlCentre() {
  return (
    <ZoneShell zone={zoneById.eq} surface="paving" footprint={[6.6, 6.6]} hit={[6.6, 11.5, 6.6]} labelHeight={12.6}>
      <ControlModel />
    </ZoneShell>
  );
}
