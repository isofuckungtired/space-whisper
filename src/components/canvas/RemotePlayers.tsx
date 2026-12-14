"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { AvatarProfile } from "@/lib/types";
import ChibiAvatar from "./ChibiAvatar";

interface RemoteStudent {
  id: string;
  base: [number, number];
  radius: number;
  speed: number;
  phase: number;
  profile: AvatarProfile;
  bubble?: string;
  emoji: string;
}

const STUDENTS: RemoteStudent[] = [
  {
    id: "student-1",
    base: [-1.1, 6.3],
    radius: 0.8,
    speed: 0.38,
    phase: 0.2,
    emoji: "🍹",
    profile: {
      name: "芒果冰半糖",
      tag: "南大在校生",
      skin: "#E2AA83",
      hair: "#5B3A29",
      hairStyle: "bob",
      outfit: "#D5A23C",
      accent: "#FFF4D6",
    },
  },
  {
    id: "student-2",
    base: [1.8, 5.6],
    radius: 0.65,
    speed: 0.45,
    phase: 2.1,
    emoji: "🌱",
    bubble: "新生報到！🙋",
    profile: {
      name: "小島新生",
      tag: "準大一新生",
      skin: "#F8DFC2",
      hair: "#2F2722",
      hairStyle: "short",
      outfit: "#4F8DDF",
      accent: "#9ED8FF",
    },
  },
  {
    id: "student-3",
    base: [-12.4, 3.6],
    radius: 1.1,
    speed: 0.3,
    phase: 1.3,
    emoji: "📖",
    profile: {
      name: "府城夜風",
      tag: "高中生探險家",
      skin: "#F3C9A5",
      hair: "#9B623A",
      hairStyle: "bun",
      outfit: "#4FA477",
      accent: "#B8E5CC",
    },
  },
  {
    id: "student-4",
    base: [12.6, 3.5],
    radius: 0.9,
    speed: 0.42,
    phase: 3.4,
    emoji: "💻",
    bubble: "有人在圖書館嗎？",
    profile: {
      name: "編譯中的阿宅",
      tag: "南大在校生",
      skin: "#C68661",
      hair: "#3A2F2A",
      hairStyle: "beanie",
      outfit: "#5B7DB1",
      accent: "#F4C95D",
    },
  },
  {
    id: "student-5",
    base: [-6.8, -10.6],
    radius: 0.75,
    speed: 0.35,
    phase: 0.9,
    emoji: "🦩",
    profile: {
      name: "濕地小隊長",
      tag: "南大在校生",
      skin: "#E2AA83",
      hair: "#4A342A",
      hairStyle: "bob",
      outfit: "#4FA477",
      accent: "#FFF4D6",
    },
  },
  {
    id: "student-6",
    base: [6.7, -10.6],
    radius: 1.0,
    speed: 0.3,
    phase: 2.8,
    emoji: "🎻",
    profile: {
      name: "琴房夜未眠",
      tag: "學長姐",
      skin: "#F8DFC2",
      hair: "#B95A58",
      hairStyle: "bun",
      outfit: "#9B72DE",
      accent: "#F5B9A5",
    },
  },
  {
    id: "student-7",
    base: [1.6, 12.0],
    radius: 1.2,
    speed: 0.26,
    phase: 4.2,
    emoji: "🏀",
    bubble: "一起解學院試煉？",
    profile: {
      name: "中山館阿龍",
      tag: "南大在校生",
      skin: "#8A5A3D",
      hair: "#2F2722",
      hairStyle: "short",
      outfit: "#E5914B",
      accent: "#75C7A5",
    },
  },
];

const GROUND_Y = 0.45;

export default function RemotePlayers({ compact = false }: { compact?: boolean }) {
  return (
    <>
      {STUDENTS.map((student) => (
        <RemoteStudentAvatar key={student.id} student={student} compact={compact} />
      ))}
    </>
  );
}

function RemoteStudentAvatar({ student, compact }: { student: RemoteStudent; compact: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const lastPosition = useRef(new THREE.Vector2(student.base[0], student.base[1]));

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    const angle = time * student.speed + student.phase;
    const x = student.base[0] + Math.cos(angle) * student.radius;
    const z = student.base[1] + Math.sin(angle) * student.radius;

    if (groupRef.current) {
      const dx = x - lastPosition.current.x;
      const dz = z - lastPosition.current.y;
      groupRef.current.position.set(
        x,
        GROUND_Y + Math.abs(Math.sin(time * 8 + student.phase)) * 0.018,
        z,
      );

      if (Math.abs(dx) + Math.abs(dz) > 0.0005) {
        const target = Math.atan2(dx, dz);
        const current = groupRef.current.rotation.y;
        const shortest = Math.atan2(Math.sin(target - current), Math.cos(target - current));
        groupRef.current.rotation.y = current + shortest * 0.06;
      }
      lastPosition.current.set(x, z);
    }
  });

  return (
    <group ref={groupRef} position={[student.base[0], GROUND_Y, student.base[1]]}>
      <ChibiAvatar profile={student.profile} scale={0.92} />
      {compact ? null : (
        <Html center position={[0, 2.2, 0]} zIndexRange={[12, 0]} style={{ pointerEvents: "none" }}>
          <div className="world-label opacity-90">
            <div className="label-card">
              <span className="label-emoji" style={{ background: `${student.profile.outfit}18` }}>
                {student.emoji}
              </span>
              <div>
                <div className="label-title">{student.profile.name}</div>
                <div className="label-sub">#{student.profile.tag}</div>
              </div>
            </div>
          </div>
        </Html>
      )}
      {!compact && student.bubble ? (
        <Html center position={[0, 2.78, 0]} zIndexRange={[13, 0]} style={{ pointerEvents: "none" }}>
          <div className="speech-bubble">{student.bubble}</div>
        </Html>
      ) : null}
    </group>
  );
}
