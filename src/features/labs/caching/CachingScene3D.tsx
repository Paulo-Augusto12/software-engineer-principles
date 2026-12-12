"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Label3D } from "@/components/Label3D";

interface CachingScene3DProps {
  lastSource: "IDLE" | "CACHE_HIT" | "CACHE_MISS" | "BYPASS_DB";
  ttlRatio: number;
  pulseId: number;
}

function RequestOrb({
  lastSource,
}: {
  lastSource: "IDLE" | "CACHE_HIT" | "CACHE_MISS" | "BYPASS_DB";
}) {
  const ref = useRef<THREE.Mesh>(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    elapsedRef.current += delta;
    if (!ref.current) return;
    const t = (elapsedRef.current * 1.45) % 2;
    const forward = t < 1 ? t : 2 - t;

    if (lastSource === "CACHE_HIT") {
      ref.current.position.set(-3.6 + forward * 3.6, 0.55, 0);
    } else if (lastSource === "CACHE_MISS" || lastSource === "BYPASS_DB") {
      ref.current.position.set(-3.6 + forward * 7.2, 0.55, 0);
    } else {
      ref.current.position.set(-3.6, 0.55, 0);
    }
  });

  const color =
    lastSource === "CACHE_HIT"
      ? "#10b981"
      : lastSource === "IDLE"
        ? "#ffffff"
        : "#f59e0b";

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.24, 16, 16]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} />
    </mesh>
  );
}

export function CachingScene3D({ lastSource, ttlRatio, pulseId }: CachingScene3DProps) {
  const cacheWarm = ttlRatio > 0.01;

  return (
    <SceneCanvas cameraPosition={[0, 3.2, 8.8]} fov={45} className="h-[340px]">
      <Line points={[[-3.6, 0.55, 0], [3.6, 0.55, 0]]} color="#3f3f46" lineWidth={2} />

      {/* Client */}
      <group position={[-3.6, 0, 0]}>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[1.1, 1.0, 1.1]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.35} roughness={0.35} />
        </mesh>
        <Label3D text="Client" position={[0, 1.6, 0]} fontSize={0.24} />
      </group>

      {/* Cache Ring */}
      <group position={[0, 0.5, 0]}>
        <mesh>
          <torusGeometry args={[1.05, 0.14, 14, 40, Math.max(0.15, ttlRatio * Math.PI * 2)]} />
          <meshStandardMaterial
            color={cacheWarm ? "#10b981" : "#3f3f46"}
            emissive={cacheWarm ? "#10b981" : "#181818"}
            emissiveIntensity={cacheWarm ? 0.9 : 0.15}
          />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.45]} />
          <meshStandardMaterial
            color={lastSource === "CACHE_HIT" ? "#10b981" : "#a1a1aa"}
            emissive={lastSource === "CACHE_HIT" ? "#10b981" : "#272727"}
            emissiveIntensity={0.65}
          />
        </mesh>
        <Label3D
          text={`Cache TTL ${Math.round(ttlRatio * 100)}%`}
          position={[0, 1.65, 0]}
          tone={cacheWarm ? "success" : "default"}
          fontSize={0.24}
        />
      </group>

      {/* Origin DB */}
      <group position={[3.6, 0, 0]}>
        {[-0.28, 0.25, 0.78].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0]}>
            <cylinderGeometry args={[0.75, 0.75, 0.34, 24]} />
            <meshStandardMaterial
              color={lastSource === "BYPASS_DB" || lastSource === "CACHE_MISS" ? "#f59e0b" : "#272727"}
              emissive={lastSource === "BYPASS_DB" || lastSource === "CACHE_MISS" ? "#d97706" : "#181818"}
              emissiveIntensity={0.5}
            />
          </mesh>
        ))}
        <Label3D
          text="Origin DB"
          position={[0, 1.6, 0]}
          tone={lastSource === "BYPASS_DB" || lastSource === "CACHE_MISS" ? "warning" : "default"}
          fontSize={0.24}
        />
      </group>

      <RequestOrb key={pulseId} lastSource={lastSource} />
      <OrbitControls enablePan={false} minDistance={6} maxDistance={14} />
    </SceneCanvas>
  );
}
