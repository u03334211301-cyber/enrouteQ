"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Grid, Stars } from "@react-three/drei";
import { C, THEME } from "./palette";
import { ModelCar, ModelTruck } from "./zones/Vehicles";
import { SUN_LIGHT_POSITION, SUN_POSITION } from "./SunRays";

/* ---------------- Nordic sky (both themes) ---------------- */

const skyVert = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/*
 * Gradient sky with a low sun: a broad warm sector on the sun's side, a brighter band
 * along the horizon and a soft halo. Thin, stretched stratus clouds (value noise, no
 * texture) catch the warm light near the sun. Tone mapped like the scene, so the fog
 * colour (= horizon) melts into it.
 */
const skyFrag = /* glsl */ `
uniform vec3 uTop;
uniform vec3 uHorizon;
uniform vec3 uGlow;
uniform vec3 uBelow;
uniform vec3 uCloud;
uniform vec3 uCloudShade;
uniform float uClouds;
uniform vec3 uSun;
varying vec3 vDir;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}

void main() {
  vec3 d = normalize(vDir);
  float h = d.y + 0.02;
  vec3 col = mix(uHorizon, uTop, pow(smoothstep(0.0, 0.6, h), 0.8));

  vec3 s = normalize(uSun - cameraPosition);
  float mu = max(dot(d, s), 0.0);
  float sector = pow(mu, 3.0);                 // the whole sun side of the sky warms up
  float band = exp(-max(h, 0.0) * 12.0);       // brightest low on the horizon
  col = mix(col, uGlow, clamp(sector * (0.18 + 0.5 * band) + band * 0.06, 0.0, 1.0));
  col += uGlow * (pow(mu, 48.0) * 0.45 + pow(mu, 600.0) * 0.6); // halo around the sun

  if (uClouds > 0.0 && h > 0.0) {
    vec2 p = d.xz / (d.y + 0.1);
    // stretch along one axis: long Nordic stratus bands
    p = mat2(0.86, -0.5, 0.5, 0.86) * p * vec2(0.55, 1.9);
    float n = fbm(p * 0.8 + vec2(4.0, 11.0));
    float cover = smoothstep(0.5, 0.78, n) * uClouds;
    cover *= smoothstep(0.0, 0.08, h) * (1.0 - 0.5 * smoothstep(0.35, 0.9, h));
    vec3 cc = mix(uCloudShade, uCloud, smoothstep(0.45, 0.85, n));
    cc = mix(cc, uGlow, sector * 0.55);        // sunlit edges near the sun
    col = mix(col, cc, cover);
  }

  col = h < 0.0 ? mix(col, uBelow, smoothstep(0.0, 0.06, -h)) : col;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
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
          uCloud: { value: new THREE.Color(THEME.sky.cloud) },
          uCloudShade: { value: new THREE.Color(THEME.sky.cloudShade) },
          uClouds: { value: THEME.sky.clouds },
          uSun: { value: SUN_POSITION.clone() },
        },
      }),
    [],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  return (
    <mesh material={mat} renderOrder={-10}>
      <sphereGeometry args={[260, 48, 24]} />
    </mesh>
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
      {/* lit windows on the distant city (dark mode only) */}
      {THEME.mode === "dark" && <points geometry={lightsGeo} material={lightsMat} />}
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
      mark: new THREE.MeshStandardMaterial({ color: new THREE.Color(THEME.mode === "dark" ? THEME.roadMark : "#F4F4F2"), roughness: 0.7 }),
      walk: new THREE.MeshStandardMaterial({ color: new THREE.Color(THEME.sidewalk), roughness: 0.95 }),
      curb: new THREE.MeshStandardMaterial({ color: new THREE.Color(THEME.curb), roughness: 0.9 }),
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
      head: new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFF3D6").multiplyScalar(THEME.mode === "dark" ? 2.4 : 1), toneMapped: false }),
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
        lane: i % 2 ? 0.8 : -0.8,
        truck: i % 5 === 3,
        speed: (i % 5 === 3 ? 1.8 : 2.2) + ((i * 37) % 10) * 0.25,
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
          <Suspense
            fallback={
              <group>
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
            }
          >
            {c.truck ? <ModelTruck /> : <ModelCar paint={i * 3 + 1} />}
          </Suspense>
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
    l.shadow.normalBias = 0.045; // a bit more for the low, grazing sun
    l.shadow.radius = 4;
  }, []);
  return (
    <directionalLight
      ref={ref}
      position={SUN_LIGHT_POSITION}
      color={THEME.light.sunColor}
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
      {/* Nordic sky in both themes (the daylight HDRI only lights the scene). Blue hour: first stars. */}
      <Sky />
      {THEME.stars > 0 && (
        <Stars
          radius={190}
          depth={40}
          count={Math.round((mobile ? 600 : 1600) * THEME.stars)}
          factor={2.5}
          saturation={0}
          fade
          speed={reducedMotion ? 0 : 0.3}
        />
      )}
      <Skyline count={mobile ? 70 : 170} />

      <mesh rotation-x={-Math.PI / 2} position-y={-0.01} receiveShadow>
        <circleGeometry args={[400, 64]} />
        <meshStandardMaterial color={THEME.ground} roughness={1} metalness={0} />
      </mesh>
      {/* the grid overlay paints over the ground, so it's off in daylight where the long shadows show */}
      {THEME.grid.show && (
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
      )}
      <Roads />
      <Traffic count={mobile ? 4 : 12} reducedMotion={reducedMotion} />

      <ambientLight color={"#FFFFFF"} intensity={THEME.light.ambient} />
      <hemisphereLight args={[THEME.light.hemiSky, THEME.base, THEME.light.hemi]} />
      <SunLight shadows={shadows} />
      {/* cool bounce from the open sky opposite the sun */}
      <directionalLight position={[40, 20, -30]} color={THEME.light.fillColor} intensity={THEME.light.fill} />
    </>
  );
}
