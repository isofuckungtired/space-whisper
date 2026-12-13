"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ZONES } from "@/data/world";
import { COLLEGES } from "@/lib/knowledge";

const TREE_SPOTS: Array<[number, number, number, string]> = [
  [-20.5, 5.5, 1.05, "#5A9A63"],
  [-19.2, -5.2, 0.9, "#6BAE6A"],
  [-17.2, 8.5, 1.15, "#D8A83E"],
  [-8.8, 7.3, 0.9, "#5A9A63"],
  [-4.4, 10.2, 1.05, "#6BAE6A"],
  [4.8, 9.1, 0.9, "#5A9A63"],
  [8.1, 6.6, 1.1, "#79B86B"],
  [17.2, 7.2, 0.95, "#5A9A63"],
  [20.4, 1.5, 1.2, "#D8A83E"],
  [18.4, -8.1, 0.9, "#6BAE6A"],
  [11.2, -9.4, 1.0, "#5A9A63"],
  [2.6, -7.9, 0.85, "#79B86B"],
  [-14.2, -8.4, 1.1, "#5A9A63"],
  [-18.2, -11.0, 0.9, "#D8A83E"],
  [-2.4, -17.6, 1.15, "#6BAE6A"],
  [15.2, -13.6, 0.95, "#B675B0"],
  [12.8, -18.0, 1.05, "#9B72DE"],
  [-12.6, -16.2, 1.25, "#4F9A6A"],
  [-14.3, 3.2, 0.75, "#D8A83E"],
  [9.0, 2.4, 0.8, "#6BAE6A"],
  [3.3, 12.4, 0.78, "#79B86B"],
  [-8.0, 14.8, 0.9, "#6BAE6A"],
  [9.2, 14.4, 0.85, "#5A9A63"],
  [-21.0, -1.5, 0.75, "#79B86B"],
  [20.8, -3.2, 0.8, "#6BAE6A"],
  [-5.5, -9.8, 0.65, "#5A9A63"],
  [4.0, -9.8, 0.65, "#B675B0"],
];

const FLOWER_SPOTS: Array<[number, number, string]> = [
  [-5.2, 6.4, "#FF9B87"],
  [-3.2, 6.8, "#F4C95D"],
  [2.2, 6.2, "#FFD4A8"],
  [4.7, 3.1, "#FF9B87"],
  [-9.8, 2.5, "#F4C95D"],
  [-13.3, 4.1, "#FFD4A8"],
  [11.1, 4.0, "#9ED8FF"],
  [15.1, -5.1, "#FF9B87"],
  [-11.2, -9.7, "#F4C95D"],
  [-4.8, -11.0, "#B8E5CC"],
  [5.1, -9.7, "#E7D7FF"],
  [10.8, -12.4, "#FF9B87"],
  [-2.7, 12.8, "#F4C95D"],
  [4.1, 14.9, "#FF9B87"],
];

const ROCKS: Array<[number, number, number, number]> = [
  [23.2, -3.4, 0.8, 0.6],
  [-23.4, 1.1, 0.65, 0.9],
  [21.7, 9.4, 0.9, 0.7],
  [-21.1, 10.3, 0.7, 0.6],
  [18.8, -14.4, 1.05, 0.8],
  [-17.4, 14.1, 0.8, 0.65],
];

const PATH_SEGMENTS: Array<{ from: [number, number]; to: [number, number]; width?: number }> = [
  { from: [0, 7.4], to: [-12.2, 3.2], width: 1.25 },
  { from: [0, 7.4], to: [12.2, 3.2], width: 1.25 },
  { from: [0, 5.6], to: [-6.4, -9.6], width: 1.1 },
  { from: [0, 5.6], to: [6.4, -9.6], width: 1.1 },
  { from: [0, 7.4], to: [0, 11.2], width: 1.35 },
  { from: [-12.2, 3.2], to: [-7.0, -8.8], width: 0.85 },
  { from: [12.2, 3.2], to: [7.0, -8.8], width: 0.85 },
  { from: [-12.2, 3.2], to: [-6.6, 3.4], width: 0.75 },
  { from: [12.2, 3.2], to: [6.6, 3.4], width: 0.75 },
];

function groundY() {
  return 0.32;
}

export function IslandBase() {
  return (
    <group>
      {/* rock base */}
      <mesh position={[0, -3.45, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[22.1, 12.6, 5.6, 14]} />
        <meshStandardMaterial color="#9C7C57" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, -1.6, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[24.2, 22.1, 3.2, 14]} />
        <meshStandardMaterial color="#C5A977" roughness={1} flatShading />
      </mesh>
      {/* sandy beach shelf */}
      <mesh position={[0, -0.52, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[25.0, 24.2, 1.15, 14]} />
        <meshStandardMaterial color="#F2DCA9" roughness={0.95} flatShading />
      </mesh>
      {/* grass plateau */}
      <mesh position={[0, 0.13, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[23.7, 24.6, 0.36, 14]} />
        <meshStandardMaterial color="#85BE78" roughness={0.96} flatShading />
      </mesh>
      {/* meadow variation patches */}
      {[
        [-9, -4, 6.5],
        [8, 5, 5.4],
        [-3, -15, 5.8],
        [15, -9, 4.6],
      ].map(([x, z, scale], index) => (
        <mesh key={index} position={[x, 0.315, z]} rotation={[-Math.PI / 2, 0, index * 0.7]}>
          <circleGeometry args={[scale, 18]} />
          <meshStandardMaterial color={index % 2 ? "#90C982" : "#79B770"} transparent opacity={0.4} />
        </mesh>
      ))}
      {/* beach details */}
      {ROCKS.map(([x, z, scale, rotation], index) => (
        <mesh
          key={`rock-${index}`}
          position={[x, 0.14, z]}
          rotation={[0, rotation, 0]}
          scale={scale}
          castShadow
        >
          <dodecahedronGeometry args={[0.65, 0]} />
          <meshStandardMaterial color={index % 2 ? "#A9A18C" : "#C1B69C"} roughness={0.95} flatShading />
        </mesh>
      ))}
    </group>
  );
}

export function Water() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame(({ clock }) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = clock.elapsedTime;
    }
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.25, 0]} receiveShadow>
      <planeGeometry args={[130, 130, 80, 80]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={`
          uniform float uTime;
          varying float vWave;
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec3 p = position;
            float wave = sin(p.x * 0.20 + uTime * 0.55) * 0.18
                       + cos(p.y * 0.16 + uTime * 0.42) * 0.15
                       + sin((p.x + p.y) * 0.11 + uTime * 0.28) * 0.08;
            p.z += wave;
            vWave = wave;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `}
        fragmentShader={`
          varying float vWave;
          varying vec2 vUv;
          void main() {
            vec3 deep = vec3(0.20, 0.55, 0.58);
            vec3 shallow = vec3(0.49, 0.82, 0.79);
            vec3 color = mix(deep, shallow, smoothstep(-0.32, 0.26, vWave));
            float stripe = sin((vUv.x + vUv.y) * 190.0) * 0.012;
            color += stripe;
            float foam = smoothstep(0.21, 0.29, vWave);
            color = mix(color, vec3(0.94, 0.98, 0.89), foam * 0.42);
            gl_FragColor = vec4(color, 1.0);
          }
        `}
      />
    </mesh>
  );
}

export function PathNetwork() {
  return (
    <group>
      {PATH_SEGMENTS.map((segment, index) => {
        const [x1, z1] = segment.from;
        const [x2, z2] = segment.to;
        const length = Math.hypot(x2 - x1, z2 - z1);
        const angle = Math.atan2(x2 - x1, z2 - z1);
        return (
          <group key={index}>
            <mesh
              position={[(x1 + x2) / 2, groundY() + 0.02, (z1 + z2) / 2]}
              rotation={[0, angle, 0]}
              receiveShadow
            >
              <boxGeometry args={[segment.width ?? 1, 0.09, length]} />
              <meshStandardMaterial color="#F8E7BF" roughness={1} />
            </mesh>
            <mesh
              position={[(x1 + x2) / 2, groundY() + 0.025, (z1 + z2) / 2]}
              rotation={[0, angle, 0]}
            >
              <boxGeometry args={[Math.max(0.18, (segment.width ?? 1) - 0.35), 0.1, length]} />
              <meshStandardMaterial color="#FFF4D6" roughness={1} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export function ZonePads() {
  return (
    <group>
      {ZONES.map((zone) => (
        <group key={zone.id} position={[zone.position[0], 0, zone.position[1]]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, groundY() + 0.005, 0]}>
            <circleGeometry args={[5.25, 8]} />
            <meshStandardMaterial color={zone.color} transparent opacity={0.15} depthWrite={false} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, groundY() + 0.012, 0]}>
            <ringGeometry args={[5.15, 5.32, 8]} />
            <meshBasicMaterial color={zone.color} transparent opacity={0.38} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function CentralPlaza() {
  return (
    <group position={[0, 0, 4.8]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, groundY() + 0.03, 0]} receiveShadow>
        <circleGeometry args={[3.5, 32]} />
        <meshStandardMaterial color="#F2D7AC" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, groundY() + 0.035, 0]}>
        <ringGeometry args={[1.4, 1.62, 32]} />
        <meshStandardMaterial color="#C98B65" roughness={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, groundY() + 0.036, 0]}>
        <ringGeometry args={[2.25, 2.42, 32]} />
        <meshStandardMaterial color="#C98B65" roughness={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, groundY() + 0.034, 0]}>
        <ringGeometry args={[3.22, 3.42, 32]} />
        <meshStandardMaterial color="#F0C88C" roughness={0.9} />
      </mesh>
      {/* compass star */}
      {Array.from({ length: 8 }).map((_, index) => {
        const angle = (index / 8) * Math.PI * 2;
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * 2.75, groundY() + 0.04, Math.sin(angle) * 2.75]}
            rotation={[-Math.PI / 2, 0, -angle]}
          >
            <planeGeometry args={[0.16, 0.55]} />
            <meshBasicMaterial color="#B9805D" transparent opacity={0.4} />
          </mesh>
        );
      })}
      {/* flag pole */}
      <group position={[0, 0.33, 0.4]}>
        <mesh castShadow position={[0, 1.2, 0]}>
          <cylinderGeometry args={[0.055, 0.08, 2.4, 8]} />
          <meshStandardMaterial color="#6E5B46" roughness={0.7} metalness={0.2} />
        </mesh>
        <mesh position={[0.35, 2.0, 0]} rotation={[0, 0, -0.08]}>
          <planeGeometry args={[0.72, 0.46]} />
          <meshStandardMaterial color="#F2785C" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.58, 1.73, 0]} rotation={[0, 0, -0.08]}>
          <planeGeometry args={[0.28, 0.23]} />
          <meshStandardMaterial color="#F4C95D" side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}

export function Buildings() {
  return (
    <group>
      <RedBuilding position={[-3.8, 0, 2.0]} />
      <Library position={[3.9, 0, 1.7]} />
      <TownBuilding
        position={[-15.2, 0, -0.6]}
        color="#F4E5C6"
        roof="#C06C45"
        awning="#D5A23C"
        variant={0}
      />
      <TownBuilding
        position={[-10.8, 0, -0.6]}
        color="#F6DCCB"
        roof="#9F5844"
        awning="#DF708C"
        variant={1}
      />
      <Cafe position={[-11.9, 0, -4.1]} />
      <TechTower position={[13.8, 0, -1.0]} />
      <Greenhouse position={[-7.3, 0, -14.0]} />
      <WindTurbine position={[-10.0, 0, -13.0]} />
      <Pond position={[-4.6, 0, -15.4]} />
      <ArtMuseum position={[8.0, 0, -14.0]} />
      <OpenStage position={[4.8, 0, -14.2]} />
      <SportsField position={[0, 0, 13.4]} />
      <Dorm position={[-5.0, 0, 17.0]} />
      <StudentCenter position={[5.0, 0, 17.0]} />
      <MainGate position={[0, 0, 8.55]} />
    </group>
  );
}

function RedBuilding({ position }: { position: [number, number, number] }) {
  const windowPositions = [-2.05, -1.02, 0, 1.02, 2.05];
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 1.25, 0]}>
        <boxGeometry args={[5.25, 2.1, 3.2]} />
        <meshStandardMaterial color="#B85A45" roughness={0.85} flatShading />
      </mesh>
      <mesh castShadow position={[0, 2.42, 0]}>
        <boxGeometry args={[5.65, 0.24, 3.55]} />
        <meshStandardMaterial color="#873C2D" roughness={0.9} flatShading />
      </mesh>
      <mesh castShadow position={[0, 2.62, 0]}>
        <boxGeometry args={[1.95, 0.2, 2.1]} />
        <meshStandardMaterial color="#A34D38" roughness={0.9} flatShading />
      </mesh>
      {/* cream trim */}
      <mesh position={[0, 0.66, 1.62]}>
        <boxGeometry args={[5.28, 0.13, 0.09]} />
        <meshStandardMaterial color="#FFF0D0" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.2, 1.62]}>
        <boxGeometry args={[5.28, 0.12, 0.09]} />
        <meshStandardMaterial color="#FFF0D0" roughness={0.9} />
      </mesh>
      {/* arches/windows */}
      {windowPositions.map((x) => (
        <group key={x} position={[x, 1.4, 1.63]}>
          <mesh>
            <boxGeometry args={[0.48, 0.83, 0.06]} />
            <meshStandardMaterial color="#FFF0D0" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.02, 0.035]}>
            <boxGeometry args={[0.34, 0.64, 0.02]} />
            <meshStandardMaterial color="#728D84" roughness={0.4} metalness={0.1} />
          </mesh>
          <mesh position={[0, 0.36, 0.04]}>
            <cylinderGeometry args={[0.17, 0.17, 0.035, 12, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#FFF0D0" roughness={0.7} />
          </mesh>
        </group>
      ))}
      {/* columns */}
      {[-2.45, -1.6, -0.8, 0.8, 1.6, 2.45].map((x) => (
        <mesh key={x} castShadow position={[x, 1.27, 1.85]}>
          <cylinderGeometry args={[0.085, 0.095, 1.95, 7]} />
          <meshStandardMaterial color="#FFF1D6" roughness={0.8} />
        </mesh>
      ))}
      {/* clock */}
      <group position={[0, 2.17, 1.73]}>
        <mesh>
          <cylinderGeometry args={[0.31, 0.31, 0.06, 20]} />
          <meshStandardMaterial color="#FFF0D0" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.02, 0.035]} rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.04, 0.22, 0.015]} />
          <meshBasicMaterial color="#5C3F35" />
        </mesh>
        <mesh position={[0.06, -0.03, 0.035]} rotation={[0, 0, -Math.PI / 4]}>
          <boxGeometry args={[0.035, 0.16, 0.015]} />
          <meshBasicMaterial color="#5C3F35" />
        </mesh>
      </group>
      {/* steps */}
      <mesh receiveShadow position={[0, 0.19, 2.16]}>
        <boxGeometry args={[2.6, 0.22, 0.7]} />
        <meshStandardMaterial color="#E9D1A7" roughness={0.95} />
      </mesh>
      <mesh receiveShadow position={[0, 0.09, 2.55]}>
        <boxGeometry args={[3.1, 0.18, 0.7]} />
        <meshStandardMaterial color="#E3C89E" roughness={0.95} />
      </mesh>
      {/* rooftop flag */}
      <mesh position={[-1.75, 3.15, 0]}>
        <cylinderGeometry args={[0.025, 0.035, 1.2, 6]} />
        <meshStandardMaterial color="#6E5B46" />
      </mesh>
      <mesh position={[-1.62, 3.55, 0]}>
        <planeGeometry args={[0.44, 0.28]} />
        <meshStandardMaterial color="#F4C95D" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Library({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 1.2, 0]}>
        <boxGeometry args={[3.7, 2.0, 2.75]} />
        <meshStandardMaterial color="#F1E4C7" roughness={0.9} flatShading />
      </mesh>
      <mesh castShadow position={[0, 2.31, 0]}>
        <boxGeometry args={[3.95, 0.22, 3.0]} />
        <meshStandardMaterial color="#6F9A7D" roughness={0.9} flatShading />
      </mesh>
      {/* glass front */}
      <mesh position={[0, 1.35, 1.41]}>
        <boxGeometry args={[2.65, 1.24, 0.06]} />
        <meshStandardMaterial color="#7CB4AB" roughness={0.25} metalness={0.15} transparent opacity={0.85} />
      </mesh>
      {[-0.9, 0, 0.9].map((x) => (
        <mesh key={x} position={[x, 1.35, 1.45]}>
          <boxGeometry args={[0.05, 1.25, 0.03]} />
          <meshStandardMaterial color="#FFF4D9" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, 0.42, 1.58]}>
        <boxGeometry args={[1.4, 0.83, 0.06]} />
        <meshStandardMaterial color="#6C5741" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.42, 1.62]}>
        <boxGeometry args={[1.15, 0.6, 0.02]} />
        <meshStandardMaterial color="#A9D7CA" roughness={0.3} />
      </mesh>
      <mesh receiveShadow position={[0, 0.2, 1.75]}>
        <boxGeometry args={[2.0, 0.3, 0.5]} />
        <meshStandardMaterial color="#E7D0A5" roughness={1} />
      </mesh>
      {/* book stack sculpture */}
      <group position={[1.95, 0.33, 1.6]}>
        {[0, 1, 2].map((index) => (
          <mesh key={index} position={[index * 0.04, index * 0.12, 0]} rotation={[0, index * 0.3, 0]}>
            <boxGeometry args={[0.4, 0.1, 0.28]} />
            <meshStandardMaterial color={["#F2785C", "#4F8DDF", "#F4C95D"][index]} roughness={0.8} />
          </mesh>
        ))}
      </group>
      {/* rooftop garden */}
      {[-1.2, -0.4, 0.4, 1.2].map((x) => (
        <mesh key={x} position={[x, 2.55, 0.6]}>
          <sphereGeometry args={[0.22, 8, 6]} />
          <meshStandardMaterial color="#6BAE6A" roughness={0.9} flatShading />
        </mesh>
      ))}
    </group>
  );
}

function TownBuilding({
  position,
  color,
  roof,
  awning,
  variant,
}: {
  position: [number, number, number];
  color: string;
  roof: string;
  awning: string;
  variant: number;
}) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 1.0, 0]}>
        <boxGeometry args={[3.2, 1.65, 2.5]} />
        <meshStandardMaterial color={color} roughness={0.94} flatShading />
      </mesh>
      <mesh castShadow position={[0, 2.05, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[2.4, 1.2, 4]} />
        <meshStandardMaterial color={roof} roughness={0.93} flatShading />
      </mesh>
      {[-0.85, 0, 0.85].map((x) => (
        <group key={x} position={[x, 1.15, 1.27]}>
          <mesh>
            <boxGeometry args={[0.42, 0.55, 0.05]} />
            <meshStandardMaterial color="#FFF0D2" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.01, 0.03]}>
            <boxGeometry args={[0.3, 0.4, 0.02]} />
            <meshStandardMaterial color="#7B9E95" roughness={0.35} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.78, 1.5]} rotation={[0.1, 0, 0]}>
        <boxGeometry args={[1.35, 0.1, 0.7]} />
        <meshStandardMaterial color={awning} roughness={0.9} />
      </mesh>
      <mesh receiveShadow position={[0, 0.24, 1.52]}>
        <boxGeometry args={[1.4, 0.25, 0.48]} />
        <meshStandardMaterial color="#E8D3AA" roughness={1} />
      </mesh>
      <mesh castShadow position={[0, 0.18, 0.05]}>
        <boxGeometry args={[0.9, 0.12, 2.8]} />
        <meshStandardMaterial color="#DCD0AD" roughness={1} />
      </mesh>
      {variant === 0 ? (
        <group position={[1.85, 1.19, 0.2]}>
          <mesh castShadow>
            <boxGeometry args={[0.4, 0.9, 0.26]} />
            <meshStandardMaterial color="#8D6A4A" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <boxGeometry args={[0.48, 0.08, 0.34]} />
            <meshStandardMaterial color="#6E523B" roughness={0.9} />
          </mesh>
        </group>
      ) : (
        <mesh position={[-1.25, 1.6, 1.31]}>
          <planeGeometry args={[0.45, 0.6]} />
          <meshStandardMaterial color="#F4C95D" side={THREE.DoubleSide} />
        </mesh>
      )}
      <mesh position={[0, 2.75, 0]}>
        <cylinderGeometry args={[0.035, 0.04, 0.65, 6]} />
        <meshStandardMaterial color="#6E5B46" />
      </mesh>
      <mesh position={[0.17, 2.96, 0]}>
        <planeGeometry args={[0.31, 0.2]} />
        <meshStandardMaterial color={awning} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Cafe({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.95, 1.0, 0.12, 16]} />
        <meshStandardMaterial color="#9B815E" roughness={1} />
      </mesh>
      <mesh castShadow position={[0, 0.86, 0]}>
        <cylinderGeometry args={[0.08, 0.09, 1.05, 8]} />
        <meshStandardMaterial color="#6E5B46" roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0, 1.7, 0]} rotation={[0, 0.3, 0]}>
        <coneGeometry args={[1.35, 0.52, 8]} />
        <meshStandardMaterial color="#D5A23C" roughness={0.9} flatShading />
      </mesh>
      {[-0.75, 0.75].map((x, index) => (
        <group key={x} position={[x, 0.45, index === 0 ? 0.65 : -0.65]}>
          <mesh castShadow position={[0, 0.23, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.07, 12]} />
            <meshStandardMaterial color="#F1D9AE" roughness={0.9} />
          </mesh>
          <mesh castShadow position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.045, 0.06, 0.38, 6]} />
            <meshStandardMaterial color="#6E5B46" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.33, 0]}>
            <cylinderGeometry args={[0.07, 0.06, 0.16, 8]} />
            <meshStandardMaterial color="#FFF7E7" roughness={0.7} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.7, 1.2]}>
        <boxGeometry args={[1.35, 0.5, 0.08]} />
        <meshStandardMaterial color="#6B4F36" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.7, 1.25]}>
        <planeGeometry args={[1.12, 0.31]} />
        <meshStandardMaterial color="#FFF3D2" roughness={0.9} />
      </mesh>
    </group>
  );
}

function TechTower({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 1.65, 0]}>
        <boxGeometry args={[3.25, 2.7, 2.45]} />
        <meshStandardMaterial color="#DDE9F7" roughness={0.7} flatShading />
      </mesh>
      <mesh castShadow position={[1.3, 2.2, -0.55]}>
        <boxGeometry args={[2.0, 3.8, 2.15]} />
        <meshStandardMaterial color="#AFC9EA" roughness={0.65} flatShading />
      </mesh>
      {[-1.05, 0, 1.05].map((x) => (
        <mesh key={x} position={[x, 1.65, 1.24]}>
          <boxGeometry args={[0.72, 1.55, 0.04]} />
          <meshStandardMaterial color="#4F7FAE" roughness={0.24} metalness={0.2} transparent opacity={0.85} />
        </mesh>
      ))}
      {[0.96, 1.78, 2.6].map((y) => (
        <mesh key={y} position={[0, y, 1.27]}>
          <boxGeometry args={[2.9, 0.06, 0.03]} />
          <meshStandardMaterial color="#F7FBFF" roughness={0.5} />
        </mesh>
      ))}
      <mesh castShadow position={[1.3, 4.0, -0.55]}>
        <boxGeometry args={[2.15, 0.16, 2.3]} />
        <meshStandardMaterial color="#E9F0FA" roughness={0.6} />
      </mesh>
      {/* tilted solar panels */}
      {[-0.55, 0.2, 0.95].map((x) => (
        <mesh
          key={x}
          position={[1.3 + x * 0.55, 4.35, -0.55 + x * 0.4]}
          rotation={[-0.45, 0, 0]}
        >
          <boxGeometry args={[0.68, 0.05, 1.2]} />
          <meshStandardMaterial color="#315A87" metalness={0.4} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[1.3, 4.9, -0.55]}>
        <cylinderGeometry args={[0.025, 0.035, 1.4, 6]} />
        <meshStandardMaterial color="#E8F1FA" />
      </mesh>
      <mesh position={[1.3, 5.62, -0.55]}>
        <sphereGeometry args={[0.07, 8, 6]} />
        <meshStandardMaterial color="#F2785C" emissive="#F2785C" emissiveIntensity={0.7} />
      </mesh>
      {/* entry */}
      <mesh position={[0, 0.72, 1.63]}>
        <boxGeometry args={[1.45, 1.1, 0.05]} />
        <meshStandardMaterial color="#F2FAFF" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.72, 1.67]}>
        <boxGeometry args={[1.1, 0.82, 0.02]} />
        <meshStandardMaterial color="#77B3C9" roughness={0.25} />
      </mesh>
    </group>
  );
}

function Greenhouse({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow position={[0, 0.33, 0]}>
        <cylinderGeometry args={[2.45, 2.55, 0.28, 8]} />
        <meshStandardMaterial color="#D9E5CF" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <sphereGeometry args={[2.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color="#BEE9DF"
          roughness={0.15}
          metalness={0.05}
          transparent
          opacity={0.56}
          side={THREE.DoubleSide}
        />
      </mesh>
      {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((angle) => (
        <mesh
          key={angle}
          position={[Math.cos(angle) * 1.1, 1.15, Math.sin(angle) * 1.1]}
          rotation={[0, -angle, 0.2]}
        >
          <torusGeometry args={[1.08, 0.028, 4, 16, Math.PI]} />
          <meshStandardMaterial color="#F5FFF9" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 1.35, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 2.1, 6]} />
        <meshStandardMaterial color="#F5FFF9" roughness={0.5} />
      </mesh>
      {/* planting beds */}
      {[-1.1, 0, 1.1].map((x, index) => (
        <group key={x} position={[x, 0.5, index === 1 ? 0.5 : -0.45]}>
          <mesh castShadow>
            <boxGeometry args={[0.72, 0.18, 0.5]} />
            <meshStandardMaterial color="#7B5B3E" roughness={1} />
          </mesh>
          {[-0.18, 0.18].map((offset) => (
            <mesh key={offset} position={[offset, 0.18, 0]}>
              <icosahedronGeometry args={[0.16, 0]} />
              <meshStandardMaterial color={index === 1 ? "#9F72D5" : "#4F9A63"} roughness={0.9} flatShading />
            </mesh>
          ))}
        </group>
      ))}
      {/* solar roof panel */}
      <mesh position={[1.85, 0.55, 0.1]} rotation={[-0.3, 0.4, 0]}>
        <boxGeometry args={[1.05, 0.06, 0.7]} />
        <meshStandardMaterial color="#315A87" roughness={0.3} metalness={0.35} />
      </mesh>
      {/* sign */}
      <mesh position={[-2.1, 0.8, 0.9]}>
        <boxGeometry args={[0.8, 0.46, 0.08]} />
        <meshStandardMaterial color="#2F7D5C" roughness={0.8} />
      </mesh>
    </group>
  );
}

function WindTurbine({ position }: { position: [number, number, number] }) {
  const rotorRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (rotorRef.current) {
      rotorRef.current.rotation.z = clock.elapsedTime * 0.9;
    }
  });

  return (
    <group position={position}>
      <mesh castShadow position={[0, 1.6, 0]}>
        <cylinderGeometry args={[0.06, 0.11, 3.1, 7]} />
        <meshStandardMaterial color="#F4F1E6" roughness={0.6} metalness={0.1} />
      </mesh>
      <mesh castShadow position={[0, 3.18, 0]}>
        <boxGeometry args={[0.26, 0.2, 0.4]} />
        <meshStandardMaterial color="#3F7D66" roughness={0.7} />
      </mesh>
      <group ref={rotorRef} position={[0, 3.18, 0.23]}>
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, index) => (
          <mesh
            key={index}
            position={[Math.sin(angle) * 0.65, Math.cos(angle) * 0.65, 0]}
            rotation={[0, 0, -angle]}
            castShadow
          >
            <boxGeometry args={[0.07, 1.3, 0.035]} />
            <meshStandardMaterial color="#EAF7EF" roughness={0.5} />
          </mesh>
        ))}
        <mesh>
          <sphereGeometry args={[0.12, 8, 6]} />
          <meshStandardMaterial color="#F4C95D" roughness={0.6} />
        </mesh>
      </group>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.5, 0.6, 0.18, 8]} />
        <meshStandardMaterial color="#CBBF98" roughness={1} />
      </mesh>
    </group>
  );
}

function Pond({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.34, 0]}>
        <circleGeometry args={[1.55, 20]} />
        <meshStandardMaterial color="#6CC7C1" roughness={0.25} metalness={0.05} transparent opacity={0.88} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.345, 0]}>
        <ringGeometry args={[1.55, 1.75, 20]} />
        <meshStandardMaterial color="#89B880" roughness={0.9} />
      </mesh>
      {[
        [-0.6, 0.3],
        [0.5, -0.3],
        [-0.15, -0.8],
      ].map(([x, z], index) => (
        <group key={index} position={[x, 0.36, z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.24, 10]} />
            <meshStandardMaterial color="#4B9B65" roughness={0.9} />
          </mesh>
          <mesh position={[0.08, 0.03, 0.03]}>
            <sphereGeometry args={[0.08, 6, 5]} />
            <meshStandardMaterial color="#F7B8C0" roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* reeds */}
      {[-1.2, -0.9, 1.1].map((x, index) => (
        <group key={x} position={[x, 0.4, index % 2 ? 0.9 : -0.75]}>
          {[0, 0.1, -0.08].map((offset, reedIndex) => (
            <mesh key={reedIndex} position={[offset, 0.3, reedIndex * 0.04]} rotation={[0, 0, offset * 2]}>
              <cylinderGeometry args={[0.018, 0.025, 0.65, 4]} />
              <meshStandardMaterial color="#5E8C5C" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
      {/* bird */}
      <group position={[0.4, 0.52, 0.7]}>
        <mesh>
          <sphereGeometry args={[0.1, 8, 6]} />
          <meshStandardMaterial color="#F5F1E8" roughness={0.7} />
        </mesh>
        <mesh position={[0.06, 0.08, 0]}>
          <sphereGeometry args={[0.06, 6, 5]} />
          <meshStandardMaterial color="#F5F1E8" roughness={0.7} />
        </mesh>
        <mesh position={[0.17, 0.07, 0]} rotation={[0, 0, -0.3]}>
          <coneGeometry args={[0.02, 0.11, 4]} />
          <meshStandardMaterial color="#E8A45A" />
        </mesh>
      </group>
    </group>
  );
}

function ArtMuseum({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 1.36, 0]}>
        <boxGeometry args={[3.9, 2.35, 2.55]} />
        <meshStandardMaterial color="#F4ECDD" roughness={0.9} flatShading />
      </mesh>
      <mesh castShadow position={[0, 2.65, 0]}>
        <boxGeometry args={[4.2, 0.22, 2.85]} />
        <meshStandardMaterial color="#715992" roughness={0.85} flatShading />
      </mesh>
      {[0, 1, 2, 3].map((index) => (
        <mesh key={index} position={[-1.5 + index * 0.75, 1.44, 1.29]}>
          <boxGeometry args={[0.48, 1.85, 0.05]} />
          <meshStandardMaterial color={["#F2785C", "#F4C95D", "#9B72DE", "#4F8DDF"][index]} roughness={0.75} />
        </mesh>
      ))}
      <mesh position={[1.35, 1.44, 1.34]}>
        <boxGeometry args={[0.62, 1.2, 0.03]} />
        <meshStandardMaterial color="#F8F4E8" roughness={0.75} />
      </mesh>
      <mesh position={[1.35, 1.44, 1.36]}>
        <torusGeometry args={[0.22, 0.035, 6, 16]} />
        <meshStandardMaterial color="#9B72DE" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.56, 1.45]}>
        <boxGeometry args={[1.1, 1.0, 0.1]} />
        <meshStandardMaterial color="#55436E" roughness={0.8} />
      </mesh>
      <mesh receiveShadow position={[0, 0.2, 1.75]}>
        <boxGeometry args={[1.9, 0.26, 0.6]} />
        <meshStandardMaterial color="#DCCBB5" roughness={1} />
      </mesh>
      {/* abstract sculpture */}
      <group position={[-2.1, 0.7, 1.3]}>
        <mesh castShadow rotation={[0.3, 0.2, 0]}>
          <torusKnotGeometry args={[0.28, 0.075, 40, 6]} />
          <meshStandardMaterial color="#F4C95D" roughness={0.5} metalness={0.15} />
        </mesh>
      </group>
    </group>
  );
}

function OpenStage({ position }: { position: [number, number, number] }) {
  const lightRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (lightRef.current) {
      lightRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.5) * 0.2;
    }
  });

  return (
    <group position={position}>
      <mesh receiveShadow position={[0, 0.42, 0]}>
        <cylinderGeometry args={[1.55, 1.7, 0.2, 8]} />
        <meshStandardMaterial color="#55466C" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.56, -0.95]}>
        <boxGeometry args={[3.2, 2.0, 0.2]} />
        <meshStandardMaterial color="#7C61A7" roughness={0.8} />
      </mesh>
      {[-1.2, 1.2].map((x) => (
        <mesh key={x} castShadow position={[x, 1.18, -0.8]}>
          <cylinderGeometry args={[0.08, 0.1, 2.0, 7]} />
          <meshStandardMaterial color="#F2E7CF" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, 2.18, -0.8]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.07, 2.55, 7]} />
        <meshStandardMaterial color="#F2E7CF" roughness={0.8} />
      </mesh>
      <group ref={lightRef} position={[0, 2.15, 0.2]}>
        {[-0.7, 0, 0.7].map((x, index) => (
          <mesh key={x} position={[x, 0, 0]}>
            <sphereGeometry args={[0.09, 8, 6]} />
            <meshStandardMaterial
              color={["#F4C95D", "#F2785C", "#9B72DE"][index]}
              emissive={["#F4C95D", "#F2785C", "#9B72DE"][index]}
              emissiveIntensity={0.8}
            />
          </mesh>
        ))}
      </group>
      {[-1.4, 1.4].map((x) => (
        <mesh key={x} position={[x, 0.53, 0.65]}>
          <sphereGeometry args={[0.08, 8, 6]} />
          <meshStandardMaterial color="#F4C95D" emissive="#F4C95D" emissiveIntensity={0.6} />
        </mesh>
      ))}
      {/* art easel */}
      <group position={[-2.25, 0.55, 0.4]} rotation={[0, 0.25, 0]}>
        <mesh castShadow rotation={[0.1, 0, 0]}>
          <boxGeometry args={[0.6, 0.8, 0.05]} />
          <meshStandardMaterial color="#FFF6E2" roughness={0.9} />
        </mesh>
        <mesh position={[-0.32, -0.25, 0]} rotation={[0, 0, 0.22]}>
          <boxGeometry args={[0.04, 0.7, 0.04]} />
          <meshStandardMaterial color="#7D6248" />
        </mesh>
        <mesh position={[0.32, -0.25, 0]} rotation={[0, 0, -0.22]}>
          <boxGeometry args={[0.04, 0.7, 0.04]} />
          <meshStandardMaterial color="#7D6248" />
        </mesh>
      </group>
    </group>
  );
}

function SportsField({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <group scale={[1.45, 1, 1]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.35, 0]} receiveShadow>
          <ringGeometry args={[2.6, 4.2, 40]} />
          <meshStandardMaterial color="#D97A52" roughness={0.95} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.355, 0]}>
          <ringGeometry args={[2.95, 3.04, 40]} />
          <meshBasicMaterial color="#FFF0D3" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.355, 0]}>
          <ringGeometry args={[3.52, 3.61, 40]} />
          <meshBasicMaterial color="#FFF0D3" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.35, 0]} receiveShadow>
          <circleGeometry args={[2.55, 32]} />
          <meshStandardMaterial color="#67A95F" roughness={1} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.36, 0]}>
          <ringGeometry args={[0.62, 0.7, 24]} />
          <meshBasicMaterial color="#EFF8DE" transparent opacity={0.8} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.36, 0]}>
          <planeGeometry args={[0.06, 3.8]} />
          <meshBasicMaterial color="#EFF8DE" transparent opacity={0.8} />
        </mesh>
      </group>
      {/* goals */}
      <group position={[-4.8, 0.43, 0]}>
        <mesh position={[0, 0.6, -0.7]} castShadow>
          <boxGeometry args={[0.05, 1.2, 0.05]} />
          <meshStandardMaterial color="#FFF8E8" />
        </mesh>
        <mesh position={[0, 0.6, 0.7]} castShadow>
          <boxGeometry args={[0.05, 1.2, 0.05]} />
          <meshStandardMaterial color="#FFF8E8" />
        </mesh>
        <mesh position={[0, 1.18, 0]}>
          <boxGeometry args={[0.05, 0.05, 1.45]} />
          <meshStandardMaterial color="#FFF8E8" />
        </mesh>
      </group>
      <group position={[4.8, 0.43, 0]}>
        <mesh position={[0, 0.6, -0.7]} castShadow>
          <boxGeometry args={[0.05, 1.2, 0.05]} />
          <meshStandardMaterial color="#FFF8E8" />
        </mesh>
        <mesh position={[0, 0.6, 0.7]} castShadow>
          <boxGeometry args={[0.05, 1.2, 0.05]} />
          <meshStandardMaterial color="#FFF8E8" />
        </mesh>
        <mesh position={[0, 1.18, 0]}>
          <boxGeometry args={[0.05, 0.05, 1.45]} />
          <meshStandardMaterial color="#FFF8E8" />
        </mesh>
      </group>
      {/* ball */}
      <mesh position={[0.2, 0.57, 0.2]}>
        <sphereGeometry args={[0.18, 10, 8]} />
        <meshStandardMaterial color="#F4C95D" roughness={0.8} />
      </mesh>
    </group>
  );
}

function Dorm({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 1.37, 0]}>
        <boxGeometry args={[3.25, 2.6, 2.3]} />
        <meshStandardMaterial color="#F2DDC1" roughness={0.94} flatShading />
      </mesh>
      <mesh castShadow position={[0, 2.8, 0]}>
        <boxGeometry args={[3.55, 0.22, 2.6]} />
        <meshStandardMaterial color="#A9684B" roughness={0.9} flatShading />
      </mesh>
      {[0, 1, 2].map((row) =>
        [0, 1, 2].map((col) => (
          <mesh key={`${row}-${col}`} position={[-1.05 + col * 1.05, 0.9 + row * 0.72, 1.17]}>
            <boxGeometry args={[0.48, 0.42, 0.05]} />
            <meshStandardMaterial color={row === 1 && col === 1 ? "#F4C95D" : "#6F9E98"} roughness={0.4} />
          </mesh>
        )),
      )}
      <mesh position={[0, 0.5, 1.25]}>
        <boxGeometry args={[0.75, 0.9, 0.07]} />
        <meshStandardMaterial color="#775A43" roughness={0.8} />
      </mesh>
      {[-1.55, 1.55].map((x) => (
        <mesh key={x} position={[x, 0.52, 0.2]}>
          <boxGeometry args={[0.55, 0.18, 0.9]} />
          <meshStandardMaterial color="#8AB477" roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, 1.85, 1.2]}>
        <planeGeometry args={[1.3, 0.3]} />
        <meshStandardMaterial color="#FFF4D6" roughness={0.9} />
      </mesh>
    </group>
  );
}

function StudentCenter({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 1.2, 0]}>
        <boxGeometry args={[3.5, 2.25, 2.45]} />
        <meshStandardMaterial color="#F6E5CF" roughness={0.92} flatShading />
      </mesh>
      <mesh castShadow position={[0, 2.48, 0]} rotation={[0, 0, 0]}>
        <boxGeometry args={[3.8, 0.3, 2.75]} />
        <meshStandardMaterial color="#5E8C7B" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.94, 1.24]}>
        <boxGeometry args={[2.3, 1.1, 0.05]} />
        <meshStandardMaterial color="#82B7AD" roughness={0.3} transparent opacity={0.9} />
      </mesh>
      {[-0.8, 0, 0.8].map((x) => (
        <mesh key={x} position={[x, 0.94, 1.27]}>
          <boxGeometry args={[0.06, 1.1, 0.03]} />
          <meshStandardMaterial color="#FFF4D6" roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 0.45, 1.35]}>
        <boxGeometry args={[1.0, 0.72, 0.08]} />
        <meshStandardMaterial color="#6F5843" roughness={0.8} />
      </mesh>
      {/* colorful bunting */}
      {[-1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5].map((x, index) => (
        <mesh key={x} position={[x, 2.4, 1.42]} rotation={[0, 0, Math.PI / 4]}>
          <planeGeometry args={[0.26, 0.26]} />
          <meshStandardMaterial
            color={["#F2785C", "#F4C95D", "#4FA477", "#4F8DDF"][index % 4]}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
      <mesh position={[1.2, 2.9, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 1.0, 6]} />
        <meshStandardMaterial color="#6E5B46" />
      </mesh>
      <mesh position={[0.95, 3.22, 0]}>
        <planeGeometry args={[0.5, 0.32]} />
        <meshStandardMaterial color="#F2785C" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function MainGate({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {[-1.55, 1.55].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh castShadow position={[0, 0.85, 0]}>
            <boxGeometry args={[0.4, 1.7, 0.4]} />
            <meshStandardMaterial color="#F3E3BE" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.18, 0]}>
            <boxGeometry args={[0.55, 0.36, 0.55]} />
            <meshStandardMaterial color="#DCC796" roughness={0.95} />
          </mesh>
        </group>
      ))}
      <mesh castShadow position={[0, 2.0, 0]}>
        <boxGeometry args={[3.6, 0.34, 0.45]} />
        <meshStandardMaterial color="#173B34" roughness={0.7} />
      </mesh>
      <mesh position={[0, 2.0, 0.24]}>
        <boxGeometry args={[1.8, 0.2, 0.03]} />
        <meshStandardMaterial color="#F4C95D" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.55, 0.23]}>
        <planeGeometry args={[2.6, 0.22]} />
        <meshStandardMaterial color="#FFF8E8" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function Vegetation() {
  return (
    <group>
      {TREE_SPOTS.map(([x, z, scale, foliage], index) => (
        <Tree key={`tree-${index}`} position={[x, 0, z]} scale={scale} foliage={foliage} />
      ))}
      {FLOWER_SPOTS.map(([x, z, color], index) => (
        <FlowerPatch key={`flower-${index}`} position={[x, 0, z]} color={color} index={index} />
      ))}
      {/* subtle meadow tufts */}
      {Array.from({ length: 36 }).map((_, index) => {
        const angle = (index / 36) * Math.PI * 2;
        const radius = 8 + ((index * 7.3) % 13);
        return (
          <mesh
            key={`tuft-${index}`}
            position={[Math.cos(angle) * radius, 0.37, Math.sin(angle) * radius]}
            rotation={[0, angle, 0]}
          >
            <coneGeometry args={[0.05, 0.22, 3]} />
            <meshStandardMaterial color={index % 3 === 0 ? "#6AAE6A" : "#8AC579"} roughness={1} flatShading />
          </mesh>
        );
      })}
    </group>
  );
}

function Tree({
  position,
  scale,
  foliage,
}: {
  position: [number, number, number];
  scale: number;
  foliage: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.12, 0.2, 1.4, 6]} />
        <meshStandardMaterial color="#8A6241" roughness={0.95} flatShading />
      </mesh>
      <mesh castShadow position={[0, 1.55, 0]}>
        <icosahedronGeometry args={[0.86, 0]} />
        <meshStandardMaterial color={foliage} roughness={0.92} flatShading />
      </mesh>
      <mesh castShadow position={[-0.4, 2.1, 0.12]}>
        <icosahedronGeometry args={[0.56, 0]} />
        <meshStandardMaterial color={foliage} roughness={0.92} flatShading />
      </mesh>
      <mesh castShadow position={[0.45, 2.05, -0.1]}>
        <icosahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial color={foliage} roughness={0.92} flatShading />
      </mesh>
    </group>
  );
}

function FlowerPatch({
  position,
  color,
  index,
}: {
  position: [number, number, number];
  color: string;
  index: number;
}) {
  return (
    <group position={position}>
      {Array.from({ length: 4 }).map((_, flowerIndex) => {
        const angle = (flowerIndex / 4) * Math.PI * 2 + index;
        return (
          <group
            key={flowerIndex}
            position={[Math.cos(angle) * 0.25, 0.42, Math.sin(angle) * 0.25]}
          >
            <mesh position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.012, 0.018, 0.22, 4]} />
              <meshStandardMaterial color="#5E9C5E" />
            </mesh>
            <mesh position={[0, 0.22, 0]}>
              <dodecahedronGeometry args={[0.085, 0]} />
              <meshStandardMaterial color={color} roughness={0.85} flatShading />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export function Props() {
  return (
    <group>
      {/* lamp posts */}
      {[
        [-6.2, 5.5],
        [6.0, 5.6],
        [-9.5, 2.7],
        [9.4, 2.8],
        [-5.2, -8.7],
        [5.1, -8.7],
        [-1.1, 11.4],
        [2.2, 11.7],
      ].map(([x, z], index) => (
        <group key={index} position={[x, 0, z]}>
          <mesh castShadow position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.045, 0.065, 2.1, 6]} />
            <meshStandardMaterial color="#5C625D" roughness={0.7} metalness={0.2} />
          </mesh>
          <mesh position={[0, 2.13, 0]}>
            <sphereGeometry args={[0.13, 10, 8]} />
            <meshStandardMaterial color="#FFF2B8" emissive="#F4C95D" emissiveIntensity={0.7} />
          </mesh>
          <mesh castShadow position={[0, 2.3, 0]}>
            <coneGeometry args={[0.22, 0.16, 6]} />
            <meshStandardMaterial color="#4D5B57" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* benches */}
      {[
        [-1.5, 6.0, 0],
        [2.2, 2.8, Math.PI],
        [-10.0, 4.0, Math.PI / 2],
        [10.1, 4.0, -Math.PI / 2],
      ].map(([x, z, rotation], index) => (
        <group key={index} position={[x, 0, z]} rotation={[0, rotation, 0]}>
          <mesh castShadow position={[0, 0.5, 0]}>
            <boxGeometry args={[1.0, 0.12, 0.34]} />
            <meshStandardMaterial color="#A9774E" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.76, -0.15]}>
            <boxGeometry args={[1.0, 0.33, 0.08]} />
            <meshStandardMaterial color="#A9774E" roughness={0.9} />
          </mesh>
          {[-0.38, 0.38].map((leg) => (
            <mesh key={leg} position={[leg, 0.28, 0]}>
              <boxGeometry args={[0.08, 0.44, 0.26]} />
              <meshStandardMaterial color="#6D513C" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}

      {/* directional sign at crossing */}
      <group position={[0.2, 0, 6.15]}>
        <mesh castShadow position={[0, 1.0, 0]}>
          <cylinderGeometry args={[0.06, 0.08, 2.0, 6]} />
          <meshStandardMaterial color="#6D5440" roughness={0.9} />
        </mesh>
        {[
          { y: 1.7, rotation: 0.35, color: "#F2785C" },
          { y: 1.33, rotation: -0.7, color: "#4F8DDF" },
          { y: 0.97, rotation: 1.0, color: "#4FA477" },
        ].map((sign, index) => (
          <mesh
            key={index}
            castShadow
            position={[Math.sin(sign.rotation) * 0.34, sign.y, Math.cos(sign.rotation) * 0.34]}
            rotation={[0, sign.rotation, 0]}
          >
            <boxGeometry args={[0.62, 0.22, 0.06]} />
            <meshStandardMaterial color={sign.color} roughness={0.8} />
          </mesh>
        ))}
      </group>

      <Clouds />
      <Sailboat position={[-29, -1.0, 9]} />
      <Sailboat position={[27, -1.0, -13]} scale={0.8} />
    </group>
  );
}

function Clouds() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.x = Math.sin(clock.elapsedTime * 0.025) * 2;
    }
  });

  return (
    <group ref={groupRef}>
      {[
        [-17, 10.8, -18, 1.6],
        [15, 12.5, -20, 2.0],
        [21, 11.2, 8, 1.3],
        [-24, 13.0, 2, 1.7],
      ].map(([x, y, z, scale], index) => (
        <group key={index} position={[x, y, z]} scale={scale}>
          <mesh>
            <sphereGeometry args={[0.8, 8, 6]} />
            <meshStandardMaterial color="#FFFDF4" transparent opacity={0.78} flatShading depthWrite={false} />
          </mesh>
          <mesh position={[0.9, 0.1, 0]}>
            <sphereGeometry args={[0.58, 8, 6]} />
            <meshStandardMaterial color="#FFFDF4" transparent opacity={0.72} flatShading depthWrite={false} />
          </mesh>
          <mesh position={[-0.75, -0.1, 0]}>
            <sphereGeometry args={[0.5, 8, 6]} />
            <meshStandardMaterial color="#FFFDF4" transparent opacity={0.68} flatShading depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Sailboat({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow position={[0, 0.12, 0]}>
        <boxGeometry args={[1.2, 0.18, 0.5]} />
        <meshStandardMaterial color="#F5E8CE" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.035, 0.045, 0.7, 6]} />
        <meshStandardMaterial color="#725C45" />
      </mesh>
      <mesh position={[0.22, 0.62, 0]} rotation={[0, 0, -0.08]}>
        <planeGeometry args={[0.58, 0.72]} />
        <meshStandardMaterial color="#FFF8E8" side={THREE.DoubleSide} roughness={0.85} />
      </mesh>
    </group>
  );
}

export function ZoneDecorations() {
  return (
    <group>
      {/* floating labels could be DOM; small colored pinwheels here */}
      {COLLEGES.map((college) => {
        const zone = ZONES.find((item) => item.id === college.zone);
        if (!zone) return null;
        return (
          <group
            key={college.id}
            position={[zone.position[0], 0.45, zone.position[1] + 5.4]}
          >
            <mesh castShadow position={[0, 0.7, 0]}>
              <cylinderGeometry args={[0.035, 0.05, 1.4, 6]} />
              <meshStandardMaterial color="#7E654B" />
            </mesh>
            <mesh position={[0, 1.45, 0]} rotation={[0, 0, Math.PI / 4]}>
              <octahedronGeometry args={[0.2, 0]} />
              <meshStandardMaterial color={college.color} roughness={0.7} flatShading />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
