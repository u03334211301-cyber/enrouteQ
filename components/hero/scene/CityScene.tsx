"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import type { ZoneId } from "@/content/zones";
import { SceneContext, type SceneState } from "./context";
import { Environment } from "./Environment";
import { EnergyFlows } from "./EnergyFlows";
import { CameraRig } from "./CameraRig";
import { Depot } from "./zones/Depot";
import { ChargingHub } from "./zones/ChargingHub";
import { Solar } from "./zones/Solar";
import { Battery } from "./zones/Battery";
import { Grid } from "./zones/Grid";
import { ControlCentre } from "./zones/ControlCentre";
import { Wash } from "./zones/Wash";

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

  const state = useMemo<SceneState>(
    () => ({ activeId, hoveredId, setHovered, select, reducedMotion, mobile }),
    [activeId, hoveredId, setHovered, select, reducedMotion, mobile],
  );

  return (
    <Canvas
      flat
      dpr={dpr}
      frameloop={running ? "always" : "never"}
      camera={{ fov: 38, near: 0.5, far: 600, position: [30, 60, 90] }}
      gl={{ antialias: !effects, powerPreference: "high-performance", alpha: false, stencil: false }}
      style={{ touchAction: "pan-y" }}
      aria-hidden
      onCreated={({ gl }) => {
        gl.setClearColor("#0B0F14");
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
        <Environment mobile={mobile} reducedMotion={reducedMotion} />
        <Grid />
        <Battery />
        <Solar />
        <Depot />
        <ChargingHub />
        <ControlCentre />
        <Wash />
        <EnergyFlows showData={!mobile} />
        <CameraRig activeId={activeId} reducedMotion={reducedMotion} mobile={mobile} />
      </SceneContext.Provider>
      {effects && (
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.82} luminanceSmoothing={0.18} radius={0.72} />
          <Vignette offset={0.28} darkness={0.62} />
        </EffectComposer>
      )}
      <ReadySignal onReady={onReady} />
    </Canvas>
  );
}
