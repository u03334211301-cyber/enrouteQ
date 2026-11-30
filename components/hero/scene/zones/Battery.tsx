"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { zoneById } from "@/content/zones";
import { ZoneShell } from "../ZoneShell";
import { Block, useLabelTexture } from "../primitives";
import { useZoneKit } from "../context";

const BARS = 10;
const BAR_H = 0.62;
const UNITS = [
  { x: -1.95, label: "BESS 01", offset: 0 },
  { x: 1.95, label: "BESS 02", offset: 0.35 },
];

function Container({ x, label, barsRef }: { x: number; label: string; barsRef: (m: THREE.InstancedMesh | null) => void }) {
  const { mats } = useZoneKit();
  const tex = useLabelTexture(label, { size: 70, color: "#B2690A" });
  const labelMat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }),
    [tex],
  );
  useEffect(() => () => void (labelMat.dispose(), tex?.dispose()), [labelMat, tex]);

  return (
    <group position={[x, 0, 0]}>
      <Block size={[3.5, 0.12, 1.5]} material={mats.dark} />
      <Block size={[3.4, 1.35, 1.3]} position={[0, 0.12, 0]} material={mats.body} edges={mats.edge} />
      {/* ribbing */}
      {[-1.2, -0.4, 0.4, 1.2].map((rx) => (
        <mesh key={rx} position={[rx, 0.8, 0.656]} material={mats.line}>
          <boxGeometry args={[0.02, 1.2, 0.01]} />
        </mesh>
      ))}
      {/* label */}
      <mesh position={[0, 1.25, 0.66]} material={labelMat}>
        <planeGeometry args={[1.6, 0.4]} />
      </mesh>
      {/* SoC bars: background + fill */}
      <mesh position={[0, 0.3 + BAR_H / 2, 0.655]} material={mats.dark}>
        <boxGeometry args={[BARS * 0.22 + 0.08, BAR_H + 0.08, 0.01]} />
      </mesh>
      <instancedMesh ref={barsRef} args={[undefined, undefined, BARS]} material={mats.glow} position={[0, 0.3, 0.665]}>
        <boxGeometry args={[0.15, 1, 0.01]} />
      </instancedMesh>
      {/* cooling units on the roof */}
      {[-0.9, 0.9].map((cx) => (
        <group key={cx} position={[cx, 1.47, 0]}>
          <Block size={[0.9, 0.22, 0.9]} material={mats.light} edges={mats.edgeSoft} />
          <mesh position={[0, 0.23, 0]} rotation-x={-Math.PI / 2} material={mats.line}>
            <ringGeometry args={[0.24, 0.3, 24]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function BatteryModel() {
  const { mats, anim } = useZoneKit();
  const bars = useRef<(THREE.InstancedMesh | null)[]>([]);
  const level = useRef([0.45, 0.6]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const sc = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, dt) => {
    const { a } = anim.current;
    const t = clock.elapsedTime;
    UNITS.forEach((u, ui) => {
      // Idle: gentle charge/discharge. Open: bars fill up.
      const idle = 0.45 + 0.25 * Math.sin(t * 0.25 + u.offset * 6);
      const target = THREE.MathUtils.lerp(idle, 0.96, a);
      level.current[ui] = THREE.MathUtils.lerp(level.current[ui], target, 1 - Math.exp(-2.5 * dt));
      const inst = bars.current[ui];
      if (!inst) return;
      const lit = level.current[ui] * BARS;
      for (let i = 0; i < BARS; i++) {
        const f = THREE.MathUtils.clamp(lit - i, 0, 1);
        const h = Math.max(0.001, f * BAR_H);
        v.set((i - (BARS - 1) / 2) * 0.22, h / 2, 0);
        sc.set(1, h, 1);
        m.compose(v, q, sc);
        inst.setMatrixAt(i, m);
      }
      inst.instanceMatrix.needsUpdate = true;
    });
  });

  return (
    <group>
      {UNITS.map((u, i) => (
        <Container key={u.label} x={u.x} label={u.label} barsRef={(mesh) => void (bars.current[i] = mesh)} />
      ))}
      {/* inverter / transformer skid */}
      <Block size={[1.2, 1.1, 0.9]} position={[0, 0, -1.9]} material={mats.light} edges={mats.edgeSoft} />
      <Block size={[0.6, 0.05, 0.02]} position={[0, 0.8, -1.44]} material={mats.glow} />
      {/* fence posts */}
      {[-4.2, -2.1, 0, 2.1, 4.2].map((x) => (
        <mesh key={x} position={[x, 0.45, 2.2]} material={mats.line}>
          <boxGeometry args={[0.04, 0.9, 0.04]} />
        </mesh>
      ))}
      <mesh position={[0, 0.85, 2.2]} material={mats.line}>
        <boxGeometry args={[8.4, 0.03, 0.03]} />
      </mesh>
    </group>
  );
}

export function Battery() {
  return (
    <ZoneShell zone={zoneById.battery} surface="gravel" footprint={[9.4, 5.6]} hit={[9.4, 2.2, 5.6]}>
      <BatteryModel />
    </ZoneShell>
  );
}
