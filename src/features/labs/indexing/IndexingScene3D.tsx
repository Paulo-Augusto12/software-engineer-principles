"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Label3D } from "@/components/Label3D";

interface IndexingScene3DProps {
  activeMode: "idle" | "seq" | "index";
  scanTick: number;
}

const TREE_NODES: { pos: [number, number, number]; activePath: boolean; level: number }[] = [
  { pos: [0, 2.3, 0], activePath: true, level: 0 },
  { pos: [-2.1, 1.0, 0], activePath: false, level: 1 },
  { pos: [0, 1.0, 0], activePath: true, level: 1 },
  { pos: [2.1, 1.0, 0], activePath: false, level: 1 },
  { pos: [-3.0, -0.35, 0], activePath: false, level: 2 },
  { pos: [-1.5, -0.35, 0], activePath: false, level: 2 },
  { pos: [0, -0.35, 0], activePath: true, level: 2 },
  { pos: [1.5, -0.35, 0], activePath: false, level: 2 },
  { pos: [3.0, -0.35, 0], activePath: false, level: 2 },
];

const TREE_EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 4],
  [1, 5],
  [2, 6],
  [3, 7],
  [3, 8],
];

function SeqScanGrid({ active }: { active: boolean }) {
  const beamRef = useRef<THREE.Mesh>(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    elapsedRef.current += delta;
    if (!beamRef.current) return;
    beamRef.current.position.x = active
      ? ((elapsedRef.current * 4.5) % 7) - 3.5
      : -3.5;
  });

  const blocks: [number, number, number][] = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 8; col++) {
      blocks.push([(col - 3.5) * 0.9, -1.5, (row - 1.5) * 0.9]);
    }
  }

  return (
    <group>
      {blocks.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <boxGeometry args={[0.68, 0.25, 0.68]} />
          <meshStandardMaterial
            color={active ? (idx === 27 ? "#10b981" : "#f59e0b") : "#272727"}
            emissive={active ? (idx === 27 ? "#10b981" : "#d97706") : "#181818"}
            emissiveIntensity={active ? 0.55 : 0.15}
          />
        </mesh>
      ))}

      {active && (
        <mesh ref={beamRef} position={[0, -1.15, 0]}>
          <boxGeometry args={[0.14, 0.9, 3.8]} />
          <meshStandardMaterial
            color="#f43f5e"
            emissive="#f43f5e"
            emissiveIntensity={1.6}
            transparent
            opacity={0.75}
          />
        </mesh>
      )}
    </group>
  );
}

function BTreeStructure({ active }: { active: boolean }) {
  const hopOrbRef = useRef<THREE.Mesh>(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    elapsedRef.current += delta;
    if (!hopOrbRef.current || !active) return;
    const phase = (elapsedRef.current * 1.4) % 3;
    const y =
      phase < 1
        ? 2.3 - phase * 1.3
        : phase < 2
          ? 1.0 - (phase - 1) * 1.35
          : -0.35;
    hopOrbRef.current.position.set(0, y, 0.35);
  });

  return (
    <group position={[0, 0.3, 0]}>
      {TREE_EDGES.map(([a, b], idx) => {
        const isPath = TREE_NODES[a].activePath && TREE_NODES[b].activePath;
        return (
          <Line
            key={idx}
            points={[TREE_NODES[a].pos, TREE_NODES[b].pos]}
            color={active && isPath ? "#10b981" : "#3f3f46"}
            lineWidth={active && isPath ? 3 : 1.2}
          />
        );
      })}

      {TREE_NODES.map((node, idx) => (
        <mesh key={idx} position={node.pos}>
          <boxGeometry args={[node.level === 0 ? 1.05 : 0.72, 0.38, 0.48]} />
          <meshStandardMaterial
            color={active && node.activePath ? "#10b981" : "#272727"}
            emissive={active && node.activePath ? "#10b981" : "#181818"}
            emissiveIntensity={active && node.activePath ? 0.85 : 0.2}
          />
        </mesh>
      ))}

      {active && (
        <mesh ref={hopOrbRef} position={[0, 2.3, 0.35]}>
          <sphereGeometry args={[0.18, 14, 14]} />
          <meshStandardMaterial color="#6ee7b7" emissive="#10b981" emissiveIntensity={1.8} />
        </mesh>
      )}

      <Label3D
        text={active ? "B Tree O(log N) · 3 Hops" : "B Tree Index"}
        position={[0, 3.05, 0]}
        tone={active ? "success" : "default"}
        fontSize={0.24}
      />
    </group>
  );
}

export function IndexingScene3D({ activeMode, scanTick }: IndexingScene3DProps) {
  return (
    <SceneCanvas cameraPosition={[0, 3.4, 9.2]} fov={45} className="h-[340px]">
      <BTreeStructure key={`tree-${scanTick}`} active={activeMode === "index"} />
      <SeqScanGrid key={`seq-${scanTick}`} active={activeMode === "seq"} />
      <OrbitControls enablePan={false} minDistance={6} maxDistance={14} />
    </SceneCanvas>
  );
}
