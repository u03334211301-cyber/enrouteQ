"use client";

import { Suspense, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment as EnvMap, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, N8AO, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import type { ZoneId } from "@/content/zones";
import { SceneContext, type SceneState } from "./context";
import { Environment } from "./Environment";
import { EnergyFlows } from "./EnergyFlows";
import { SunRays } from "./SunRays";
import { CameraRig } from "./CameraRig";
import { Details, ShadowSetup } from "./Details";
import { Landscape } from "./Landscape";
import { THEME } from "./palette";
import { preloadModels } from "./models";

preloadModels();
import { Depot } from "./zones/Depot";
import { ChargingHub } from "./zones/ChargingHub";
import { Solar } from "./zones/Solar";
import { Battery } from "./zones/Battery";
import { Grid } from "./zones/Grid";
import { ControlCentre } from "./zones/ControlCentre";
import { Wash } from "./zones/Wash";

/** Turns the HDRI so its sun sits behind the key light (radians). */
const SKY_ROTATION = 2.3;

export interface CitySceneProps {
  activeId: ZoneId | null;
  hoveredId: ZoneId | null;
  setHovered: (id: ZoneId | null) => void;
  select: (id: ZoneId) => void;
  reducedMotion: boolean;
  mobile: boolean;
  /** false when the hero is scrolled out of view: rendering stops. */
  running: boolean;
  onReady: () => void;
}

function ReadySignal({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    frames.current += 1;
    // wait a few frames so shaders are compiled before we reveal the canvas
    if (frames.current > 3) {
      done.current = true;
      onReady();
    }
  });
  return null;
}

export default function CityScene(props: CitySceneProps) {
  const { activeId, hoveredId, setHovered, select, reducedMotion, mobile, running, onReady } = props;
  const maxDpr = mobile ? 1.5 : 2;
  const [dpr, setDpr] = useState(1.25);
  const [lowPower, setLowPower] = useState(false);
  const effects = !mobile && !lowPower;
  const shadows = !mobile;

  const state = useMemo<SceneState>(
    () => ({ activeId, hoveredId, setHovered, select, reducedMotion, mobile }),
    [activeId, hoveredId, setHovered, select, reducedMotion, mobile],
  );

  return (
    <Canvas
      shadows={shadows ? { type: THREE.PCFSoftShadowMap } : false}
      dpr={dpr}
      frameloop={running ? "always" : "never"}
      camera={{ fov: 38, near: 0.5, far: 600, position: [30, 60, 90] }}
      gl={{
        antialias: !effects,
        powerPreference: "high-performance",
        alpha: false,
        stencil: false,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: THEME.exposure,
      }}
      style={{ touchAction: "pan-y" }}
      aria-hidden
      onCreated={({ gl }) => {
        gl.setClearColor(THEME.background);
      }}
    >
      <PerformanceMonitor
        bounds={() => [45, 58]}
        flipflops={3}
        onIncline={() => setDpr(maxDpr)}
        onDecline={() => setDpr(1)}
        onFallback={() => {
          setDpr(1);
          setLowPower(true);
        }}
      />
      <SceneContext.Provider value={state}>
        <Environment mobile={mobile} reducedMotion={reducedMotion} shadows={shadows} />
        <Details mobile={mobile} />
        <Landscape mobile={mobile} reducedMotion={reducedMotion} />
        {THEME.hdri ? (
          /* Light: Poly Haven "Kloofendal 48d Partly Cloudy" HDRI (CC0, 1k, 1.4 MB) lights the
             scene and gives real reflections. The visible sky is the procedural Nordic sky
             (Environment → Sky). Until the HDRI loads, studio light. */
          <Suspense
            fallback={
              <EnvMap resolution={64} frames={1} environmentIntensity={0.55}>
                <Lightformer form="rect" intensity={2.2} color="#FFFFFF" position={[0, 12, 0]} rotation-x={Math.PI / 2} scale={[30, 30, 1]} />
                <Lightformer form="rect" intensity={1.2} color="#FFE9C9" position={[-14, 4, 10]} rotation-y={Math.PI / 3} scale={[16, 6, 1]} />
              </EnvMap>
            }
          >
            <EnvMap
              files="/hdri/sky_1k.hdr"
              environmentIntensity={THEME.envIntensity}
              environmentRotation={[0, SKY_ROTATION, 0]}
              backgroundRotation={[0, SKY_ROTATION, 0]}
            />
          </Suspense>
        ) : (
          /* Dark: Swedish blue hour. Cool reflections, a faint warm line where the sun set. */
          <EnvMap resolution={64} frames={1} environmentIntensity={THEME.envIntensity}>
            <Lightformer form="rect" intensity={1} color="#3F63A3" position={[0, 14, 0]} rotation-x={Math.PI / 2} scale={[40, 40, 1]} />
            <Lightformer form="rect" intensity={1.6} color="#F2A877" position={[-20, 3, -30]} rotation-y={Math.PI / 5} scale={[30, 3, 1]} />
            <Lightformer form="ring" intensity={0.8} color="#9CC9FF" position={[10, 5, 20]} scale={8} />
          </EnvMap>
        )}
        <Grid />
        <Battery />
        <Solar />
        <Depot />
        <ChargingHub />
        <ControlCentre />
        <Wash />
        <EnergyFlows showData={!mobile} />
        <SunRays />
        <CameraRig activeId={activeId} reducedMotion={reducedMotion} mobile={mobile} />
        <ShadowSetup enabled={shadows} />
      </SceneContext.Provider>
      {effects && (
        <EffectComposer multisampling={4}>
          {/* soft ambient occlusion: "architectural model" look in light, depth at dusk */}
          <N8AO aoRadius={1.6} distanceFalloff={0.8} intensity={THEME.ao.intensity} halfRes color={THEME.ao.color} />
          <Vignette offset={0.35} darkness={THEME.mode === "dark" ? 0.45 : 0.18} />
        </EffectComposer>
      )}
      <ReadySignal onReady={onReady} />
    </Canvas>
  );
}
