"use client";

import { Line, OrbitControls } from "@react-three/drei";
import type { ServerNodeState } from "@/core/engines/load-balancer";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Label3D } from "@/components/Label3D";

interface LoadBalancingScene3DProps {
  nodes: ServerNodeState[];
  lastTargetId: string | null;
  useLoadBalancer: boolean;
  onToggleNode: (nodeId: string) => void;
}

const NODE_X = [-3.3, -1.1, 1.1, 3.3];

export function LoadBalancingScene3D({
  nodes,
  lastTargetId,
  useLoadBalancer,
  onToggleNode,
}: LoadBalancingScene3DProps) {
  return (
    <SceneCanvas cameraPosition={[0, 4.2, 9.6]} fov={45} className="h-[340px]">
      <group position={[0, 0.5, 3.0]}>
        <mesh>
          <cylinderGeometry args={[0.9, 1.05, 0.55, 6]} />
          <meshStandardMaterial
            color={useLoadBalancer ? "#ffffff" : "#52525b"}
            metalness={0.45}
            roughness={0.35}
          />
        </mesh>
        <Label3D
          text={useLoadBalancer ? "Load Balancer" : "Single Server"}
          position={[0, 1.05, 0]}
          active={useLoadBalancer}
          fontSize={0.23}
        />
      </group>

      {nodes.map((node, idx) => {
        const x = NODE_X[idx];
        const height = node.healthy
          ? Math.min(3.0, 0.85 + node.activeConnections * 0.22)
          : 0.45;
        const isActiveTarget = lastTargetId === node.id;
        const hot = node.activeConnections > 6;
        const color = !node.healthy
          ? "#f43f5e"
          : hot
            ? "#f59e0b"
            : isActiveTarget
              ? "#10b981"
              : "#d4d4d8";

        return (
          <group key={node.id}>
            {(useLoadBalancer || idx === 0) && (
              <Line
                points={[
                  [0, 0.5, 3.0],
                  [x, 0.5, -1.6],
                ]}
                color={
                  !node.healthy
                    ? "#3f3f46"
                    : isActiveTarget
                      ? "#10b981"
                      : "#52525b"
                }
                lineWidth={isActiveTarget ? 3 : 1.2}
              />
            )}

            <group
              position={[x, 0, -1.6]}
              onClick={(e) => {
                e.stopPropagation();
                onToggleNode(node.id);
              }}
              onPointerOver={() => {
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                document.body.style.cursor = "auto";
              }}
            >
              <mesh position={[0, height / 2, 0]}>
                <boxGeometry args={[1.15, height, 1.15]} />
                <meshStandardMaterial
                  color={color}
                  emissive={color}
                  emissiveIntensity={node.healthy ? (isActiveTarget ? 0.75 : 0.25) : 0.2}
                />
              </mesh>

              <Label3D
                text={`${node.label} ${node.healthy ? `(${node.activeConnections})` : "DOWN"}`}
                position={[0, height + 0.65, 0]}
                tone={!node.healthy ? "danger" : isActiveTarget ? "success" : "default"}
                fontSize={0.21}
              />
            </group>
          </group>
        );
      })}

      <OrbitControls enablePan={false} minDistance={6} maxDistance={15} />
    </SceneCanvas>
  );
}
