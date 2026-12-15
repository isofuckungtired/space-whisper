"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Preload } from "@react-three/drei";
import * as THREE from "three";
import { useGameStore } from "@/store/useGameStore";
import {
  Buildings,
  CentralPlaza,
  IslandBase,
  PathNetwork,
  Props,
  Vegetation,
  Water,
  ZoneDecorations,
  ZonePads,
} from "./IslandWorld";
import Player from "./Player";
import { LandmarkMarkers, NpcZone } from "./NpcZone";
import RemotePlayers from "./RemotePlayers";
import Collectibles from "./Collectibles";

const CAMERA_OFFSET = new THREE.Vector3(17, 23.5, 19);

interface SceneQuality {
  lowSpec: boolean;
  dpr: number;
  shadows: boolean;
  shadowSize: number;
}

function detectQuality(): SceneQuality {
  if (typeof window === "undefined") {
    return { lowSpec: false, dpr: 1, shadows: false, shadowSize: 512 };
  }

  const params = new URLSearchParams(window.location.search);
  const force = params.get("quality");
  const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 860;
  const cores = typeof navigator.hardwareConcurrency === "number" ? navigator.hardwareConcurrency : 8;
  const memory = typeof (navigator as Navigator & { deviceMemory?: number }).deviceMemory === "number"
    ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory!
    : 8;
  const isEdge = /Edg\//.test(navigator.userAgent);

  let softwareRenderer = false;
  try {
    const testCanvas = document.createElement("canvas");
    const gl = testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
    const info = gl?.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl?.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    softwareRenderer = /swiftshader|llvmpipe|software|basic render/i.test(renderer);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    // ignore: detection is best-effort
  }

  const lowSpec = force === "low" ? true : force === "high" ? false : (mobile || isEdge || cores <= 6 || memory <= 8 || softwareRenderer);
  return {
    lowSpec,
    dpr: lowSpec ? 0.75 : 1,
    shadows: false,
    shadowSize: 512,
  };
}

function useSceneQuality() {
  const [quality, setQuality] = useState<SceneQuality>(detectQuality);

  useEffect(() => {
    const update = () => setQuality(detectQuality());
    const raf = window.requestAnimationFrame(update);
    window.addEventListener("resize", update);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", update);
    };
  }, []);

  return quality;
}

/**
 * Isometric follow camera. Orthographic frustum is kept by R3F while we drive
 * the zoom from the responsive canvas size and the player-adjustable zoom.
 */
function CameraRig() {
  const size = useThree((state) => state.size);
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const smoothTarget = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());
  const initialized = useRef(false);

  const baseZoom =
    size.width < 720
      ? Math.max(10, size.width / 30)
      : Math.max(16, Math.min(size.width / 46, size.height / 34));

  useEffect(() => {
    const canvas = gl.domElement;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const state = useGameStore.getState();
      state.setCameraZoom(state.cameraZoom - event.deltaY * 0.0012);
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [gl]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const game = useGameStore.getState();
    const [x, z] = game.position;

    desiredTarget.current.set(x, 0.85, z);
    if (!initialized.current) {
      smoothTarget.current.copy(desiredTarget.current);
      initialized.current = true;
    } else {
      smoothTarget.current.lerp(desiredTarget.current, 1 - Math.exp(-6 * delta));
    }

    const targetZoom = baseZoom * game.cameraZoom;
    camera.zoom += (targetZoom - camera.zoom) * Math.min(1, delta * 7);
    camera.updateProjectionMatrix();

    camera.position.set(
      smoothTarget.current.x + CAMERA_OFFSET.x,
      CAMERA_OFFSET.y,
      smoothTarget.current.z + CAMERA_OFFSET.z,
    );
    camera.lookAt(smoothTarget.current.x, 0.35, smoothTarget.current.z);
  });

  return null;
}

function PerfGuard({ enabled, onLevel }: { enabled: boolean; onLevel: (level: number) => void }) {
  const t = useRef({ frames: 0, time: 0, bad: 0, level: 0 });
  useFrame((_, delta) => {
    if (!enabled) return;
    t.current.frames += 1;
    t.current.time += delta;
    if (t.current.time >= 2) {
      const fps = t.current.frames / t.current.time;
      if (fps < 24) t.current.bad += 1;
      else if (fps < 32) t.current.bad += 0.5;
      else t.current.bad = Math.max(0, t.current.bad - 1);
      t.current.frames = 0;
      t.current.time = 0;
      const next = t.current.bad >= 3 ? 2 : t.current.bad >= 1.5 ? 1 : 0;
      if (next !== t.current.level) {
        t.current.level = next;
        onLevel(next);
      }
    }
  });
  return null;
}

export default function WorldScene() {
  const quality = useSceneQuality();
  const [level, setLevel] = useState(0);
  const compact = quality.lowSpec || level >= 1;
  const dpr = level >= 2 ? 0.6 : level >= 1 ? 0.72 : quality.dpr;

  return (
    <Canvas
      shadows={false}
      orthographic
      dpr={dpr}
      camera={{ position: [17, 23.5, 19], zoom: 30, near: 0.1, far: 220 }}
      gl={{ antialias: false, alpha: false, stencil: false, depth: true, powerPreference: "high-performance" }}
      performance={{ min: 0.5 }}
      fallback={
        <div className="loading-canvas">
          <div className="loading-island">
            <span className="pulse-ring" />
            <span>你的瀏覽器不支援 WebGL，請改用較新的瀏覽器。</span>
          </div>
        </div>
      }
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
      }}
    >
      <color attach="background" args={["#9FDED6"]} />
      <fog attach="fog" args={["#ABE5DC", 62, 120]} />

      <ambientLight intensity={0.82} />
      <hemisphereLight args={["#FFF9E4", "#5C8B6B", 1.12]} />
      <directionalLight
        position={[19, 30, 15]}
        intensity={1.75}
        castShadow={false}
      />

      <Suspense fallback={null}>
        <IslandBase />
        <Water />
        <PathNetwork />
        <ZonePads />
        <CentralPlaza />
        <Buildings />
        <Vegetation compact={compact} />
        <Props compact={compact} />
        <ZoneDecorations />
        <NpcZone compact={compact} />
        <LandmarkMarkers compact={compact} />
        <Collectibles compact={compact} />
        <RemotePlayers compact={compact} />
        <Player />
        <Preload all />
      </Suspense>

      <CameraRig />
      <PerfGuard enabled={!quality.lowSpec} onLevel={setLevel} />
    </Canvas>
  );
}
