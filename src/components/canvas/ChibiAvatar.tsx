"use client";

import type { AvatarProfile } from "@/lib/types";

interface ChibiAvatarProps {
  profile: Pick<AvatarProfile, "skin" | "hair" | "hairStyle" | "outfit" | "accent">;
  scale?: number;
  wave?: boolean;
}

export default function ChibiAvatar({ profile, scale = 1 }: ChibiAvatarProps) {
  return (
    <group scale={scale}>
      {/* shadow blob */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.44, 24]} />
        <meshBasicMaterial color="#133F35" transparent opacity={0.2} depthWrite={false} />
      </mesh>

      {/* legs */}
      <mesh castShadow position={[-0.16, 0.26, 0]}>
        <capsuleGeometry args={[0.1, 0.22, 3, 8]} />
        <meshStandardMaterial color="#3F4D4A" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0.16, 0.26, 0]}>
        <capsuleGeometry args={[0.1, 0.22, 3, 8]} />
        <meshStandardMaterial color="#3F4D4A" roughness={0.9} />
      </mesh>

      {/* shoes */}
      <mesh castShadow position={[-0.16, 0.1, 0.06]}>
        <boxGeometry args={[0.21, 0.12, 0.32]} />
        <meshStandardMaterial color="#263C37" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0.16, 0.1, 0.06]}>
        <boxGeometry args={[0.21, 0.12, 0.32]} />
        <meshStandardMaterial color="#263C37" roughness={0.9} />
      </mesh>

      {/* body */}
      <mesh castShadow position={[0, 0.75, 0]}>
        <capsuleGeometry args={[0.3, 0.34, 4, 10]} />
        <meshStandardMaterial color={profile.outfit} roughness={0.86} flatShading />
      </mesh>

      {/* backpack */}
      <mesh castShadow position={[0, 0.8, -0.31]}>
        <boxGeometry args={[0.42, 0.48, 0.2]} />
        <meshStandardMaterial color={profile.accent} roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 0.78, -0.42]}>
        <boxGeometry args={[0.24, 0.2, 0.06]} />
        <meshStandardMaterial color={profile.accent} roughness={0.8} />
      </mesh>

      {/* arms */}
      <mesh castShadow position={[-0.38, 0.79, 0]} rotation={[0, 0, -0.2]}>
        <capsuleGeometry args={[0.085, 0.32, 3, 8]} />
        <meshStandardMaterial color={profile.outfit} roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0.38, 0.79, 0]} rotation={[0, 0, 0.2]}>
        <capsuleGeometry args={[0.085, 0.32, 3, 8]} />
        <meshStandardMaterial color={profile.outfit} roughness={0.9} />
      </mesh>

      {/* hands */}
      <mesh castShadow position={[-0.42, 0.58, 0.02]}>
        <sphereGeometry args={[0.1, 10, 8]} />
        <meshStandardMaterial color={profile.skin} roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0.42, 0.58, 0.02]}>
        <sphereGeometry args={[0.1, 10, 8]} />
        <meshStandardMaterial color={profile.skin} roughness={0.9} />
      </mesh>

      {/* scarf / accent */}
      <mesh position={[0, 1.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.27, 0.055, 6, 16]} />
        <meshStandardMaterial color={profile.accent} roughness={0.7} />
      </mesh>

      {/* head */}
      <mesh castShadow position={[0, 1.35, 0]}>
        <sphereGeometry args={[0.39, 18, 14]} />
        <meshStandardMaterial color={profile.skin} roughness={0.92} />
      </mesh>

      {/* ears */}
      <mesh position={[-0.38, 1.34, 0]}>
        <sphereGeometry args={[0.085, 8, 6]} />
        <meshStandardMaterial color={profile.skin} roughness={0.9} />
      </mesh>
      <mesh position={[0.38, 1.34, 0]}>
        <sphereGeometry args={[0.085, 8, 6]} />
        <meshStandardMaterial color={profile.skin} roughness={0.9} />
      </mesh>

      {/* face */}
      <mesh position={[-0.135, 1.37, 0.355]}>
        <sphereGeometry args={[0.038, 8, 6]} />
        <meshBasicMaterial color="#2B2623" />
      </mesh>
      <mesh position={[0.135, 1.37, 0.355]}>
        <sphereGeometry args={[0.038, 8, 6]} />
        <meshBasicMaterial color="#2B2623" />
      </mesh>
      <mesh position={[-0.225, 1.27, 0.345]}>
        <sphereGeometry args={[0.062, 8, 6]} />
        <meshBasicMaterial color="#E88C7D" transparent opacity={0.55} />
      </mesh>
      <mesh position={[0.225, 1.27, 0.345]}>
        <sphereGeometry args={[0.062, 8, 6]} />
        <meshBasicMaterial color="#E88C7D" transparent opacity={0.55} />
      </mesh>
      <mesh position={[0, 1.27, 0.37]}>
        <torusGeometry args={[0.055, 0.012, 5, 10, Math.PI]} />
        <meshBasicMaterial color="#8C4A40" />
      </mesh>

      <Hairstyle profile={profile} />
    </group>
  );
}

function Hairstyle({ profile }: { profile: ChibiAvatarProps["profile"] }) {
  const { hairStyle, hair } = profile;

  if (hairStyle === "beanie") {
    return (
      <>
        <mesh castShadow position={[0, 1.56, -0.02]}>
          <sphereGeometry args={[0.405, 14, 10, 0, Math.PI * 2, 0, Math.PI / 1.8]} />
          <meshStandardMaterial color={profile.accent} roughness={0.85} flatShading />
        </mesh>
        <mesh castShadow position={[0, 1.46, -0.01]}>
          <cylinderGeometry args={[0.43, 0.43, 0.12, 16]} />
          <meshStandardMaterial color={profile.accent} roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 1.49, 0.39]}>
          <boxGeometry args={[0.12, 0.08, 0.04]} />
          <meshStandardMaterial color="#FFF8E7" />
        </mesh>
      </>
    );
  }

  return (
    <>
      {/* hair cap */}
      <mesh castShadow position={[0, 1.54, -0.02]}>
        <sphereGeometry args={[0.405, 16, 12, 0, Math.PI * 2, 0, Math.PI / 1.65]} />
        <meshStandardMaterial color={hair} roughness={0.88} flatShading />
      </mesh>
      {/* fringe */}
      <mesh castShadow position={[0, 1.53, 0.29]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[0.58, 0.15, 0.17]} />
        <meshStandardMaterial color={hair} roughness={0.9} flatShading />
      </mesh>

      {hairStyle === "bob" ? (
        <>
          <mesh castShadow position={[-0.34, 1.3, 0.02]}>
            <capsuleGeometry args={[0.12, 0.25, 3, 8]} />
            <meshStandardMaterial color={hair} roughness={0.9} flatShading />
          </mesh>
          <mesh castShadow position={[0.34, 1.3, 0.02]}>
            <capsuleGeometry args={[0.12, 0.25, 3, 8]} />
            <meshStandardMaterial color={hair} roughness={0.9} flatShading />
          </mesh>
          <mesh castShadow position={[0, 1.3, -0.3]}>
            <boxGeometry args={[0.64, 0.43, 0.16]} />
            <meshStandardMaterial color={hair} roughness={0.9} flatShading />
          </mesh>
        </>
      ) : null}

      {hairStyle === "bun" ? (
        <>
          <mesh castShadow position={[0, 1.65, -0.28]}>
            <sphereGeometry args={[0.2, 12, 10]} />
            <meshStandardMaterial color={hair} roughness={0.9} flatShading />
          </mesh>
          <mesh position={[-0.31, 1.44, 0.11]}>
            <sphereGeometry args={[0.06, 8, 6]} />
            <meshStandardMaterial color={profile.accent} roughness={0.7} />
          </mesh>
        </>
      ) : null}

      {hairStyle === "short" ? (
        <>
          <mesh castShadow position={[-0.37, 1.42, -0.02]}>
            <boxGeometry args={[0.1, 0.18, 0.29]} />
            <meshStandardMaterial color={hair} roughness={0.9} flatShading />
          </mesh>
          <mesh castShadow position={[0.37, 1.42, -0.02]}>
            <boxGeometry args={[0.1, 0.18, 0.29]} />
            <meshStandardMaterial color={hair} roughness={0.9} flatShading />
          </mesh>
        </>
      ) : null}
    </>
  );
}
