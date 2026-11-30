"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { zoneById } from "@/content/zones";
import { numbers } from "@/content/numbers";
import { ZoneShell } from "../ZoneShell";
import { Block, useLabelTexture } from "../primitives";
import { useZoneKit } from "../context";
import { C, THEME, glowGain } from "../palette";

// Load profile across a day: unmanaged spikes vs eQ-managed (flattened under the limit).
const UNMANAGED = [0.9, 1.0, 1.1, 2.6, 3.4, 2.2, 1.2, 1.0, 1.4, 2.9, 3.6, 2.4, 1.3, 1.0];
const LIMIT = 2.1;
const MANAGED = UNMANAGED.map((v, i) => Math.min(v * 0.7 + 0.35, LIMIT - 0.22 - 0.14 * Math.abs(Math.sin(i * 1.7))));
const COL_W = 0.22;

/** Lattice-ish pylon: mast + two crossarms. Returns world-space wire anchor points. */
function Pylon({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  const { mats } = useZoneKit();
  return (
    <group position={position} rotation-y={rotation}>
      <Block size={[0.5, 0.3, 0.5]} material={mats.dark} />
      <mesh position={[0, 3.2, 0]} material={mats.line}>
        <cylinderGeometry args={[0.06, 0.22, 6.4, 4]} />
      </mesh>
      <mesh position={[0, 5.6, 0]} material={mats.line}>
        <boxGeometry args={[2.6, 0.08, 0.08]} />
      </mesh>
      <mesh position={[0, 4.7, 0]} material={mats.line}>
        <boxGeometry args={[2, 0.08, 0.08]} />
      </mesh>
    </group>
  );
}

function wirePoints(a: THREE.Vector3, b: THREE.Vector3, sag: number, seg = 16) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    const p = a.clone().lerp(b, t);
    p.y -= Math.sin(Math.PI * t) * sag;
    pts.push(p);
  }
  return pts;
}

// Pylon line heading off to the horizon (local coords, relative to zone centre).
const PYLONS: [number, number][] = [
  [-3.2, -2.8],
  [-9, -9],
  [-16, -16],
  [-24, -23.5],
  [-33, -31.5],
];

function GridModel() {
  const { mats, anim } = useZoneKit();
  const cols = useRef<THREE.InstancedMesh>(null);
  const limitLine = useRef<THREE.Mesh>(null);
  const tex = useLabelTexture(`GRID LIMIT ${numbers.grid.limit} kW`, { width: 1024, size: 64, color: "#B2690A" });
  const labelMat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }),
    [tex],
  );
  const limitMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: C.amber.clone(), toneMapped: false, transparent: true }),
    [],
  );
  const colMat = useMemo(() => new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), []);
  useEffect(
    () => () => void (labelMat.dispose(), tex?.dispose(), limitMat.dispose(), colMat.dispose()),
    [labelMat, tex, limitMat, colMat],
  );

  const wires = useMemo(() => {
    const yaw = Math.atan2(1, 1); // pylons line runs along (-1,-1); arms perpendicular
    const perp = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const anchors = PYLONS.map(([x, z]) => new THREE.Vector3(x, 0, z));
    const mat = new THREE.LineBasicMaterial({ color: new THREE.Color(THEME.line), transparent: true, opacity: 0.9 });
    const lines: THREE.Line[] = [];
    for (const [h, w] of [
      [5.6, 1.2],
      [5.6, -1.2],
      [4.7, 0.9],
      [4.7, -0.9],
    ] as const) {
      for (let i = 0; i < anchors.length - 1; i++) {
        const a = anchors[i].clone().addScaledVector(perp, w).setY(h);
        const b = anchors[i + 1].clone().addScaledVector(perp, w).setY(h);
        const geo = new THREE.BufferGeometry().setFromPoints(wirePoints(a, b, 0.7));
        lines.push(new THREE.Line(geo, mat));
      }
    }
    return { lines, mat, yaw };
  }, []);
  useEffect(() => () => void (wires.lines.forEach((l) => l.geometry.dispose()), wires.mat.dispose()), [wires]);

  const m = useMemo(() => new THREE.Matrix4(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const s = useMemo(() => new THREE.Vector3(), []);
  const col = useMemo(() => new THREE.Color(), []);
  const managed = useRef(0);

  useFrame(({ clock }, dt) => {
    const { a, lvl } = anim.current;
    // Open zone: the profile is "managed" and flattens below the limit.
    managed.current = THREE.MathUtils.lerp(managed.current, a, 1 - Math.exp(-2 * dt));
    const k = managed.current;
    const t = clock.elapsedTime;
    const inst = cols.current;
    if (inst) {
      UNMANAGED.forEach((u, i) => {
        const wobble = 1 + 0.04 * Math.sin(t * 2 + i) * (1 - k);
        const h = THREE.MathUtils.lerp(u, MANAGED[i], k) * wobble;
        v.set((i - (UNMANAGED.length - 1) / 2) * (COL_W + 0.12), h / 2, 0);
        s.set(1, h, 1);
        m.compose(v, q, s);
        inst.setMatrixAt(i, m);
        if (h > LIMIT) col.set(THEME.overLimit);
        else col.copy(C.amberDeep).multiplyScalar(glowGain(0.7 + 1.3 * lvl));
        inst.setColorAt(i, col);
      });
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    }
    limitMat.color.copy(C.amberDeep).multiplyScalar(glowGain(1.2 + 2 * lvl));
    limitMat.opacity = 0.75 + 0.25 * Math.sin(t * 3) * a;
  });

  const chartW = UNMANAGED.length * (COL_W + 0.12);

  return (
    <group>
      {/* substation yard */}
      <Block size={[7.6, 0.06, 5]} position={[0.6, 0, -0.6]} material={mats.dark} edges={mats.edgeSoft} />
      {[-1.6, 0.6, 2.8].map((x) => (
        <group key={x} position={[x, 0.06, -1.6]}>
          <Block size={[1.3, 1.4, 1]} material={mats.body} edges={mats.edge} />
          {[-0.4, 0, 0.4].map((bx) => (
            <mesh key={bx} position={[bx, 1.75, 0]} material={mats.light}>
              <cylinderGeometry args={[0.07, 0.1, 0.7, 6]} />
            </mesh>
          ))}
          {/* cooling fins */}
          {[-0.45, -0.15, 0.15, 0.45].map((fx) => (
            <mesh key={fx} position={[fx, 0.7, 0.53]} material={mats.line}>
              <boxGeometry args={[0.04, 1.1, 0.06]} />
            </mesh>
          ))}
        </group>
      ))}
      {/* gantry */}
      {[-2.6, 3.8].map((x) => (
        <mesh key={x} position={[x, 1.7, -1.6]} material={mats.line}>
          <boxGeometry args={[0.1, 3.4, 0.1]} />
        </mesh>
      ))}
      <mesh position={[0.6, 3.35, -1.6]} material={mats.line}>
        <boxGeometry args={[6.5, 0.08, 0.08]} />
      </mesh>
      {/* load chart with GRID LIMIT line */}
      <group position={[0.6, 0.06, 1.6]}>
        <instancedMesh ref={cols} args={[undefined, undefined, UNMANAGED.length]} material={colMat}>
          <boxGeometry args={[COL_W, 1, 0.08]} />
        </instancedMesh>
        <mesh ref={limitLine} position={[0, LIMIT, 0]} material={limitMat}>
          <boxGeometry args={[chartW + 0.6, 0.04, 0.04]} />
        </mesh>
        <mesh position={[chartW / 2 - 0.9, LIMIT + 0.32, 0]} material={labelMat}>
          <planeGeometry args={[2.6, 0.32]} />
        </mesh>
      </group>
      {/* HV line to the horizon */}
      {PYLONS.map(([x, z], i) => (
        <Pylon key={i} position={[x, 0, z]} rotation={wires.yaw} />
      ))}
      {wires.lines.map((l, i) => (
        <primitive key={i} object={l} />
      ))}
    </group>
  );
}

export function Grid() {
  return (
    <ZoneShell zone={zoneById.grid} surface="gravel" footprint={[10, 8]} hit={[10, 4.2, 8]} labelHeight={6.6}>
      <GridModel />
    </ZoneShell>
  );
}
