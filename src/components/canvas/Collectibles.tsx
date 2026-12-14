"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { COLLECTIBLES } from "@/data/world";
import { useGameStore } from "@/store/useGameStore";

function CollectibleItem({
  id,
  position,
  emoji,
  name,
}: {
  id: string;
  position: [number, number];
  emoji: string;
  name: string;
}) {
  const ref = useRef<THREE.Group>(null);
  const collected = useGameStore((state) => state.collectedItems.includes(id));
  const near = useGameStore((state) => state.nearInteraction);

  useFrame(({ clock }) => {
    if (!ref.current || collected) return;
    const t = clock.elapsedTime;
    ref.current.position.y = 0.72 + Math.sin(t * 2.2 + position[0]) * 0.12;
    ref.current.rotation.y = t * 1.2;
  });

  if (collected) return null;

  const isNear = near?.type === "collectible" && near.id === id;

  return (
    <group ref={ref} position={[position[0], 0.72, position[1]]}>
      <mesh castShadow>
        <octahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color="#FFD86B" emissive="#FFB84A" emissiveIntensity={isNear ? 1.4 : 0.7} roughness={0.25} metalness={0.15} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.45, 0]}>
        <ringGeometry args={[0.22, 0.34, 24]} />
        <meshBasicMaterial color="#FFF2A8" transparent opacity={isNear ? 0.9 : 0.45} />
      </mesh>
      <pointLight position={[0, 0.3, 0]} intensity={isNear ? 2.2 : 1.0} distance={3.5} color="#FFE38A" />
      <Html center distanceFactor={18} position={[0, 0.75, 0]} style={{ pointerEvents: "none" }}>
        <div
          style={{
            transform: `scale(${isNear ? 1.12 : 1})`,
            transition: "transform 120ms ease",
            fontSize: 18,
            filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.25))",
            userSelect: "none",
          }}
        >
          {emoji}
        </div>
        {isNear ? (
          <div
            style={{
              marginTop: 4,
              padding: "3px 8px",
              borderRadius: 999,
              background: "rgba(23,59,52,0.88)",
              color: "#FFF8EA",
              fontSize: 10,
              fontWeight: 800,
              whiteSpace: "nowrap",
              fontFamily: '"Noto Sans TC", sans-serif',
            }}
          >
            {name}
          </div>
        ) : null}
      </Html>
    </group>
  );
}

function LuckyMailbox() {
  const ref = useRef<THREE.Group>(null);
  const [spin, setSpin] = useState(0);
  const addToast = useGameStore((s) => s.addToast);
  const messages = useMemo(
    () => [
      "今天也要相信自己，你比想像中更適合南大！",
      "慢慢探索沒關係，喜歡的事會帶你找到方向。",
      "每個系都有人在發光，也包含未來的你。",
      "去問問 AI 學長姐吧，也許會有新發現！",
    ],
    [],
  );

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.4;
    if (spin > 0) {
      ref.current.rotation.y += delta * 8;
      setSpin((v) => Math.max(0, v - delta));
    }
  });

  return (
    <group ref={ref} position={[6.2, 0.45, 2.4]}>
      <mesh castShadow position={[0, 0.45, 0]} onClick={(e) => { e.stopPropagation(); setSpin(0.8); addToast({ title: "幸運信箱", detail: messages[Math.floor(Math.random() * messages.length)], tone: "warm" }); }}>
        <cylinderGeometry args={[0.28, 0.32, 0.9, 12]} />
        <meshStandardMaterial color="#F2785C" roughness={0.5} />
      </mesh>
      <mesh castShadow position={[0, 0.95, 0]} onClick={(e) => { e.stopPropagation(); setSpin(0.8); addToast({ title: "幸運信箱", detail: messages[Math.floor(Math.random() * messages.length)], tone: "warm" }); }}>
        <sphereGeometry args={[0.3, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#E85D45" roughness={0.45} />
      </mesh>
      <mesh position={[0.22, 0.55, 0]}>
        <boxGeometry args={[0.06, 0.12, 0.2]} />
        <meshStandardMaterial color="#FFF4D6" />
      </mesh>
      <Html center distanceFactor={16} position={[0, 1.5, 0]} style={{ pointerEvents: "none" }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: "#173b34", background: "rgba(255,248,234,0.92)", padding: "3px 8px", borderRadius: 999, whiteSpace: "nowrap", fontFamily: '"Noto Sans TC", sans-serif' }}>
          📮 點我抽幸運訊息
        </div>
      </Html>
    </group>
  );
}

function Pinwheel({ position, color }: { position: [number, number]; color: string }) {
  const ref = useRef<THREE.Group>(null);
  const [boost, setBoost] = useState(0);
  const addToast = useGameStore((s) => s.addToast);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.z += delta * (1.5 + boost * 10);
    if (boost > 0) setBoost((v) => Math.max(0, v - delta * 1.2));
  });
  return (
    <group position={[position[0], 0.45, position[1]]}>
      <mesh castShadow position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 1.1, 8]} />
        <meshStandardMaterial color="#E8DCC8" />
      </mesh>
      <group ref={ref} position={[0, 1.12, 0.06]} onClick={(e) => { e.stopPropagation(); setBoost(2); addToast({ title: "風車轉轉！", detail: "你撥動了校園風車，今天運氣 +1。", tone: "success" }); }}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[Math.cos((i * Math.PI) / 2) * 0.18, Math.sin((i * Math.PI) / 2) * 0.18, 0]} rotation={[0, 0, (i * Math.PI) / 2]}>
            <boxGeometry args={[0.34, 0.16, 0.03]} />
            <meshStandardMaterial color={i % 2 === 0 ? color : "#FFF4D6"} />
          </mesh>
        ))}
        <mesh>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshStandardMaterial color="#F4C95D" />
        </mesh>
      </group>
    </group>
  );
}

export default function Collectibles() {
  return (
    <group>
      {COLLECTIBLES.map((item) => (
        <CollectibleItem key={item.id} id={item.id} position={item.position} emoji={item.emoji} name={item.name} />
      ))}
      <LuckyMailbox />
      <Pinwheel position={[-10.5, 12.8]} color="#75C99B" />
      <Pinwheel position={[11.2, -8.5]} color="#7EC8E8" />
    </group>
  );
}
