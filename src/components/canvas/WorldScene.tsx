"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Preload, useProgress } from "@react-three/drei";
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

function useSceneQuality() {
  const [quality, setQuality] = useState(() => {
    if (typeof window === "undefined") return { mobile: false, dpr: [1, 1.5] as [number, number], shadowSize: 2048 };
    const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 860;
    return mobile
      ? { mobile: true, dpr: [1, 1.15] as [number, number], shadowSize: 1024 }
      : { mobile: false, dpr: [1, 1.5] as [number, number], shadowSize: 2048 };
  });

  useEffect(() => {
    const update = () => {
      const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 860;
      setQuality(
        mobile
          ? { mobile: true, dpr: [1, 1.15], shadowSize: 1024 }
          : { mobile: false, dpr: [1, 1.5], shadowSize: 2048 },
      );
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return quality;
}

function SceneLoaderOverlay() {
  const { active, progress } = useProgress();
  if (!active && progress >= 100) return null;
  return (
    <div className="scene-loader" aria-live="polite">
      <div className="scene-loader-card glass">
        <span className="pulse-ring" />
        <div>
          <div className="scene-loader-title">正在載入南大島…</div>
          <div className="scene-loader-bar">
            <span className="scene-loader-fill" style={{ width: `${Math.round(progress)}%` }} />
          </div>
          <div className="scene-loader-meta">{Math.round(progress)}%</div>
        </div>
      </div>
    </div>
  );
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

export default function WorldScene() {
  const quality = useSceneQuality();
  const shadowSize = quality.shadowSize;

  return (
    <>
      <Canvas
        shadows="percentage"
        orthographic
        dpr={quality.dpr}
        camera={{ position: [17, 23.5, 19], zoom: 30, near: 0.1, far: 220 }}
        gl={{ antialias: !quality.mobile, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
        }}
      >
        <color attach="background" args={["#9FDED6"]} />
        <fog attach="fog" args={["#ABE5DC", 58, 112]} />

        <ambientLight intensity={0.82} />
        <hemisphereLight args={["#FFF9E4", "#5C8B6B", 1.12]} />
        <directionalLight
          position={[19, 30, 15]}
          intensity={1.75}
          castShadow
          shadow-mapSize-width={shadowSize}
          shadow-mapSize-height={shadowSize}
          shadow-camera-left={-32}
          shadow-camera-right={32}
          shadow-camera-top={32}
          shadow-camera-bottom={-32}
          shadow-camera-near={1}
          shadow-camera-far={90}
          shadow-bias={-0.0006}
        />

        <Suspense fallback={null}>
          <IslandBase />
          <Water />
          <PathNetwork />
          <ZonePads />
          <CentralPlaza />
          <Buildings />
          <Vegetation />
          <Props />
          <ZoneDecorations />
          <NpcZone />
          <LandmarkMarkers />
          <Collectibles />
          <RemotePlayers />
          <Player />
          <Preload all />
        </Suspense>

        <CameraRig />
      </Canvas>
      <SceneLoaderOverlay />
    </>
  );
}
