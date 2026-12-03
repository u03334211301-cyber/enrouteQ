"use client";

import { forwardRef, Suspense, useMemo } from "react";
import * as THREE from "three";
import { Block } from "../primitives";
import { useZoneKit } from "../context";
import { THEME } from "../palette";
import { useCarModel, useModel, useTruckModel } from "../models";

/* Shared vehicle materials (module level: one instance for the whole city). */
const wheelGeo = new THREE.CylinderGeometry(1, 1, 1, 14).rotateZ(Math.PI / 2);
/** Rebuilt when the scene theme changes (light/dark). */
let proc: { mode: string; wheel: THREE.MeshStandardMaterial; paints: THREE.MeshStandardMaterial[] } | null = null;
function procMats() {
  if (!proc || proc.mode !== THEME.mode) {
    proc = {
      mode: THEME.mode,
      wheel: new THREE.MeshStandardMaterial({ color: THEME.wheel, roughness: 0.8 }),
      paints: THEME.carPaint.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.32, metalness: 0.55 })),
    };
  }
  return proc;
}
const headlight = new THREE.MeshBasicMaterial({ color: "#FFF6E2", toneMapped: false });

function Wheel({ x, z, r, w }: { x: number; z: number; r: number; w: number }) {
  return <mesh geometry={wheelGeo} material={procMats().wheel} position={[x, r, z]} scale={[w, r, r]} />;
}

/** Stylised e-bus, length along +z (front = +z). Bottom at y=0. */
const ProceduralBus = forwardRef<THREE.Group, { chargeRef?: React.Ref<THREE.Mesh> } & { position?: [number, number, number]; rotation?: [number, number, number] }>(
  function ProceduralBus({ chargeRef, ...props }, ref) {
    const { mats } = useZoneKit();
    const L = 4.4;
    return (
      <group ref={ref} {...props}>
        {/* wheels */}
        {[-1.4, 1.4].map((z) =>
          [-0.52, 0.52].map((x) => <Wheel key={`${x}${z}`} x={x} z={z} r={0.2} w={0.16} />),
        )}
        <Block size={[1.15, 1.15, L]} position={[0, 0.22, 0]} material={mats.light} edges={mats.edgeSoft} />
        {/* window band */}
        <Block size={[1.18, 0.34, L - 0.6]} position={[0, 0.82, -0.1]} material={mats.glass} />
        {/* brand stripe */}
        <Block size={[1.17, 0.07, L - 0.2]} position={[0, 0.5, 0]} material={mats.glow} />
        {/* windscreen */}
        <Block size={[1.0, 0.5, 0.04]} position={[0, 0.72, L / 2 + 0.01]} material={mats.glass} />
        {/* headlights */}
        <Block size={[0.18, 0.06, 0.04]} position={[-0.38, 0.38, L / 2 + 0.02]} material={headlight} />
        <Block size={[0.18, 0.06, 0.04]} position={[0.38, 0.38, L / 2 + 0.02]} material={headlight} />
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
const ProceduralCar = forwardRef<
  THREE.Group,
  { position?: [number, number, number]; rotation?: [number, number, number]; paint?: number }
>(function ProceduralCar({ paint = 0, ...props }, ref) {
    const { mats } = useZoneKit();
    return (
      <group ref={ref} {...props}>
        {[-0.6, 0.6].map((z) =>
          [-0.38, 0.38].map((x) => <Wheel key={`${x}${z}`} x={x} z={z} r={0.15} w={0.1} />),
        )}
        <Block size={[0.82, 0.36, 1.8]} position={[0, 0.14, 0]} material={procMats().paints[paint % procMats().paints.length]} />
        <Block size={[0.72, 0.3, 0.95]} position={[0, 0.5, -0.1]} material={mats.glass} />
        <Block size={[0.14, 0.05, 0.03]} position={[-0.26, 0.32, 0.91]} material={headlight} />
        <Block size={[0.14, 0.05, 0.03]} position={[0.26, 0.32, 0.91]} material={headlight} />
      </group>
    );
});

/** Charger pedestal with an amber screen strip and a cyan "live" dot on top. */
function ProceduralCharger({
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

/* ---------------- Real models (with the procedural versions as loading fallbacks) ---------------- */

type Pose = { position?: [number, number, number]; rotation?: [number, number, number] };

function ModelBus({ chargeRef }: { chargeRef?: React.Ref<THREE.Mesh> }) {
  const { mats } = useZoneKit();
  const tpl = useModel("bus");
  const obj = useMemo(() => tpl.clone(true), [tpl]);
  const L = 4.4;
  return (
    <group>
      <primitive object={obj} />
      {/* roof state-of-charge bar (scaled in z by the depot) */}
      <group position={[0, 1.34, -L / 2 + 0.4]}>
        <mesh ref={chargeRef} material={mats.glow} position={[0, 0.03, 0]}>
          <boxGeometry args={[0.12, 0.04, 1]} />
        </mesh>
      </group>
    </group>
  );
}

/** E-bus, length along +z (front = +z). Bottom at y=0. */
export const Bus = forwardRef<THREE.Group, { chargeRef?: React.Ref<THREE.Mesh> } & Pose>(function Bus(
  { chargeRef, ...pose },
  ref,
) {
  return (
    <group ref={ref} {...pose}>
      <Suspense fallback={<ProceduralBus chargeRef={chargeRef} />}>
        <ModelBus chargeRef={chargeRef} />
      </Suspense>
    </group>
  );
});

export function ModelCar({ paint }: { paint: number }) {
  const tpl = useCarModel(paint);
  const obj = useMemo(() => tpl.clone(true), [tpl]);
  return <primitive object={obj} />;
}

/** Passenger car, length along +z. Works inside or outside a zone. */
export const Car = forwardRef<THREE.Group, Pose & { paint?: number }>(function Car({ paint = 0, ...pose }, ref) {
  return (
    <group ref={ref} {...pose}>
      <Suspense fallback={<ProceduralCar paint={paint} />}>
        <ModelCar paint={paint} />
      </Suspense>
    </group>
  );
});

function ModelCharger({ liveRef }: { liveRef?: React.Ref<THREE.Mesh> }) {
  const { mats } = useZoneKit();
  const tpl = useModel("charger");
  const obj = useMemo(() => tpl.clone(true), [tpl]);
  return (
    <group>
      <primitive object={obj} />
      <mesh ref={liveRef} position={[0, 1.24, 0]} material={mats.live}>
        <sphereGeometry args={[0.05, 10, 10]} />
      </mesh>
    </group>
  );
}

/** DC fast charger with a cyan "live" dot on top. Faces +z. */
export function Charger({
  position,
  rotation,
  liveRef,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  liveRef?: React.Ref<THREE.Mesh>;
}) {
  return (
    <group position={position} rotation={rotation}>
      <Suspense fallback={<ProceduralCharger position={[0, 0, 0]} liveRef={liveRef} />}>
        <ModelCharger liveRef={liveRef} />
      </Suspense>
    </group>
  );
}

/** Box truck (logistics), length along +z. */
export function ModelTruck() {
  const tpl = useTruckModel();
  const obj = useMemo(() => tpl.clone(true), [tpl]);
  return <primitive object={obj} />;
}
