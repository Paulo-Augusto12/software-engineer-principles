"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Label3D } from "@/components/Label3D";

interface MemoizationScene3DProps {
  memoEnabled: boolean;
  cascadeTick: number;
  lastReRenderedSubtree: boolean;
}

const NODES = [
  { id: "App", pos: [0, 2.2, 0] as [number, number, number], leaf: false },
  { id: "Counter", pos: [-2.2, 0.7, 0] as [number, number, number], leaf: false },
  { id: "HeavyList", pos: [2.0, 0.7, 0] as [number, number, number], leaf: false },
  { id: "Row 1", pos: [0.2, -1.0, 0] as [number, number, number], leaf: true },
  { id: "Row 2", pos: [1.4, -1.0, 0] as [number, number, number], leaf: true },
  { id: "Row 3", pos: [2.6, -1.0, 0] as [number, number, number], leaf: true },
  { id: "Row 4", pos: [3.8, -1.0, 0] as [number, number, number], leaf: true },
];

const EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [2, 3],
  [2, 4],
  [2, 5],
  [2, 6],
];

function TreeNodeMesh({
  node,
  flashing,
  protectedCalm,
  cascadeTick,
}: {
  node: (typeof NODES)[number];
  flashing: boolean;
  protectedCalm: boolean;
  cascadeTick: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef(cascadeTick > 0 && flashing ? 1 : 0);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    pulseRef.current = Math.max(0, pulseRef.current - delta * 2.2);
    const scale = 1 + pulseRef.current * 0.25;
    meshRef.current.scale.setScalar(scale);
  });

  const color = flashing
    ? node.leaf || node.id === "HeavyList"
      ? "#f43f5e"
      : "#ffffff"
    : protectedCalm
      ? "#10b981"
      : "#3f3f46";

  return (
    <group position={node.pos}>
      <mesh ref={meshRef}>
        <boxGeometry args={[node.leaf ? 0.72 : 1.15, 0.45, 0.5]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={flashing ? 0.95 : protectedCalm ? 0.45 : 0.15}
        />
      </mesh>
      <Label3D text={node.id} position={[0, 0.58, 0]} fontSize={0.2} />
    </group>
  );
}

export function MemoizationScene3D({
  memoEnabled,
  cascadeTick,
  lastReRenderedSubtree,
}: MemoizationScene3DProps) {
  return (
    <SceneCanvas cameraPosition={[0.6, 2.2, 8.8]} fov={45} className="h-[340px]">
      {EDGES.map(([a, b], idx) => {
        const isHeavyBranch = b >= 2;
        const hot = isHeavyBranch && lastReRenderedSubtree && cascadeTick > 0;
        return (
          <Line
            key={idx}
            points={[NODES[a].pos, NODES[b].pos]}
            color={hot ? "#f43f5e" : memoEnabled && isHeavyBranch ? "#10b981" : "#71717a"}
            lineWidth={hot ? 2.6 : 1.5}
          />
        );
      })}

      {NODES.map((node) => {
        const isHeavy = node.id === "HeavyList" || node.leaf;
        const flashing = cascadeTick > 0 && (!isHeavy || lastReRenderedSubtree);
        const protectedCalm = memoEnabled && isHeavy && !lastReRenderedSubtree;
        return (
          <TreeNodeMesh
            key={`${node.id}-${cascadeTick}`}
            node={node}
            flashing={flashing}
            protectedCalm={protectedCalm}
            cascadeTick={cascadeTick}
          />
        );
      })}

      <OrbitControls enablePan={false} minDistance={6} maxDistance={14} />
    </SceneCanvas>
  );
}
