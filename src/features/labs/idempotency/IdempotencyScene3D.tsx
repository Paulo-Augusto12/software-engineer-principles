"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Label3D } from "@/components/Label3D";

interface IdempotencyScene3DProps {
  protectedMode: boolean;
  chargeCount: number;
  replayedCount: number;
}

function ShieldRing({ active }: { active: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.z += delta * (active ? 0.9 : 0.15);
  });

  return (
    <group position={[-0.6, 0.7, 0]}>
      <mesh ref={ref}>
        <torusGeometry args={[1.2, 0.1, 12, 32]} />
        <meshStandardMaterial
          color={active ? "#10b981" : "#3f3f46"}
          emissive={active ? "#10b981" : "#181818"}
          emissiveIntensity={active ? 1.0 : 0.1}
        />
      </mesh>
      <Label3D
        text={active ? "Idempotency Shield ON" : "No Dedup Protection"}
        position={[0, 1.85, 0]}
        tone={active ? "success" : "danger"}
        fontSize={0.23}
      />
    </group>
  );
}

export function IdempotencyScene3D({
  protectedMode,
  chargeCount,
  replayedCount,
}: IdempotencyScene3DProps) {
  const visibleCoins = Math.min(8, chargeCount);
  const duplicated = chargeCount > 1 && !protectedMode;

  return (
    <SceneCanvas cameraPosition={[0, 3.3, 8.8]} fov={45} className="h-[340px]">
      <group position={[-3.6, 0.5, 0]}>
        <mesh>
          <boxGeometry args={[1.0, 1.0, 1.0]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.35} roughness={0.35} />
        </mesh>
        <Label3D text="Checkout" position={[0, 1.3, 0]} fontSize={0.24} />
      </group>

      <ShieldRing active={protectedMode} />

      {Array.from({ length: Math.min(5, replayedCount) }).map((_, idx) => (
        <mesh key={`rep-${idx}`} position={[-1.9, 1.35 + idx * 0.28, (idx - 2) * 0.35]}>
          <sphereGeometry args={[0.14, 12, 12]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.2} />
        </mesh>
      ))}

      <group position={[2.8, 0, 0]}>
        <mesh position={[0, -0.35, 0]}>
          <boxGeometry args={[2.2, 0.3, 2.2]} />
          <meshStandardMaterial color="#272727" metalness={0.45} roughness={0.4} />
        </mesh>

        {Array.from({ length: visibleCoins }).map((_, idx) => (
          <mesh key={`coin-${idx}`} position={[0, idx * 0.32, 0]}>
            <cylinderGeometry args={[0.72, 0.72, 0.24, 24]} />
            <meshStandardMaterial
              color={duplicated && idx > 0 ? "#f43f5e" : "#10b981"}
              emissive={duplicated && idx > 0 ? "#e11d48" : "#059669"}
              emissiveIntensity={0.65}
            />
          </mesh>
        ))}

        <Label3D
          text={`Ledger: ${chargeCount}`}
          position={[0, 2.55, 0]}
          tone={duplicated ? "danger" : "success"}
          fontSize={0.24}
        />
      </group>

      <OrbitControls enablePan={false} minDistance={6} maxDistance={14} />
    </SceneCanvas>
  );
}
