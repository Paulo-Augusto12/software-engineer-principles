"use client";

import { OrbitControls } from "@react-three/drei";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Label3D } from "@/components/Label3D";

interface MessagingScene3DProps {
  asyncMode: boolean;
  queueDepth: number;
  dlqDepth: number;
  workerCount: number;
}

export function MessagingScene3D({
  asyncMode,
  queueDepth,
  dlqDepth,
  workerCount,
}: MessagingScene3DProps) {
  const visibleQueued = Math.min(12, queueDepth);
  const visibleDlq = Math.min(6, dlqDepth);

  return (
    <SceneCanvas cameraPosition={[0, 4.2, 9.6]} fov={45} className="h-[340px]">
      <group position={[-3.8, 0.5, 0]}>
        <mesh>
          <boxGeometry args={[1.1, 1.1, 1.1]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.35} roughness={0.35} />
        </mesh>
        <Label3D text="Producer API" position={[0, 1.3, 0]} fontSize={0.22} />
      </group>

      <group position={[0, 0, 0]}>
        <mesh>
          <boxGeometry args={[4.4, 0.22, 1.5]} />
          <meshStandardMaterial
            color={asyncMode ? "#10b981" : "#3f3f46"}
            emissive={asyncMode ? "#059669" : "#181818"}
            emissiveIntensity={asyncMode ? 0.35 : 0.1}
          />
        </mesh>

        {Array.from({ length: visibleQueued }).map((_, idx) => (
          <mesh
            key={`q-${idx}`}
            position={[-1.8 + (idx % 6) * 0.68, 0.42 + Math.floor(idx / 6) * 0.5, 0]}
          >
            <boxGeometry args={[0.45, 0.42, 0.55]} />
            <meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={0.75} />
          </mesh>
        ))}

        <Label3D
          text={asyncMode ? `Broker Queue (${queueDepth})` : "Sync HTTP (No Queue)"}
          position={[0, 1.75, 0]}
          tone={asyncMode ? "success" : "danger"}
          fontSize={0.23}
        />
      </group>

      <group position={[3.6, 0, 0]}>
        {Array.from({ length: workerCount }).map((_, idx) => {
          const z = (idx - (workerCount - 1) / 2) * 1.1;
          return (
            <mesh key={`w-${idx}`} position={[0, 0.5, z]}>
              <cylinderGeometry args={[0.38, 0.38, 0.9, 16]} />
              <meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={0.55} />
            </mesh>
          );
        })}
        <Label3D
          text={`${workerCount} Workers`}
          position={[0, 1.6, 0]}
          tone="success"
          fontSize={0.22}
        />
      </group>

      <group position={[0.4, 0, -2.5]}>
        <mesh>
          <boxGeometry args={[2.6, 0.2, 1.0]} />
          <meshStandardMaterial color="#881337" emissive="#e11d48" emissiveIntensity={0.35} />
        </mesh>
        {Array.from({ length: visibleDlq }).map((_, idx) => (
          <mesh key={`dlq-${idx}`} position={[-0.9 + idx * 0.36, 0.36, 0]}>
            <boxGeometry args={[0.26, 0.36, 0.36]} />
            <meshStandardMaterial color="#f43f5e" emissive="#e11d48" emissiveIntensity={0.9} />
          </mesh>
        ))}
        <Label3D
          text={`DLQ (${dlqDepth})`}
          position={[0, 1.2, 0]}
          tone="danger"
          fontSize={0.22}
        />
      </group>

      <OrbitControls enablePan={false} minDistance={6} maxDistance={15} />
    </SceneCanvas>
  );
}
