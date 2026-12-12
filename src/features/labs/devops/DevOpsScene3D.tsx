"use client";

import { Line, OrbitControls } from "@react-three/drei";
import type { DeploymentSimulationResult } from "@/core/engines/devops-pipeline";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Label3D } from "@/components/Label3D";

interface DevOpsScene3DProps {
  sim: DeploymentSimulationResult;
  activeStageIndex: number;
}

export function DevOpsScene3D({ sim, activeStageIndex }: DevOpsScene3DProps) {
  const positions: [number, number, number][] = [
    [-3.6, 0.5, 0],
    [-1.8, 0.5, 0],
    [0, 0.5, 0],
    [1.8, 0.5, 0],
    [3.6, 0.5, 0],
  ];

  return (
    <SceneCanvas cameraPosition={[0, 3.6, 9.4]} fov={45} className="h-[340px]">
      <Line points={[[-3.6, 0.5, 0], [3.6, 0.5, 0]]} color="#3f3f46" lineWidth={2} />

      {sim.stages.map((stage, idx) => {
        const revealed = idx <= activeStageIndex;
        const status = revealed ? stage.status : "idle";
        const color =
          status === "passed"
            ? "#10b981"
            : status === "failed"
              ? "#f43f5e"
              : status === "rolled-back"
                ? "#f59e0b"
                : "#272727";

        return (
          <group key={stage.id} position={positions[idx]}>
            <mesh>
              <boxGeometry args={[1.05, 0.9, 1.05]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={revealed && status !== "idle" ? 0.75 : 0.12}
              />
            </mesh>
            <Label3D
              text={stage.label}
              position={[0, 1.15, 0]}
              tone={
                status === "passed"
                  ? "success"
                  : status === "failed"
                    ? "danger"
                    : status === "rolled-back"
                      ? "warning"
                      : "default"
              }
              fontSize={0.2}
            />
          </group>
        );
      })}

      <group position={[-1.5, -0.35, -2.5]}>
        <mesh>
          <cylinderGeometry args={[0.8, 0.8, 0.8, 20]} />
          <meshStandardMaterial
            color="#d4d4d8"
            emissive="#ffffff"
            emissiveIntensity={sim.activeVersion === "v1.4.2" ? 0.5 : 0.08}
          />
        </mesh>
        <Label3D
          text={`Blue v1.4.2${sim.activeVersion === "v1.4.2" ? " ACTIVE" : ""}`}
          position={[0, 1.05, 0]}
          active={sim.activeVersion === "v1.4.2"}
          fontSize={0.21}
        />
      </group>

      <group position={[1.5, -0.35, -2.5]}>
        <mesh>
          <cylinderGeometry args={[0.8, 0.8, 0.8, 20]} />
          <meshStandardMaterial
            color="#10b981"
            emissive="#059669"
            emissiveIntensity={sim.activeVersion === "v1.5.0" ? 0.7 : 0.12}
          />
        </mesh>
        <Label3D
          text={`Green v1.5.0${sim.activeVersion === "v1.5.0" ? " ACTIVE" : ""}`}
          position={[0, 1.05, 0]}
          tone={sim.activeVersion === "v1.5.0" ? "success" : "default"}
          fontSize={0.21}
        />
      </group>

      <OrbitControls enablePan={false} minDistance={6} maxDistance={15} />
    </SceneCanvas>
  );
}
