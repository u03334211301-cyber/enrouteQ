"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { Zone } from "@/content/zones";
import { C, THEME, damp, glowGain } from "./palette";
import { useScene, ZoneKitContext, type ZoneAnim, type ZoneKit } from "./context";
import { boxGeo, roundedRectPoints } from "./primitives";

const hitMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

function makeMaterials() {
  return {
    body: new THREE.MeshStandardMaterial({
      color: new THREE.Color(THEME.building),
      roughness: 0.85,
      metalness: 0.05,
      emissive: new THREE.Color(THEME.buildingEmissive),
      emissiveIntensity: 0.04,
    }),
    dark: new THREE.MeshStandardMaterial({
      color: new THREE.Color(THEME.base),
      roughness: 0.9,
      metalness: 0.05,
    }),
    light: new THREE.MeshStandardMaterial({
      color: new THREE.Color(THEME.vehicle),
      roughness: 0.5,
      metalness: 0.1,
      emissive: new THREE.Color(THEME.buildingEmissive),
      emissiveIntensity: 0.05,
    }),
    glass: new THREE.MeshStandardMaterial({
      color: new THREE.Color(THEME.glass),
      roughness: 0.15,
      metalness: 0.4,
      emissive: C.amber.clone(),
      emissiveIntensity: 0,
    }),
    glow: new THREE.MeshBasicMaterial({ color: C.amberDeep.clone(), toneMapped: false }),
    live: new THREE.MeshBasicMaterial({ color: C.signal.clone(), toneMapped: false }),
    line: new THREE.MeshBasicMaterial({ color: new THREE.Color(THEME.line), toneMapped: false }),
    edge: new THREE.LineBasicMaterial({
      color: new THREE.Color(THEME.edgeIdle),
      transparent: true,
      opacity: 0.8,
      toneMapped: false,
    }),
    edgeSoft: new THREE.LineBasicMaterial({
      color: new THREE.Color(THEME.edgeIdle),
      transparent: true,
      opacity: 0.55,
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
  surface = "paving",
  children,
}: {
  zone: Zone;
  /** Ground under the place: asphalt yard, gravel, grass or paving. */
  surface?: keyof typeof THEME.surface;
  footprint: [number, number];
  hit: [number, number, number];
  labelHeight?: number;
  children: ReactNode;
}) {
  const { activeId, hoveredId, setHovered, select, mobile } = useScene();
  const mats = useMemo(() => makeMaterials(), []);
  const { EDGE_IDLE, LINE_IDLE } = useMemo(
    () => ({ EDGE_IDLE: new THREE.Color(THEME.edgeIdle), LINE_IDLE: new THREE.Color(THEME.line) }),
    [],
  );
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
      color: C.amberDeep.clone(),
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
        color: new THREE.Color(THEME.surface[surface]),
        roughness: 0.95,
      }),
    [surface],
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

    const focus = Math.min(1, s.h + s.a);
    // Idle: calm grey line work. Hover / open: edges turn amber.
    mats.edge.color.copy(tmp.copy(EDGE_IDLE).lerp(C.amberDeep, focus));
    mats.edge.opacity = (0.75 + 0.25 * focus) * (1 - 0.5 * s.d);
    mats.edgeSoft.color.copy(tmp.copy(EDGE_IDLE).lerp(C.amberDeep, focus * 0.45));
    mats.edgeSoft.opacity = (0.5 + 0.2 * focus) * (1 - 0.5 * s.d);
    mats.line.color.copy(tmp.copy(LINE_IDLE).lerp(C.amberDeep, focus * 0.35));
    mats.glow.color.copy(C.amberDeep).multiplyScalar(glowGain(0.9 + 2.2 * lvl) * (1 - 0.35 * s.d));
    mats.live.color.copy(C.signal).multiplyScalar(glowGain(0.8 + 1.8 * lvl));
    mats.body.emissiveIntensity = 0.04 + 0.08 * focus;
    mats.light.emissiveIntensity = 0.05 + 0.08 * focus;

    const om = outline.material as THREE.LineBasicMaterial;
    om.opacity = Math.min(1, 0.05 + 0.95 * s.h + 0.7 * s.a) * (1 - 0.7 * s.d);
    om.color.copy(C.amberDeep);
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
