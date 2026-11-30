"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Grid } from "@react-three/drei";
import { C, THEME } from "./palette";

/* ---------------- Sky dome with glowing horizon ---------------- */

const skyVert = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const skyFrag = /* glsl */ `
uniform vec3 uTop;
uniform vec3 uHorizon;
uniform vec3 uGlow;
uniform vec3 uBelow;
uniform float uOffset;
varying vec3 vDir;
void main() {
  float h = normalize(vDir).y - uOffset;
  vec3 col = mix(uHorizon, uTop, smoothstep(0.0, 0.45, h));
  // warm glow hugging the horizon
  col = mix(col, uGlow, exp(-abs(h) * 30.0) * 0.35);
  col = h < 0.0 ? mix(col, uBelow, smoothstep(0.0, 0.04, -h)) : col;
  gl_FragColor = vec4(col, 1.0);
}`;

function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: skyVert,
        fragmentShader: skyFrag,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          uTop: { value: new THREE.Color(THEME.sky.top) },
          uHorizon: { value: new THREE.Color(THEME.sky.horizon) },
          uGlow: { value: new THREE.Color(THEME.sky.glow) },
          uBelow: { value: new THREE.Color(THEME.sky.below) },
          // the visible horizon sits slightly below eye level (see HorizonLine)
          uOffset: { value: -HORIZON_DROP },
        },
      }),
    [],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  return (
    <mesh material={mat} renderOrder={-10}>
      <sphereGeometry args={[260, 32, 16]} />
    </mesh>
  );
}

/* ---------------- Horizon line ---------------- */

const HORIZON_RADIUS = 230;
/** Approx. angle (as a direction y) of the line below eye level for the overview camera. */
const HORIZON_DROP = 0.06;

/** Thin glowing ring that follows the camera, so it always reads as a straight line. */
function HorizonLine() {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: C.amberDeep.clone(),
        toneMapped: false,
        fog: false,
        transparent: true,
        opacity: 0.75,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame(({ camera }) => {
    const m = ref.current;
    if (!m) return;
    m.position.set(camera.position.x, camera.position.y - HORIZON_DROP * HORIZON_RADIUS, camera.position.z);
  });
  return (
    <mesh ref={ref} material={mat} renderOrder={-5}>
      <cylinderGeometry args={[HORIZON_RADIUS, HORIZON_RADIUS, 0.28, 160, 1, true]} />
    </mesh>
  );
}

/* ---------------- Sun (Lime: the sun only) ---------------- */

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function Sun() {
  const { disc, halo } = useMemo(() => {
    const tex = glowTexture();
    return {
      disc: new THREE.MeshBasicMaterial({ color: C.lime.clone(), toneMapped: false, fog: false }),
      halo: new THREE.SpriteMaterial({
        map: tex,
        color: C.lime.clone(),
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        toneMapped: false,
        fog: false,
      }),
    };
  }, []);
  useEffect(() => () => void (disc.dispose(), halo.map?.dispose(), halo.dispose()), [disc, halo]);
  const pos: [number, number, number] = [-70, 9, -200];
  return (
    <group position={pos}>
      <mesh material={disc}>
        <sphereGeometry args={[2.6, 24, 24]} />
      </mesh>
      <sprite material={halo} scale={[38, 38, 1]} />
    </group>
  );
}

/* ---------------- Distant skyline silhouettes + window lights ---------------- */

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Skyline({ count }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const { mat, lightsGeo, lightsMat, boxes } = useMemo(() => {
    const rand = mulberry32(7);
    const boxes: { x: number; z: number; w: number; h: number; d: number; r: number }[] = [];
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = 100 + rand() * 60;
      const cluster = Math.pow(Math.abs(Math.sin(a * 2.5 + 1)), 3); // denser "downtown" clusters
      const h = 1.2 + rand() * 4 + cluster * 9 * rand();
      boxes.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, w: 2 + rand() * 4, h, d: 2 + rand() * 4, r: rand() * Math.PI });
    }
    const pts: number[] = [];
    const cols: number[] = [];
    const amber = C.amber;
    const white = C.white;
    for (const b of boxes) {
      const n = Math.floor(b.h * 0.9 * rand());
      for (let j = 0; j < n; j++) {
        const toCenter = new THREE.Vector2(-b.x, -b.z).normalize();
        pts.push(b.x + toCenter.x * (b.w / 2 + 0.05) + (rand() - 0.5) * b.w, 0.8 + rand() * (b.h - 1), b.z + toCenter.y * (b.d / 2 + 0.05) + (rand() - 0.5) * b.d * 0.4);
        const c = rand() > 0.55 ? amber : white;
        const k = 0.6 + rand() * 0.8;
        cols.push(c.r * k, c.g * k, c.b * k);
      }
    }
    const lightsGeo = new THREE.BufferGeometry();
    lightsGeo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    lightsGeo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    const lightsMat = new THREE.PointsMaterial({
      size: 0.38,
      vertexColors: true,
      toneMapped: false,
      transparent: true,
      opacity: 0.9,
      fog: false,
    });
    const mat = new THREE.MeshLambertMaterial({ color: new THREE.Color(THEME.skyline) });
    return { mat, lightsGeo, lightsMat, boxes };
  }, [count]);

  useEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    boxes.forEach((b, i) => {
      q.setFromEuler(new THREE.Euler(0, b.r, 0));
      m.compose(new THREE.Vector3(b.x, b.h / 2, b.z), q, new THREE.Vector3(b.w, b.h, b.d));
      ref.current?.setMatrixAt(i, m);
    });
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [boxes]);
  useEffect(() => () => void (mat.dispose(), lightsGeo.dispose(), lightsMat.dispose()), [mat, lightsGeo, lightsMat]);

  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, boxes.length]} material={mat}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
    </group>
  );
}

/* ---------------- Roads + traffic ---------------- */

const AVENUE_Z = 9.6;
const CROSS_X = 11.65;

function Roads() {
  const { road, mark, walk, curb } = useMemo(
    () => ({
      road: new THREE.MeshStandardMaterial({ color: new THREE.Color(THEME.road), roughness: 0.92 }),
      mark: new THREE.MeshStandardMaterial({ color: new THREE.Color("#F4F4F2"), roughness: 0.7 }),
      walk: new THREE.MeshStandardMaterial({ color: new THREE.Color(THEME.sidewalk), roughness: 0.95 }),
      curb: new THREE.MeshStandardMaterial({ color: new THREE.Color("#C9CCCB"), roughness: 0.9 }),
    }),
    [],
  );
  useEffect(
    () => () => void (road.dispose(), mark.dispose(), walk.dispose(), curb.dispose()),
    [road, mark, walk, curb],
  );
  const dashes = useMemo(() => Array.from({ length: 44 }, (_, i) => -66 + i * 3), []);
  const W = 3.2; // avenue width
  return (
    <group>
      {/* sidewalks with a slight curb */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[0, 0.06, AVENUE_Z + side * (W / 2 + 0.75)]} material={walk} receiveShadow>
            <boxGeometry args={[140, 0.12, 1.5]} />
          </mesh>
          <mesh position={[0, 0.07, AVENUE_Z + side * (W / 2 + 0.03)]} material={curb} receiveShadow>
            <boxGeometry args={[140, 0.14, 0.08]} />
          </mesh>
        </group>
      ))}
      {/* asphalt */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.008, AVENUE_Z]} material={road} receiveShadow>
        <planeGeometry args={[140, W]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[CROSS_X, 0.009, -2.2]} material={road} receiveShadow>
        <planeGeometry args={[1.8, 23.6]} />
      </mesh>
      {/* lane markings: dashed centre, solid edges */}
      {dashes.map((x) =>
        Math.abs(x - CROSS_X) < 2.5 ? null : (
          <mesh key={x} rotation-x={-Math.PI / 2} position={[x, 0.014, AVENUE_Z]} material={mark}>
            <planeGeometry args={[1.4, 0.07]} />
          </mesh>
        ),
      )}
      {[-1, 1].map((side) => (
        <mesh key={side} rotation-x={-Math.PI / 2} position={[0, 0.013, AVENUE_Z + side * (W / 2 - 0.15)]} material={mark}>
          <planeGeometry args={[140, 0.05]} />
        </mesh>
      ))}
      {/* zebra crossing at the junction */}
      {Array.from({ length: 7 }, (_, i) => (
        <mesh
          key={i}
          rotation-x={-Math.PI / 2}
          position={[CROSS_X - 2.4, 0.015, AVENUE_Z - W / 2 + 0.35 + i * 0.42]}
          material={mark}
        >
          <planeGeometry args={[1.1, 0.22]} />
        </mesh>
      ))}
    </group>
  );
}

function Traffic({ count, reducedMotion }: { count: number; reducedMotion: boolean }) {
  const cars = useRef<(THREE.Group | null)[]>([]);
  const mats = useMemo(
    () => ({
      paints: THEME.carPaint.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.32, metalness: 0.55 })),
      wheel: new THREE.MeshStandardMaterial({ color: THEME.wheel, roughness: 0.8 }),
      cabin: new THREE.MeshStandardMaterial({ color: new THREE.Color(THEME.glass), roughness: 0.2, metalness: 0.4 }),
      head: new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFF3D6"), toneMapped: false }),
      tail: new THREE.MeshBasicMaterial({ color: C.amberDeep.clone(), toneMapped: false }),
    }),
    [],
  );
  useEffect(
    () => () => {
      mats.paints.forEach((m) => m.dispose());
      [mats.cabin, mats.head, mats.tail, mats.wheel].forEach((m) => m.dispose());
    },
    [mats],
  );
  const setup = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        dir: i % 2 ? 1 : -1,
        lane: i % 2 ? 0.65 : -0.65,
        speed: 2.2 + ((i * 37) % 10) * 0.25,
        offset: (i * 23) % 110,
      })),
    [count],
  );
  useFrame(({ clock }) => {
    const t = reducedMotion ? 0 : clock.elapsedTime;
    setup.forEach((c, i) => {
      const g = cars.current[i];
      if (!g) return;
      const x = (((c.offset + t * c.speed) % 110) + 110) % 110 - 55;
      g.position.x = c.dir * x;
    });
  });
  return (
    <group>
      {setup.map((c, i) => (
        <group
          key={i}
          ref={(g) => void (cars.current[i] = g)}
          position={[0, 0, AVENUE_Z + c.lane]}
          rotation-y={c.dir > 0 ? Math.PI / 2 : -Math.PI / 2}
        >
          <mesh position={[0, 0.32, 0]} material={mats.paints[(i * 5) % mats.paints.length]}>
            <boxGeometry args={[0.8, 0.36, 1.7]} />
          </mesh>
          {[-0.55, 0.55].map((z) =>
            [-0.37, 0.37].map((x) => (
              <mesh key={`${x}${z}`} position={[x, 0.15, z]} rotation-z={Math.PI / 2} material={mats.wheel}>
                <cylinderGeometry args={[0.15, 0.15, 0.1, 12]} />
              </mesh>
            )),
          )}
          <mesh position={[0, 0.62, -0.1]} material={mats.cabin}>
            <boxGeometry args={[0.7, 0.26, 0.95]} />
          </mesh>
          <mesh position={[0, 0.32, 0.86]} material={mats.head}>
            <boxGeometry args={[0.6, 0.06, 0.02]} />
          </mesh>
          <mesh position={[0, 0.34, -0.86]} material={mats.tail}>
            <boxGeometry args={[0.6, 0.05, 0.02]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ---------------- Ground + lights ---------------- */

function SunLight({ shadows }: { shadows: boolean }) {
  const ref = useRef<THREE.DirectionalLight>(null);
  useEffect(() => {
    const l = ref.current;
    if (!l) return;
    l.target.position.set(0, 0, -3);
    l.target.updateMatrixWorld();
    const cam = l.shadow.camera;
    cam.left = -42;
    cam.right = 42;
    cam.top = 34;
    cam.bottom = -34;
    cam.near = 1;
    cam.far = 160;
    cam.updateProjectionMatrix();
    l.shadow.bias = -0.0004;
    l.shadow.normalBias = 0.03;
    l.shadow.radius = 4;
  }, []);
  return (
    <directionalLight
      ref={ref}
      position={[-34, 46, 30]}
      color={"#FFF4E2"}
      intensity={THEME.light.sun}
      castShadow={shadows}
      shadow-mapSize={[2048, 2048]}
    />
  );
}

export function Environment({
  mobile,
  reducedMotion,
  shadows,
}: {
  mobile: boolean;
  reducedMotion: boolean;
  shadows: boolean;
}) {
  return (
    <>
      <color attach="background" args={[THEME.background]} />
      <fog attach="fog" args={[THEME.fog.color, THEME.fog.near, THEME.fog.far]} />
      <Sky />
      <Sun />
      <HorizonLine />
      <Skyline count={mobile ? 70 : 170} />

      <mesh rotation-x={-Math.PI / 2} position-y={-0.01} receiveShadow>
        <circleGeometry args={[400, 64]} />
        <meshStandardMaterial color={THEME.ground} roughness={1} metalness={0} />
      </mesh>
      <Grid
        args={[200, 200]}
        position={[0, 0.004, 0]}
        cellSize={1.5}
        cellThickness={0.5}
        cellColor={THEME.grid.cell}
        sectionSize={9}
        sectionThickness={0.8}
        sectionColor={THEME.grid.section}
        fadeDistance={85}
        fadeStrength={1.6}
        infiniteGrid
        followCamera={false}
      />
      <Roads />
      <Traffic count={mobile ? 4 : 12} reducedMotion={reducedMotion} />

      <ambientLight color={"#FFFFFF"} intensity={THEME.light.ambient} />
      <hemisphereLight args={["#FFFFFF", THEME.base, THEME.light.hemi]} />
      <SunLight shadows={shadows} />
      <directionalLight position={[40, 20, -30]} color={"#E8EEF5"} intensity={THEME.light.fill} />
    </>
  );
}
