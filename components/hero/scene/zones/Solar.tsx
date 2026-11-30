"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { zoneById } from "@/content/zones";
import { ZoneShell } from "../ZoneShell";
import { Block } from "../primitives";
import { useZoneKit } from "../context";
import { C, THEME } from "../palette";

const COLS = [-3.6, -1.8, 0, 1.8, 3.6];
const ROWS = [-1.7, 0, 1.7];
const TILT = -0.42;
const HEIGHT = 1.7;

function cellTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = THEME.solarPanel;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = THEME.solarCell;
  ctx.lineWidth = 2;
  for (let i = 0; i <= 6; i++) {
    const p = (i / 6) * 128;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 128);
    ctx.stroke();
  }
  for (let i = 0; i <= 4; i++) {
    const p = (i / 4) * 128;
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(128, p);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function SolarModel() {
  const { mats, anim } = useZoneKit();
  const count = COLS.length * ROWS.length;
  const panelRef = useRef<THREE.InstancedMesh>(null);
  const shineRef = useRef<THREE.InstancedMesh>(null);

  const panelMat = useMemo(() => {
    const map = cellTexture();
    return new THREE.MeshStandardMaterial({
      map,
      color: new THREE.Color("#FFFFFF"),
      metalness: 0.35,
      roughness: 0.35,
      emissive: C.amber,
      emissiveIntensity: 0,
    });
  }, []);
  const shineMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );
  useEffect(
    () => () => {
      panelMat.map?.dispose();
      panelMat.dispose();
      shineMat.dispose();
    },
    [panelMat, shineMat],
  );

  const positions = useMemo(
    () => ROWS.flatMap((z) => COLS.map((x) => new THREE.Vector3(x, HEIGHT, z))),
    [],
  );

  useEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(TILT, 0, 0));
    positions.forEach((p, i) => {
      m.compose(p, q, new THREE.Vector3(1, 1, 1));
      panelRef.current?.setMatrixAt(i, m);
      m.compose(p.clone().add(new THREE.Vector3(0, 0.045, 0)), q, new THREE.Vector3(1, 1, 1));
      shineRef.current?.setMatrixAt(i, m);
      shineRef.current?.setColorAt(i, new THREE.Color(0, 0, 0));
    });
    if (panelRef.current) panelRef.current.instanceMatrix.needsUpdate = true;
    if (shineRef.current) {
      shineRef.current.instanceMatrix.needsUpdate = true;
      if (shineRef.current.instanceColor) shineRef.current.instanceColor.needsUpdate = true;
    }
  }, [positions]);

  const col = useMemo(() => new THREE.Color(), []);
  useFrame(({ clock }) => {
    const { a, lvl, d } = anim.current;
    const t = clock.elapsedTime * (0.8 + 1.6 * a);
    panelMat.emissiveIntensity = 0.06 * a * (1 - 0.5 * d);
    const sh = shineRef.current;
    if (!sh) return;
    positions.forEach((p, i) => {
      // diagonal sweep of light across the array = "panels shimmer"
      const w = Math.sin(t * 1.4 - p.x * 0.45 - p.z * 0.6);
      const s = Math.pow(Math.max(0, w), 10) * (0.12 + 0.9 * lvl);
      col.copy(C.white).multiplyScalar(s * 0.8);
      sh.setColorAt(i, col);
    });
    if (sh.instanceColor) sh.instanceColor.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={panelRef} args={[undefined, undefined, count]} material={panelMat}>
        <boxGeometry args={[1.7, 0.06, 1.5]} />
      </instancedMesh>
      <instancedMesh ref={shineRef} args={[undefined, undefined, count]} material={shineMat}>
        <boxGeometry args={[1.66, 0.005, 1.46]} />
      </instancedMesh>
      {/* frame: posts + beams */}
      {ROWS.map((z) => (
        <group key={z}>
          {COLS.map((x) => (
            <Block key={x} size={[0.1, HEIGHT - 0.2, 0.1]} position={[x, 0, z]} material={mats.light} />
          ))}
          <Block size={[9.2, 0.08, 0.08]} position={[0, HEIGHT - 0.25, z]} material={mats.light} edges={mats.edgeSoft} />
        </group>
      ))}
      {/* inverter cabinet */}
      <Block size={[1, 1.1, 0.6]} position={[5.3, 0, 1.6]} material={mats.body} edges={mats.edge} />
      <Block size={[0.5, 0.06, 0.02]} position={[5.3, 0.8, 1.91]} material={mats.glow} />
    </group>
  );
}

export function Solar() {
  return (
    <ZoneShell zone={zoneById.solar} surface="grass" footprint={[11.6, 6.6]} hit={[11.6, 2.6, 6.6]}>
      <SolarModel />
    </ZoneShell>
  );
}
