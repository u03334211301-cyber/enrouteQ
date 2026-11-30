"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { Zone } from "@/content/zones";
import { C, damp } from "./palette";
import { useScene, ZoneKitContext, type ZoneAnim, type ZoneKit } from "./context";
import { boxGeo, roundedRectPoints } from "./primitives";

const hitMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

function makeMaterials() {
  return {
    body: new THREE.MeshStandardMaterial({
      color: C.surface,
      roughness: 0.72,
      metalness: 0.25,
      emissive: C.raised,
      emissiveIntensity: 0.2,
    }),
    dark: new THREE.MeshStandardMaterial({
      color: new THREE.Color("#121a23"),
      roughness: 0.85,
      metalness: 0.2,
    }),
    light: new THREE.MeshStandardMaterial({
      color: new THREE.Color("#3a4c60"),
      roughness: 0.55,
      metalness: 0.35,
      emissive: C.border,
      emissiveIntensity: 0.25,
    }),
    glass: new THREE.MeshStandardMaterial({
      color: C.blue,
      roughness: 0.2,
      metalness: 0.6,
      emissive: C.blue,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.7,
    }),
    glow: new THREE.MeshBasicMaterial({ color: C.amber.clone(), toneMapped: false }),
    live: new THREE.MeshBasicMaterial({ color: C.signal.clone(), toneMapped: false }),
    line: new THREE.MeshBasicMaterial({ color: C.border.clone(), toneMapped: false }),
    edge: new THREE.LineBasicMaterial({
      color: C.amber.clone(),
      transparent: true,
      opacity: 0.5,
      toneMapped: false,
    }),
    edgeSoft: new THREE.LineBasicMaterial({
      color: C.border.clone(),
      transparent: true,
      opacity: 0.9,
      toneMapped: false,
    }),
  };
}

const tmp = new THREE.Color();

/**
 * Wraps one place in the city: owns its materials, hover/click hit area,
 * footprint glow, floating label and the animated "how lit" level.
 */
export function ZoneShell({
  zone,
  footprint,
  hit,
  labelHeight,
  children,
}: {
  zone: Zone;
  footprint: [number, number];
  hit: [number, number, number];
  labelHeight?: number;
  children: ReactNode;
}) {
  const { activeId, hoveredId, setHovered, select, mobile } = useScene();
  const mats = useMemo(() => makeMaterials(), []);
  const anim = useRef<ZoneAnim>({ h: 0, a: 0, d: 0, lvl: 0 });
  const kit = useMemo<ZoneKit>(() => ({ id: zone.id, anim, mats }), [zone.id, mats]);

  const hovered = hoveredId === zone.id;
  const active = activeId === zone.id;
  const focusElsewhere = (activeId !== null && !active) || (hoveredId !== null && !hovered && !activeId);

  // Footprint: soft plate + rounded outline.
  const [fw, fd] = footprint;
  const outline = useMemo(() => {
    const geo = new THREE.BufferGeometry().setFromPoints(roundedRectPoints(fw, fd, 0.6));
    const mat = new THREE.LineBasicMaterial({
      color: C.amber.clone(),
      transparent: true,
      opacity: 0,
      toneMapped: false,
    });
    const line = new THREE.LineLoop(geo, mat);
    line.position.y = 0.03;
    return line;
  }, [fw, fd]);
  const plateMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: C.surface,
        roughness: 0.95,
        transparent: true,
        opacity: 0.55,
      }),
    [],
  );

  useEffect(
    () => () => {
      Object.values(mats).forEach((m) => m.dispose());
      outline.geometry.dispose();
      (outline.material as THREE.Material).dispose();
      plateMat.dispose();
    },
    [mats, outline, plateMat],
  );

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const s = anim.current;
    s.h = damp(s.h, hovered && !active ? 1 : 0, 8, dt);
    s.a = damp(s.a, active ? 1 : 0, 4, dt);
    s.d = damp(s.d, focusElsewhere ? 1 : 0, 5, dt);
    s.lvl = (0.15 + 0.6 * s.h + 0.85 * s.a) * (1 - 0.6 * s.d);
    const lvl = s.lvl;

    mats.edge.color.copy(C.amber).multiplyScalar(0.55 + 1.6 * lvl);
    mats.edge.opacity = 0.35 + 0.65 * Math.min(1, lvl * 1.4);
    mats.edgeSoft.color.copy(tmp.copy(C.border).lerp(C.amber, Math.min(1, s.h * 0.5 + s.a * 0.25)));
    mats.edgeSoft.opacity = 0.9 * (1 - 0.5 * s.d);
    mats.line.color.copy(mats.edgeSoft.color).multiplyScalar(1 - 0.4 * s.d);
    mats.glow.color.copy(C.amber).multiplyScalar(0.9 + 2.2 * lvl);
    mats.live.color.copy(C.signal).multiplyScalar(0.8 + 1.8 * lvl);
    mats.body.emissiveIntensity = (0.18 + 0.35 * s.h + 0.3 * s.a) * (1 - 0.6 * s.d);
    mats.light.emissiveIntensity = (0.25 + 0.4 * s.h + 0.3 * s.a) * (1 - 0.6 * s.d);
    mats.glass.emissiveIntensity = (0.3 + 0.5 * s.h + 0.6 * s.a) * (1 - 0.5 * s.d);

    const om = outline.material as THREE.LineBasicMaterial;
    om.opacity = Math.min(1, 0.12 + 0.9 * s.h + 0.6 * s.a) * (1 - 0.7 * s.d);
    om.color.copy(C.amber).multiplyScalar(1 + 1.5 * (s.h + s.a));
    plateMat.opacity = 0.45 + 0.25 * (s.h + s.a) - 0.2 * s.d;
  });

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(zone.id);
    document.body.style.cursor = "pointer";
  };
  const onOut = () => {
    setHovered(null);
    document.body.style.cursor = "";
  };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    select(zone.id);
  };

  // Reset cursor if unmounted while hovered.
  useEffect(() => () => void (document.body.style.cursor = ""), []);

  const [hw, hh, hd] = hit;

  return (
    <ZoneKitContext.Provider value={kit}>
      <group position={zone.position} name={`zone-${zone.id}`}>
        <mesh rotation-x={-Math.PI / 2} position-y={0.01} material={plateMat}>
          <planeGeometry args={[fw, fd]} />
        </mesh>
        <primitive object={outline} />
        {children}
        <mesh
          geometry={boxGeo(hw, hh, hd)}
          material={hitMaterial}
          position={[0, hh / 2, 0]}
          onPointerOver={onOver}
          onPointerOut={onOut}
          onClick={onClick}
        />
        {hovered && !active && !mobile && (
          <Html
            position={[0, labelHeight ?? hh + 0.8, 0]}
            center
            zIndexRange={[20, 10]}
            style={{ pointerEvents: "none" }}
          >
            <div className="zone-pill">
              <span className="zone-pill-dot" aria-hidden />
              {zone.name}
            </div>
          </Html>
        )}
      </group>
    </ZoneKitContext.Provider>
  );
}
