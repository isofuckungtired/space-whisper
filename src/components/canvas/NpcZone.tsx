"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { COLLEGES } from "@/lib/knowledge";
import { LANDMARKS, NPC_POSITIONS } from "@/data/world";
import type { AvatarProfile } from "@/lib/types";
import { useGameStore } from "@/store/useGameStore";
import ChibiAvatar from "./ChibiAvatar";

const GROUND_Y = 0.45;
const NPC_LOOKS: Array<
  Pick<AvatarProfile, "skin" | "hair" | "hairStyle" | "accent">
> = [
  { skin: "#F3C9A5", hair: "#4A342A", hairStyle: "bob", accent: "#F4C95D" },
  { skin: "#E2AA83", hair: "#6E452E", hairStyle: "bun", accent: "#FFF4D6" },
  { skin: "#F8DFC2", hair: "#2F2722", hairStyle: "short", accent: "#F5B9A5" },
  { skin: "#C68661", hair: "#3A2F2A", hairStyle: "beanie", accent: "#9ED8FF" },
  { skin: "#F3C9A5", hair: "#5B3A29", hairStyle: "short", accent: "#B8E5CC" },
  { skin: "#E2AA83", hair: "#9B623A", hairStyle: "bob", accent: "#E7D7FF" },
];

function setCursor(active: boolean) {
  document.body.style.cursor = active ? "pointer" : "default";
}

export function NpcZone({ compact = false }: { compact?: boolean }) {
  const openCollege = useGameStore((state) => state.openCollege);
  const talked = useGameStore((state) => state.talkedColleges);

  return (
    <>
      {COLLEGES.map((college, index) => {
        const position = NPC_POSITIONS[college.id];
        if (!position) return null;
        const look = NPC_LOOKS[index % NPC_LOOKS.length];
        const profile: AvatarProfile = {
          name: college.npc.name,
          tag: "學長姐",
          outfit: college.color,
          ...look,
        };
        const isNew = !talked.includes(college.id);
        return (
          <Npc
            key={college.id}
            position={position}
            profile={profile}
            collegeName={college.name}
            npcName={college.npc.name}
            emoji={college.npc.emoji}
            color={college.color}
            onOpen={() => openCollege(college.id)}
            isNew={isNew}
            compact={compact}
          />
        );
      })}
    </>
  );
}

function Npc({
  position,
  profile,
  collegeName,
  npcName,
  emoji,
  color,
  onOpen,
  isNew,
  compact,
}: {
  position: [number, number];
  profile: AvatarProfile;
  collegeName: string;
  npcName: string;
  emoji: string;
  color: string;
  onOpen: () => void;
  isNew: boolean;
  compact: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const phase = position[0] * 0.4 + position[1] * 0.25;

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.position.y = GROUND_Y + Math.sin(time * 1.6 + phase) * 0.022;
      groupRef.current.rotation.y = Math.sin(time * 0.5 + phase) * 0.16;
    }
    if (ringRef.current) {
      const pulse = 1 + Math.sin(time * 2 + phase) * 0.08;
      ringRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group position={[position[0], GROUND_Y, position[1]]}>
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, 0]}
        onClick={(event) => {
          event.stopPropagation();
          onOpen();
        }}
      >
        <ringGeometry args={[0.7, 0.82, 30]} />
        <meshBasicMaterial color={color} transparent opacity={0.55} depthWrite={false} />
      </mesh>

      <group
        ref={groupRef}
        onClick={(event) => {
          event.stopPropagation();
          onOpen();
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          setCursor(true);
        }}
        onPointerOut={() => setCursor(false)}
      >
        <ChibiAvatar profile={profile} scale={0.95} />
        {isNew ? (
          <mesh position={[0, 2.15, 0]} rotation={[0, 0.4, 0]}>
            <octahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial color="#F4C95D" emissive="#F4C95D" emissiveIntensity={0.45} />
          </mesh>
        ) : null}
      </group>

      {compact ? null : (
        <Html center position={[0, 2.7, 0]} zIndexRange={[15, 0]} style={{ pointerEvents: "none" }}>
          <div className="world-label">
            <div
              className="label-card !border-white/70"
              style={{ boxShadow: `0 6px 18px ${color}30` }}
            >
              <span className="label-emoji" style={{ background: `${color}18` }}>
                {emoji}
              </span>
              <div>
                <div className="label-title">
                  {npcName}
                  <span className="ml-1 font-medium opacity-45">{collegeName}</span>
                </div>
                <div className="label-sub">按 E 聊聊 · {isNew ? "NEW" : "VISITED"}</div>
              </div>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

export function LandmarkMarkers({ compact = false }: { compact?: boolean }) {
  const openLandmark = useGameStore((state) => state.openLandmark);
  const stamps = useGameStore((state) => state.stamps);

  return (
    <>
      {LANDMARKS.map((landmark, index) => (
        <LandmarkMarker
          key={landmark.id}
          landmark={landmark}
          collected={stamps.includes(landmark.id)}
          onOpen={() => openLandmark(landmark.id)}
          index={index}
          compact={compact}
        />
      ))}
    </>
  );
}

function LandmarkMarker({
  landmark,
  collected,
  onOpen,
  index,
  compact,
}: {
  landmark: (typeof LANDMARKS)[number];
  collected: boolean;
  onOpen: () => void;
  index: number;
  compact: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const phase = index * 1.3;

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y = time * 0.35 + phase;
    }
    if (ringRef.current) {
      ringRef.current.scale.setScalar(1 + Math.sin(time * 1.8 + phase) * 0.07);
    }
  });

  return (
    <group position={[landmark.position[0], GROUND_Y, landmark.position[1]]}>
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, 0]}
        onClick={(event) => {
          event.stopPropagation();
          onOpen();
        }}
      >
        <ringGeometry args={[0.62, 0.78, 6]} />
        <meshBasicMaterial
          color={collected ? "#F4C95D" : landmark.color}
          transparent
          opacity={0.65}
          depthWrite={false}
        />
      </mesh>

      <group
        onClick={(event) => {
          event.stopPropagation();
          onOpen();
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          setCursor(true);
        }}
        onPointerOut={() => setCursor(false)}
      >
        {/* sign post */}
        <mesh castShadow position={[0, 0.58, 0]}>
          <cylinderGeometry args={[0.055, 0.08, 1.16, 6]} />
          <meshStandardMaterial color="#7A5B3A" roughness={0.9} flatShading />
        </mesh>
        <mesh castShadow position={[0, 1.16, 0]} rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.5, 0.06, 0.06]} />
          <meshStandardMaterial color="#7A5B3A" roughness={0.9} />
        </mesh>
        <mesh castShadow position={[0, 1.38, 0]}>
          <boxGeometry args={[0.72, 0.46, 0.12]} />
          <meshStandardMaterial color={collected ? "#F4C95D" : landmark.color} roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0, 1.38, 0.075]}>
          <boxGeometry args={[0.56, 0.31, 0.015]} />
          <meshStandardMaterial color="#FFF8E8" roughness={0.9} />
        </mesh>

        <group ref={groupRef} position={[0, 1.86, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.18, 0.012, 4, 14]} />
            <meshBasicMaterial color={collected ? "#F4C95D" : "#FFF8E8"} transparent opacity={0.8} />
          </mesh>
          <mesh>
            <icosahedronGeometry args={[0.11, 0]} />
            <meshStandardMaterial
              color={collected ? "#F4C95D" : "#FFF8E8"}
              emissive={collected ? "#F4C95D" : "#FFF8E8"}
              emissiveIntensity={0.25}
            />
          </mesh>
        </group>
      </group>

      {compact ? null : (
        <Html center position={[0, 2.35, 0]} zIndexRange={[14, 0]} style={{ pointerEvents: "none" }}>
          <div className="world-label">
            <div className="label-card">
              <span className="label-emoji" style={{ background: `${landmark.color}18` }}>
                {landmark.icon}
              </span>
              <div>
                <div className="label-title">{landmark.name}</div>
                <div className="label-sub">{collected ? "✓ 已集章" : "LANDMARK · 按 E 導覽"}</div>
              </div>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
