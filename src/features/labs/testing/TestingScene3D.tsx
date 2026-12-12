"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { TestLayer } from "@/core/engines/test-mutation-engine";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Label3D } from "@/components/Label3D";

interface TestingScene3DProps {
  enabledLayers: Record<TestLayer, boolean>;
  caughtByLayer: TestLayer | null;
  hasMutant: boolean;
}

function MutantOrb({
  caughtByLayer,
  hasMutant,
}: {
  caughtByLayer: TestLayer | null;
  hasMutant: boolean;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const elapsedRef = useRef(0);
  const stopY =
    caughtByLayer === "unit"
      ? -0.95
      : caughtByLayer === "integration"
        ? 0.25
        : caughtByLayer === "e2e"
          ? 1.45
          : 2.55;

  useFrame((_, delta) => {
    elapsedRef.current += delta;
    if (!ref.current) return;
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, stopY, 0.08);
    ref.current.position.x = Math.sin(elapsedRef.current * 2.5) * 0.35;
  });

  if (!hasMutant) return null;

  const escaped = caughtByLayer === null;
  return (
    <mesh ref={ref} position={[0, -2.0, 1.55]}>
      <dodecahedronGeometry args={[0.3, 0]} />
      <meshStandardMaterial
        color={escaped ? "#f43f5e" : "#f59e0b"}
        emissive={escaped ? "#e11d48" : "#d97706"}
        emissiveIntensity={1.4}
      />
    </mesh>
  );
}

export function TestingScene3D({
  enabledLayers,
  caughtByLayer,
  hasMutant,
}: TestingScene3DProps) {
  const layers: { id: TestLayer; y: number; width: number; label: string }[] = [
    { id: "unit", y: -0.95, width: 3.8, label: "Unit (~2ms)" },
    { id: "integration", y: 0.25, width: 2.6, label: "Integration (~40ms)" },
    { id: "e2e", y: 1.45, width: 1.5, label: "E2E (~420ms)" },
  ];

  return (
    <SceneCanvas cameraPosition={[0, 2.2, 8.6]} fov={45} className="h-[340px]">
      {layers.map((layer) => {
        const enabled = enabledLayers[layer.id];
        const caughtHere = caughtByLayer === layer.id;
        const color = !enabled
          ? "#272727"
          : caughtHere
            ? "#10b981"
            : "#a1a1aa";

        return (
          <group key={layer.id} position={[0, layer.y, 0]}>
            <mesh>
              <boxGeometry args={[layer.width, 0.75, layer.width * 0.65]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={caughtHere ? 0.9 : enabled ? 0.2 : 0.05}
                transparent
                opacity={enabled ? 0.92 : 0.3}
              />
            </mesh>
            <Label3D
              text={`${layer.label}${caughtHere ? " CAUGHT" : !enabled ? " OFF" : ""}`}
              position={[layer.width / 2 + 1.4, 0, 0]}
              tone={caughtHere ? "success" : "default"}
              fontSize={0.2}
            />
          </group>
        );
      })}

      <Label3D
        text={hasMutant && !caughtByLayer ? "BUG ESCAPED TO PROD" : "Production Safe"}
        position={[0, 2.65, 0]}
        tone={hasMutant && !caughtByLayer ? "danger" : "success"}
        fontSize={0.24}
      />

      <MutantOrb caughtByLayer={caughtByLayer} hasMutant={hasMutant} />
      <OrbitControls enablePan={false} minDistance={6} maxDistance={14} />
    </SceneCanvas>
  );
}
