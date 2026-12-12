"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Label3D } from "@/components/Label3D";

interface RateLimitScene3DProps {
  capacity: number;
  remaining: number;
  lastStatus: 200 | 429 | null;
  enabled: boolean;
}

function TokenColumn({ fillRatio }: { fillRatio: number }) {
  const height = Math.max(0.08, fillRatio * 2.4);
  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[1.05, 1.05, 2.5, 28, 1, true]} />
        <meshStandardMaterial
          color="#a1a1aa"
          transparent
          opacity={0.18}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, -0.35 + height / 2, 0]}>
        <cylinderGeometry args={[0.92, 0.92, height, 24]} />
        <meshStandardMaterial
          color={fillRatio > 0.25 ? "#f59e0b" : "#f43f5e"}
          emissive={fillRatio > 0.25 ? "#d97706" : "#e11d48"}
          emissiveIntensity={0.85}
        />
      </mesh>
    </group>
  );
}

function IncomingPulse({ lastStatus }: { lastStatus: 200 | 429 | null }) {
  const ref = useRef<THREE.Mesh>(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    elapsedRef.current += delta;
    if (!ref.current) return;
    const t = (elapsedRef.current * 1.8) % 1;
    if (lastStatus === 429) {
      const x = t < 0.5 ? -3.8 + t * 5.2 : -1.2 - (t - 0.5) * 4.5;
      const y = t < 0.5 ? 0.6 : 0.6 + (t - 0.5) * 3.0;
      ref.current.position.set(x, y, 0);
    } else {
      ref.current.position.set(-3.8 + t * 7.6, 0.6, 0);
    }
  });

  const color = lastStatus === 429 ? "#f43f5e" : "#10b981";
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.2, 14, 14]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} />
    </mesh>
  );
}

export function RateLimitScene3D({
  capacity,
  remaining,
  lastStatus,
  enabled,
}: RateLimitScene3DProps) {
  const fillRatio = enabled ? Math.min(1, remaining / Math.max(1, capacity)) : 1;

  return (
    <SceneCanvas cameraPosition={[0, 3.2, 8.8]} fov={45} className="h-[340px]">
      <TokenColumn fillRatio={fillRatio} />

      <mesh position={[-1.4, 0.8, 0]}>
        <boxGeometry args={[0.16, 2.2, 2.2]} />
        <meshStandardMaterial
          color={lastStatus === 429 ? "#f43f5e" : "#10b981"}
          emissive={lastStatus === 429 ? "#e11d48" : "#059669"}
          emissiveIntensity={lastStatus === 429 ? 1.2 : 0.35}
          transparent
          opacity={lastStatus === 429 ? 0.65 : 0.22}
        />
      </mesh>

      <group position={[3.3, 0.6, 0]}>
        <mesh>
          <boxGeometry args={[1.2, 1.5, 1.2]} />
          <meshStandardMaterial color="#272727" metalness={0.4} roughness={0.4} />
        </mesh>
        <Label3D text="Origin API" position={[0, 1.45, 0]} fontSize={0.24} />
      </group>

      <Label3D
        text={enabled ? `Tokens ${remaining} / ${capacity}` : "Limiter Disabled"}
        position={[0, 2.55, 0]}
        tone={lastStatus === 429 ? "danger" : "warning"}
        fontSize={0.24}
      />

      <IncomingPulse lastStatus={lastStatus} />
      <OrbitControls enablePan={false} minDistance={6} maxDistance={14} />
    </SceneCanvas>
  );
}
