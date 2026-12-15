"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { COLLECTIBLES, LANDMARKS, NPC_POSITIONS, PORTALS, getZoneAt, isBlocked } from "@/data/world";
import { controlState, isTypingTarget } from "@/lib/controls";
import { useGameStore, type NearInteraction } from "@/store/useGameStore";
import ChibiAvatar from "./ChibiAvatar";

const GROUND_Y = 0.45;
const UP = new THREE.Vector3(0, 1, 0);
const forwardVector = new THREE.Vector3();
const rightVector = new THREE.Vector3();
const moveVector = new THREE.Vector3();

function getNearestInteraction(x: number, z: number): NearInteraction | null {
  let nearest: NearInteraction | null = null;
  let bestDistance = 2.15;

  for (const [collegeId, position] of Object.entries(NPC_POSITIONS)) {
    const distance = Math.hypot(x - position[0], z - position[1]);
    if (distance < bestDistance) {
      bestDistance = distance;
      nearest = { type: "npc", id: collegeId };
    }
  }

  for (const landmark of LANDMARKS) {
    const distance = Math.hypot(x - landmark.position[0], z - landmark.position[1]);
    if (distance < bestDistance) {
      bestDistance = distance;
      nearest = { type: "landmark", id: landmark.id };
    }
  }

  const collected = useGameStore.getState().collectedItems;
  for (const item of COLLECTIBLES) {
    if (collected.includes(item.id)) continue;
    const distance = Math.hypot(x - item.position[0], z - item.position[1]);
    if (distance < 1.7 && distance < bestDistance) {
      bestDistance = distance;
      nearest = { type: "collectible", id: item.id };
    }
  }

  for (const portal of PORTALS) {
    const distance = Math.hypot(x - portal.position[0], z - portal.position[1]);
    if (distance < 2.0 && distance < bestDistance) {
      bestDistance = distance;
      nearest = { type: "portal", id: portal.id };
    }
  }

  return nearest;
}

export default function Player() {
  const groupRef = useRef<THREE.Group>(null);
  const avatarRef = useRef<THREE.Group>(null);
  const currentPosition = useRef(new THREE.Vector3());
  const currentAngle = useRef(0);
  const bobTime = useRef(0);
  const storeTimer = useRef(0);
  const nearTimer = useRef(0);
  const lastNearKey = useRef("");
  const { camera } = useThree();
  const profile = useGameStore((state) => state.profile);
  const quickChat = useGameStore((state) => state.quickChat);
  const initialPosition = useGameStore.getState().position;

  useEffect(() => {
    const initial = useGameStore.getState().position;
    currentPosition.current.set(initial[0], GROUND_Y, initial[1]);
    if (groupRef.current) {
      groupRef.current.position.copy(currentPosition.current);
    }

    const unsubscribe = useGameStore.subscribe((state, previous) => {
      if (state.position === previous.position) return;
      const [x, z] = state.position;
      const distance = Math.hypot(currentPosition.current.x - x, currentPosition.current.z - z);
      if (distance > 3) {
        currentPosition.current.x = x;
        currentPosition.current.z = z;
        currentPosition.current.y = GROUND_Y;
        groupRef.current?.position.copy(currentPosition.current);
      }
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target) || useGameStore.getState().activePanel) return;
      controlState.keys.add(event.key.toLowerCase());
      if (event.key === "Shift") controlState.sprint = true;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) {
        event.preventDefault();
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      controlState.keys.delete(event.key.toLowerCase());
      if (event.key === "Shift") controlState.sprint = false;
    };

    const onBlur = () => {
      controlState.keys.clear();
      controlState.sprint = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      unsubscribe();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const game = useGameStore.getState();
    const canMove = game.hasEntered && !game.activePanel;

    camera.getWorldDirection(forwardVector);
    forwardVector.y = 0;
    if (forwardVector.lengthSq() < 0.001) forwardVector.set(0, 0, -1);
    forwardVector.normalize();
    rightVector.crossVectors(forwardVector, UP).normalize();

    moveVector.set(0, 0, 0);
    if (canMove) {
      if (
        controlState.keys.has("w") ||
        controlState.keys.has("arrowup")
      ) {
        moveVector.add(forwardVector);
      }
      if (
        controlState.keys.has("s") ||
        controlState.keys.has("arrowdown")
      ) {
        moveVector.sub(forwardVector);
      }
      if (
        controlState.keys.has("d") ||
        controlState.keys.has("arrowright")
      ) {
        moveVector.add(rightVector);
      }
      if (
        controlState.keys.has("a") ||
        controlState.keys.has("arrowleft")
      ) {
        moveVector.sub(rightVector);
      }

      if (Math.abs(controlState.joystickX) > 0.06 || Math.abs(controlState.joystickZ) > 0.06) {
        moveVector.addScaledVector(rightVector, controlState.joystickX);
        moveVector.addScaledVector(forwardVector, -controlState.joystickZ);
      }
    }

    const moving = moveVector.lengthSq() > 0.001;
    if (moving) {
      moveVector.normalize();
      const speed = controlState.sprint ? 8 : 5.1;
      const nextX = currentPosition.current.x + moveVector.x * speed * delta;
      const nextZ = currentPosition.current.z + moveVector.z * speed * delta;

      if (!isBlocked(nextX, currentPosition.current.z)) {
        currentPosition.current.x = nextX;
      }
      if (!isBlocked(currentPosition.current.x, nextZ)) {
        currentPosition.current.z = nextZ;
      }

      // Main campus (Fucheng) + Rongyu satellite campus
      const rx = currentPosition.current.x - 34;
      const rz = currentPosition.current.z - 0;
      const rongyuDist = Math.hypot(rx, rz);
      const mainDist = Math.hypot(currentPosition.current.x, currentPosition.current.z);
      const inRongyu = currentPosition.current.x > 26;
      if (inRongyu) {
        if (rongyuDist > 8.5) {
          currentPosition.current.x = 34 + (rx / rongyuDist) * 8.5;
          currentPosition.current.z = 0 + (rz / rongyuDist) * 8.5;
        }
      } else {
        if (mainDist > 23.8) {
          currentPosition.current.x = (currentPosition.current.x / mainDist) * 23.8;
          currentPosition.current.z = (currentPosition.current.z / mainDist) * 23.8;
        }
      }

      const targetAngle = Math.atan2(moveVector.x, moveVector.z);
      const shortest = Math.atan2(
        Math.sin(targetAngle - currentAngle.current),
        Math.cos(targetAngle - currentAngle.current),
      );
      currentAngle.current += shortest * Math.min(1, delta * 14);
      bobTime.current += delta * (controlState.sprint ? 15 : 10);
    } else {
      bobTime.current += delta * 2.2;
    }

    if (groupRef.current) {
      groupRef.current.position.set(
        currentPosition.current.x,
        GROUND_Y + (moving ? Math.abs(Math.sin(bobTime.current)) * 0.055 : Math.sin(bobTime.current) * 0.018),
        currentPosition.current.z,
      );
      groupRef.current.rotation.y = currentAngle.current;
    }

    if (avatarRef.current) {
      avatarRef.current.rotation.z = moving ? Math.sin(bobTime.current) * 0.025 : 0;
    }

    // Proximity checks don't need to run every frame.
    nearTimer.current += delta;
    if (nearTimer.current > 0.16) {
      nearTimer.current = 0;
      const near = getNearestInteraction(currentPosition.current.x, currentPosition.current.z);
      const nearKey = near ? `${near.type}:${near.id}` : "";
      if (nearKey !== lastNearKey.current) {
        lastNearKey.current = nearKey;
        useGameStore.getState().setNearInteraction(near);
      }
    }

    // Sync HUD/minimap at a lower cadence.
    storeTimer.current += delta;
    if (storeTimer.current > 0.12) {
      storeTimer.current = 0;
      const x = Math.round(currentPosition.current.x * 10) / 10;
      const z = Math.round(currentPosition.current.z * 10) / 10;
      const zone = getZoneAt(x, z);
      const statePosition = useGameStore.getState().position;
      if (statePosition[0] !== x || statePosition[1] !== z) {
        useGameStore.getState().setPosition([x, z], zone);
      }
    }

  });

  return (
    <group ref={groupRef} position={[initialPosition[0], GROUND_Y, initialPosition[1]]}>
      <group ref={avatarRef}>
        <ChibiAvatar profile={profile} scale={1.02} />
      </group>

      <Html
        center
        position={[0, 2.35, 0]}
        zIndexRange={[18, 0]}
        style={{ pointerEvents: "none", userSelect: "none" }}
      >
        <div className="world-label">
          <div className="label-card">
            <span className="label-emoji">🌊</span>
            <div>
              <div className="label-title">{profile.name || "無名島民"}</div>
              <div className="label-sub">#{profile.tag}</div>
            </div>
          </div>
        </div>
      </Html>

      {quickChat ? (
        <Html
          center
          position={[0, 2.95, 0]}
          zIndexRange={[19, 0]}
          style={{ pointerEvents: "none", userSelect: "none" }}
        >
          <div className="speech-bubble">{quickChat}</div>
        </Html>
      ) : null}
    </group>
  );
}
