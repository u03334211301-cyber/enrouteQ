"use client";

import { forwardRef } from "react";
import * as THREE from "three";
import { Block } from "../primitives";
import { useZoneKit } from "../context";

/** Stylised e-bus, length along +z (front = +z). Bottom at y=0. */
export const Bus = forwardRef<THREE.Group, { chargeRef?: React.Ref<THREE.Mesh> } & { position?: [number, number, number]; rotation?: [number, number, number] }>(
  function Bus({ chargeRef, ...props }, ref) {
    const { mats } = useZoneKit();
    const L = 4.4;
    return (
      <group ref={ref} {...props}>
        {/* wheels */}
        {[-1.4, 1.4].map((z) =>
          [-0.5, 0.5].map((x) => (
            <Block key={`${x}${z}`} size={[0.16, 0.36, 0.36]} position={[x, 0, z]} material={mats.dark} />
          )),
        )}
        <Block size={[1.15, 1.15, L]} position={[0, 0.22, 0]} material={mats.light} edges={mats.edgeSoft} />
        {/* window band */}
        <Block size={[1.18, 0.34, L - 0.6]} position={[0, 0.82, -0.1]} material={mats.glass} />
        {/* windscreen */}
        <Block size={[1.0, 0.5, 0.04]} position={[0, 0.72, L / 2 + 0.01]} material={mats.glass} />
        {/* headlights */}
        <Block size={[0.18, 0.06, 0.04]} position={[-0.38, 0.38, L / 2 + 0.02]} material={mats.glow} />
        <Block size={[0.18, 0.06, 0.04]} position={[0.38, 0.38, L / 2 + 0.02]} material={mats.glow} />
        {/* roof state-of-charge bar (scaled in z by parent) */}
        <group position={[0, 1.4, -L / 2 + 0.3]}>
          <mesh ref={chargeRef} material={mats.glow} position={[0, 0.03, 0]}>
            <boxGeometry args={[0.14, 0.05, 1]} />
          </mesh>
        </group>
      </group>
    );
  },
);

/** Small car, length along +z. */
export const Car = forwardRef<THREE.Group, { position?: [number, number, number]; rotation?: [number, number, number] }>(
  function Car(props, ref) {
    const { mats } = useZoneKit();
    return (
      <group ref={ref} {...props}>
        <Block size={[0.82, 0.38, 1.8]} position={[0, 0.12, 0]} material={mats.light} edges={mats.edgeSoft} />
        <Block size={[0.72, 0.3, 0.95]} position={[0, 0.5, -0.1]} material={mats.glass} />
        <Block size={[0.14, 0.05, 0.03]} position={[-0.26, 0.32, 0.91]} material={mats.glow} />
        <Block size={[0.14, 0.05, 0.03]} position={[0.26, 0.32, 0.91]} material={mats.glow} />
      </group>
    );
  },
);

/** Charger pedestal with an amber screen strip and a cyan "live" dot on top. */
export function Charger({
  position,
  rotation,
  liveRef,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  liveRef?: React.Ref<THREE.Mesh>;
}) {
  const { mats } = useZoneKit();
  return (
    <group position={position} rotation={rotation}>
      <Block size={[0.36, 1.3, 0.26]} material={mats.light} edges={mats.edge} />
      <Block size={[0.22, 0.32, 0.02]} position={[0, 0.75, 0.14]} material={mats.glow} />
      <mesh ref={liveRef} position={[0, 1.42, 0]} material={mats.live}>
        <sphereGeometry args={[0.06, 10, 10]} />
      </mesh>
    </group>
  );
}
