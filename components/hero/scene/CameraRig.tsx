"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { zoneById, type ZoneId } from "@/content/zones";
import { damp, easeInOutCubic } from "./palette";

/**
 * Camera shots
 * - Overview: a slow cinematic drift around the district (OVERVIEW below).
 * - Zone: the framed close-up from content/zones.ts (cameraPosition / cameraTarget).
 * Transitions are a 1.2s ease-in-out tween between the current pose and the next shot.
 * The shot is also slid sideways with a projection view-offset so the city sits next to
 * the hero copy (overview) or next to the panel (zone open), without moving the camera.
 */
export const OVERVIEW = {
  // centre of the whole district (grid at x≈-19 … charging at x≈17, eQ at z≈-12 … depot at z≈3)
  target: new THREE.Vector3(-2, 0.5, -4.5),
  distance: 66,
  height: 23,
  /** Base angle (radians) around the Y axis, measured from +Z toward +X. */
  angle: 0.55,
  /** Drift amplitude (radians) and speed. */
  drift: 0.1,
  driftSpeed: 0.07,
};

const FLY_SECONDS = 1.2;
const INTRO_SECONDS = 2.4;

/** Framing offsets as a fraction of the viewport (+x = content moves right, +y = down). */
function framing(mobile: boolean, active: boolean) {
  if (mobile) return active ? { x: 0, y: -0.24 } : { x: 0, y: 0.19 };
  return active ? { x: -0.17, y: 0 } : { x: 0.15, y: 0.07 };
}

export function CameraRig({
  activeId,
  reducedMotion,
  mobile,
}: {
  activeId: ZoneId | null;
  reducedMotion: boolean;
  mobile: boolean;
}) {
  const { camera, size, pointer } = useThree();
  const cam = camera as THREE.PerspectiveCamera;

  const pos = useRef(new THREE.Vector3(30, 60, 90));
  const tgt = useRef(new THREE.Vector3(-1, 0, -3));
  const from = useRef({ pos: new THREE.Vector3(30, 60, 90), tgt: new THREE.Vector3(-1, 0, -3) });
  const tween = useRef({ start: -1, dur: INTRO_SECONDS });
  const offset = useRef(framing(mobile, false));
  const parallax = useRef(new THREE.Vector2());
  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpTgt = useMemo(() => new THREE.Vector3(), []);

  // Start a new tween whenever the shot changes.
  const first = useRef(true);
  useEffect(() => {
    from.current.pos.copy(pos.current);
    from.current.tgt.copy(tgt.current);
    tween.current.start = -1; // stamped on next frame with the clock
    if (first.current) {
      first.current = false;
      tween.current.dur = reducedMotion ? 0 : INTRO_SECONDS;
    } else {
      tween.current.dur = reducedMotion ? 0 : FLY_SECONDS;
    }
  }, [activeId, reducedMotion]);

  function overviewPose(t: number, outPos: THREE.Vector3, outTgt: THREE.Vector3) {
    const portrait = size.width / size.height < 0.9;
    const dist = OVERVIEW.distance * (portrait ? 1.95 : mobile ? 1.15 : 1);
    const height = OVERVIEW.height * (portrait ? 1.85 : 1);
    const a =
      OVERVIEW.angle +
      (reducedMotion ? 0 : Math.sin(t * OVERVIEW.driftSpeed) * OVERVIEW.drift + parallax.current.x * 0.05);
    outTgt.copy(OVERVIEW.target);
    outPos.set(
      OVERVIEW.target.x + Math.sin(a) * dist,
      height + (reducedMotion ? 0 : parallax.current.y * 1.5),
      OVERVIEW.target.z + Math.cos(a) * dist,
    );
  }

  function zonePose(id: ZoneId, t: number, outPos: THREE.Vector3, outTgt: THREE.Vector3) {
    const z = zoneById[id];
    outTgt.set(...z.cameraTarget);
    outPos.set(...z.cameraPosition);
    if (mobile || size.width / size.height < 0.9) {
      // pull back on narrow screens so the whole place stays in frame
      outPos.sub(outTgt).multiplyScalar(1.6).add(outTgt);
    }
    if (!reducedMotion) {
      // subtle "breathing" so the close-up never feels frozen
      outPos.x += Math.sin(t * 0.3) * 0.35;
      outPos.y += Math.sin(t * 0.23) * 0.15;
    }
  }

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const t = clock.elapsedTime;
    if (tween.current.start < 0) tween.current.start = t;

    if (!reducedMotion && !mobile) {
      parallax.current.x = damp(parallax.current.x, pointer.x, 1.5, dt);
      parallax.current.y = damp(parallax.current.y, pointer.y, 1.5, dt);
    }

    if (activeId) zonePose(activeId, t, tmpPos, tmpTgt);
    else overviewPose(t, tmpPos, tmpTgt);

    const { start, dur } = tween.current;
    const k = dur <= 0 ? 1 : easeInOutCubic(THREE.MathUtils.clamp((t - start) / dur, 0, 1));
    pos.current.lerpVectors(from.current.pos, tmpPos, k);
    tgt.current.lerpVectors(from.current.tgt, tmpTgt, k);

    cam.position.copy(pos.current);
    cam.lookAt(tgt.current);

    // Slide framing toward the free side of the screen.
    const f = framing(mobile, activeId !== null);
    const lam = reducedMotion ? 1000 : 2.6;
    offset.current.x = damp(offset.current.x, f.x, lam, dt);
    offset.current.y = damp(offset.current.y, f.y, lam, dt);
    const w = size.width;
    const h = size.height;
    cam.setViewOffset(w, h, -offset.current.x * w, -offset.current.y * h, w, h);
    cam.updateProjectionMatrix();
  });

  return null;
}
