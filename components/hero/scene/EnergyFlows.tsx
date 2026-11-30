"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import type { Line2 } from "three-stdlib";
import type { ZoneId } from "@/content/zones";
import { C, THEME, damp, glowGain } from "./palette";
import { useScene } from "./context";

/** Where lines attach on each place (world coords). Update if you move a zone. */
const PORTS: Record<ZoneId, [number, number, number]> = {
  grid: [-18.4, 3.4, -4.6],
  battery: [-8, 1.7, -0.5],
  depot: [5, 3.55, 3.2],
  charging: [16.5, 3.1, 1],
  solar: [4, 1.9, -6.5],
  wash: [15.5, 2.9, -8.5],
  eq: [-5, 10.3, -12.5],
};

const DATA = new THREE.Color(THEME.dataLine);

type Flow = { from: ZoneId; to: ZoneId; kind: "energy" | "data"; arc?: number };

/** Energy: grid → battery → chargers → vehicles, solar → battery. Data: eQ → every site. */
const FLOWS: Flow[] = [
  { from: "grid", to: "battery", kind: "energy" },
  { from: "solar", to: "battery", kind: "energy" },
  { from: "battery", to: "depot", kind: "energy" },
  { from: "battery", to: "charging", kind: "energy", arc: 0.32 },
  { from: "solar", to: "depot", kind: "energy", arc: 0.5 },
  { from: "battery", to: "wash", kind: "energy", arc: 0.3 },
  { from: "eq", to: "grid", kind: "data" },
  { from: "eq", to: "battery", kind: "data" },
  { from: "eq", to: "solar", kind: "data" },
  { from: "eq", to: "depot", kind: "data" },
  { from: "eq", to: "charging", kind: "data" },
  { from: "eq", to: "wash", kind: "data" },
];

function curvePoints(a: THREE.Vector3, b: THREE.Vector3, arc: number) {
  const mid = a.clone().lerp(b, 0.5);
  mid.y += a.distanceTo(b) * arc + 0.6;
  return new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(56);
}

function FlowLine({ flow }: { flow: Flow }) {
  const { activeId, hoveredId, reducedMotion } = useScene();
  const dashRef = useRef<Line2>(null);
  const baseRef = useRef<Line2>(null);
  const glow = useRef(0);
  const energy = flow.kind === "energy";

  const points = useMemo(
    () =>
      curvePoints(
        new THREE.Vector3(...PORTS[flow.from]),
        new THREE.Vector3(...PORTS[flow.to]),
        flow.arc ?? (energy ? 0.22 : 0.12),
      ),
    [flow, energy],
  );
  const length = useMemo(() => {
    let l = 0;
    for (let i = 1; i < points.length; i++) l += points[i].distanceTo(points[i - 1]);
    return l;
  }, [points]);

  const focus = activeId ?? hoveredId;
  const involved = focus === flow.from || focus === flow.to;
  const eqFocus = focus === "eq";
  const target = energy
    ? focus === null
      ? 0.55
      : involved
        ? 1
        : eqFocus
          ? 0.5
          : 0.18
    : eqFocus
      ? 1
      : involved
        ? 0.45
        : 0.1;
  const baseColor = energy ? C.amberDeep : DATA;
  const tmp = useMemo(() => new THREE.Color(), []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    glow.current = damp(glow.current, target, 4, dt);
    const g = glow.current;
    const dm = dashRef.current?.material;
    if (dm) {
      if (!reducedMotion) dm.dashOffset -= dt * (energy ? 1.2 + 3.5 * g : 2 + 5 * g);
      dm.opacity = Math.min(1, energy ? 0.35 + g * 0.8 : g * 0.9);
      dm.color.copy(tmp.copy(baseColor).multiplyScalar(energy ? glowGain(0.9 + 2.2 * g) : 1));
      dm.linewidth = energy ? 2 + 1.8 * g : 1.2 + 0.8 * g;
    }
    const bm = baseRef.current?.material;
    if (bm) bm.opacity = (energy ? 0.18 : 0.06) + 0.2 * g;
  });

  return (
    <group>
      <Line
        ref={baseRef}
        points={points}
        color={energy ? C.amberDeep : DATA}
        lineWidth={1}
        transparent
        opacity={0.15}
        toneMapped={false}
        depthWrite={false}
      />
      <Line
        ref={dashRef}
        points={points}
        color={baseColor}
        lineWidth={1.6}
        dashed
        dashScale={1}
        dashSize={energy ? 0.9 : 0.25}
        gapSize={energy ? Math.max(1.2, length / 9) : 0.9}
        transparent
        opacity={0.6}
        toneMapped={false}
        depthWrite={false}
      />
    </group>
  );
}

export function EnergyFlows({ showData = true }: { showData?: boolean }) {
  return (
    <group>
      {FLOWS.filter((f) => showData || f.kind === "energy").map((f) => (
        <FlowLine key={`${f.from}-${f.to}`} flow={f} />
      ))}
    </group>
  );
}
