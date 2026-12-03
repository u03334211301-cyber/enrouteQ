"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { zoneById } from "@/content/zones";
import { C, THEME, damp } from "./palette";
import { useScene } from "./context";

/**
 * The sun and its rays charging the solar field.
 *
 * - The sun (Lime: brand colour reserved for the sun) sits low in the sky behind the
 *   district, where the overview camera can see it.
 * - Light beams run from the sun down onto the solar panels. Pulses of light travel
 *   along each beam and the panel glows where it lands ("the rays charge the solar").
 * - Subtle at rest; brighter and faster when Solar is hovered or open.
 *
 * Move the sun with SUN_POSITION. The key light (Environment.tsx → SunLight) uses
 * SUN_LIGHT_POSITION so shadows fall away from the sun.
 */
export const SUN_POSITION = new THREE.Vector3(-30, 15.5, -58);
/**
 * Key light comes from the sun's side of the sky. Sweden (≈59°N) gets a low sun: about
 * 20° above the horizon here (a spring or autumn afternoon in Stockholm), so shadows are
 * long and the light is warm even in the middle of the day.
 */
export const SUN_LIGHT_POSITION: [number, number, number] = [-30, 19, -42];

const SOLAR = zoneById.solar.position;
/** Where beams land: a 3 × 2 grid across the panel field (panel height ≈ 1.75). */
const TARGETS = [-3.6, 0, 3.6].flatMap((dx) =>
  [-1.7, 1.7].map((dz) => new THREE.Vector3(SOLAR[0] + dx, 1.8, SOLAR[2] + dz)),
);

const beamVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

// v = 1 at the sun, 0 at the panel. Bands of light travel toward the panel.
const beamFrag = /* glsl */ `
uniform float uTime;
uniform float uIntensity;
uniform float uPhase;
uniform vec3 uColor;
varying vec2 vUv;
void main() {
  float v = vUv.y;
  float bands = pow(fract(v * 5.0 + uTime * 0.55 + uPhase), 6.0);
  float body = 0.22 + 0.78 * bands;
  // fade in from the sun, stay strong toward the panel, soft cylinder edges
  float along = smoothstep(1.0, 0.55, v) * smoothstep(0.0, 0.04, v);
  float edge = pow(sin(vUv.x * 3.14159), 1.5);
  float a = uIntensity * body * along * edge;
  gl_FragColor = vec4(uColor * (0.8 + 0.6 * bands), a);
}`;

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.2, "rgba(255,255,255,0.55)");
  g.addColorStop(0.5, "rgba(255,255,255,0.12)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Sun() {
  const halo = useRef<THREE.Sprite>(null);
  const { disc, glow, wide } = useMemo(() => {
    const tex = glowTexture();
    return {
      disc: new THREE.MeshBasicMaterial({ color: C.lime.clone(), toneMapped: false, fog: false }),
      glow: new THREE.SpriteMaterial({
        map: tex,
        color: C.lime.clone(),
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        fog: false,
      }),
      wide: new THREE.SpriteMaterial({
        map: tex,
        color: new THREE.Color("#FFE3A8"),
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        fog: false,
      }),
    };
  }, []);
  useEffect(
    () => () => void (disc.dispose(), glow.map?.dispose(), glow.dispose(), wide.dispose()),
    [disc, glow, wide],
  );
  const { reducedMotion } = useScene();
  useFrame(({ clock }) => {
    if (!halo.current || reducedMotion) return;
    const s = 16 + Math.sin(clock.elapsedTime * 0.8) * 0.8;
    halo.current.scale.set(s, s, 1);
  });
  return (
    <group position={SUN_POSITION}>
      <mesh material={disc} renderOrder={2}>
        <sphereGeometry args={[1.6, 32, 32]} />
      </mesh>
      <sprite ref={halo} material={glow} scale={[16, 16, 1]} renderOrder={1} />
      <sprite material={wide} scale={[46, 46, 1]} renderOrder={0} />
    </group>
  );
}

function Beam({ to, phase }: { to: THREE.Vector3; phase: number }) {
  const { activeId, hoveredId, reducedMotion } = useScene();
  const level = useRef(0);
  const { geo, mat, pos, quat } = useMemo(() => {
    const dir = new THREE.Vector3().subVectors(SUN_POSITION, to);
    const len = dir.length();
    // radiusTop = sun end (thin), radiusBottom = panel end (wider pool of light)
    const geo = new THREE.CylinderGeometry(0.18, 0.95, len, 18, 1, true);
    const mat = new THREE.ShaderMaterial({
      vertexShader: beamVert,
      fragmentShader: beamFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0.3 },
        uPhase: { value: phase },
        uColor: { value: new THREE.Color("#FFE58A") },
      },
    });
    const pos = to.clone().addScaledVector(dir, 0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return { geo, mat, pos, quat };
  }, [to, phase]);
  useEffect(() => () => void (geo.dispose(), mat.dispose()), [geo, mat]);

  const focus = activeId ?? hoveredId;
  const target = focus === "solar" ? 1 : focus === null ? 0.45 : 0.1;

  useFrame(({ clock }, dt) => {
    level.current = damp(level.current, target, 3, Math.min(dt, 0.1));
    mat.uniforms.uIntensity.value = level.current * (0.45 + 0.35 * level.current) * THEME.beams;
    if (!reducedMotion) mat.uniforms.uTime.value = clock.elapsedTime * (0.7 + 1.3 * level.current);
  });

  return <mesh geometry={geo} material={mat} position={pos} quaternion={quat} renderOrder={3} />;
}

/** Soft pools of sunlight on the panels where the beams land, pulsing as energy arrives. */
function Impacts() {
  const { activeId, hoveredId, reducedMotion } = useScene();
  const ref = useRef<THREE.InstancedMesh>(null);
  const level = useRef(0);
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: glowTexture(),
        color: new THREE.Color("#FFE58A"),
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );
  useEffect(() => () => void (mat.map?.dispose(), mat.dispose()), [mat]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 - 0.3, 0, 0)), []);
  const s = useMemo(() => new THREE.Vector3(), []);
  const focus = activeId ?? hoveredId;
  const target = focus === "solar" ? 1 : focus === null ? 0.35 : 0.1;

  useFrame(({ clock }, dt) => {
    level.current = damp(level.current, target, 3, Math.min(dt, 0.1));
    const t = reducedMotion ? 0 : clock.elapsedTime;
    const inst = ref.current;
    if (!inst) return;
    TARGETS.forEach((p, i) => {
      const pulse = 0.75 + 0.25 * Math.sin(t * (2 + 2 * level.current) + i * 1.3);
      const k = 1.6 * pulse;
      s.set(k, k, 1);
      m.compose(p, q, s);
      inst.setMatrixAt(i, m);
    });
    inst.instanceMatrix.needsUpdate = true;
    mat.opacity = (0.25 + 0.6 * level.current) * (0.5 + 0.5 * THEME.beams);
  });

  return (
    <instancedMesh ref={ref} args={[undefined, mat, TARGETS.length]} renderOrder={4}>
      <planeGeometry args={[1, 1]} />
    </instancedMesh>
  );
}

export function SunRays() {
  return (
    <group>
      <Sun />
      {TARGETS.map((t, i) => (
        <Beam key={i} to={t} phase={i * 0.17} />
      ))}
      <Impacts />
    </group>
  );
}
