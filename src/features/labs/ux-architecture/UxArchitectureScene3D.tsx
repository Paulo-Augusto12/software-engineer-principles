"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Label3D } from "@/components/Label3D";

interface UxArchitectureScene3DProps {
  modernUx: boolean;
  streamStage: number;
}

function LayerPlate({
  y,
  visible,
  color,
  label,
  width = 3.2,
}: {
  y: number;
  visible: boolean;
  color: string;
  label: string;
  width?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    const targetScale = visible ? 1 : 0.05;
    ref.current.scale.lerp(new THREE.Vector3(targetScale, 1, targetScale), delta * 6);
  });

  return (
    <group position={[0, y, 0]}>
      <mesh ref={ref}>
        <boxGeometry args={[width, 0.2, 2.0]} />
        <meshStandardMaterial
          color={visible ? color : "#272727"}
          emissive={visible ? color : "#181818"}
          emissiveIntensity={visible ? 0.5 : 0.1}
          transparent
          opacity={visible ? 0.92 : 0.25}
        />
      </mesh>
      {visible && (
        <Label3D
          text={label}
          position={[0, 0.42, 0]}
          fontSize={0.22}
        />
      )}
    </group>
  );
}

export function UxArchitectureScene3D({
  modernUx,
  streamStage,
}: UxArchitectureScene3DProps) {
  return (
    <SceneCanvas cameraPosition={[4.2, 3.2, 7.6]} fov={45} className="h-[340px]">
      <LayerPlate
        y={-1.1}
        visible={modernUx ? streamStage >= 1 : streamStage >= 3}
        color="#a1a1aa"
        label={modernUx ? "0ms SSR Shell" : "Blocked Shell"}
        width={3.6}
      />
      <LayerPlate
        y={0.0}
        visible={modernUx ? streamStage >= 2 : streamStage >= 3}
        color="#e4e4e7"
        label={modernUx ? "Streamed Hero" : "Waterfall Hero"}
        width={3.1}
      />
      <LayerPlate
        y={1.1}
        visible={streamStage >= 3}
        color={modernUx ? "#10b981" : "#f59e0b"}
        label={modernUx ? "Optimistic UI" : "Hydrated + CLS"}
        width={2.6}
      />
      <OrbitControls enablePan={false} minDistance={6} maxDistance={13} />
    </SceneCanvas>
  );
}
