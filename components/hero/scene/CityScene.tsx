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
import { CameraRig } from "./CameraRig";
import { Details, ShadowSetup } from "./Details";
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
        toneMappingExposure: 0.95,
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
        {/* Real daylight: Poly Haven "Kloofendal 48d Partly Cloudy" HDRI (CC0, 1k, 1.4 MB)
            lights the scene, gives real reflections and shows real clouds as the sky.
            Until it has loaded, the procedural studio light below stands in. */}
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
            background
            backgroundIntensity={0.9}
            environmentIntensity={0.75}
            environmentRotation={[0, SKY_ROTATION, 0]}
            backgroundRotation={[0, SKY_ROTATION, 0]}
          />
        </Suspense>
        <Grid />
        <Battery />
        <Solar />
        <Depot />
        <ChargingHub />
        <ControlCentre />
        <Wash />
        <EnergyFlows showData={!mobile} />
        <CameraRig activeId={activeId} reducedMotion={reducedMotion} mobile={mobile} />
        <ShadowSetup enabled={shadows} />
      </SceneContext.Provider>
      {effects && (
        <EffectComposer multisampling={4}>
          {/* soft ambient occlusion gives the white "architectural model" look */}
          <N8AO aoRadius={1.6} distanceFalloff={0.8} intensity={2.2} halfRes color="#5a6472" />
          <Vignette offset={0.35} darkness={0.18} />
        </EffectComposer>
      )}
      <ReadySignal onReady={onReady} />
    </Canvas>
  );
}
