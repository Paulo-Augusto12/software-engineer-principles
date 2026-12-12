"use client";

import { Billboard, Text } from "@react-three/drei";

interface Label3DProps {
  text: string;
  position: [number, number, number];
  active?: boolean;
  tone?: "default" | "success" | "danger" | "warning";
  fontSize?: number;
}

/**
 * Pure WebGL 3D billboard label (no nested DOM React roots like drei <Html>),
 * avoiding React 19 concurrent unmount / removeChild errors completely.
 */
export function Label3D({
  text,
  position,
  active = false,
  tone = "default",
  fontSize = 0.28,
}: Label3DProps) {
  const textColor =
    active
      ? "#000000"
      : tone === "success"
        ? "#6ee7b7"
        : tone === "danger"
          ? "#fda4af"
          : tone === "warning"
            ? "#fcd34d"
            : "#e4e4e7";

  const bgColor = active ? "#ffffff" : "#181818";
  const plateWidth = Math.max(1.3, text.length * fontSize * 0.62 + 0.5);
  const plateHeight = fontSize * 1.95;

  return (
    <Billboard position={position} follow lockX={false} lockY={false} lockZ={false}>
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[plateWidth, plateHeight]} />
        <meshBasicMaterial color={bgColor} transparent opacity={0.94} />
      </mesh>
      <Text
        fontSize={fontSize}
        color={textColor}
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.02}
      >
        {text}
      </Text>
    </Billboard>
  );
}
