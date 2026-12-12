"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Float, Grid, Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  SECTORS,
  type SectorDefinition,
  type SectorId,
} from "@/core/principles/catalog";
import { pickText, type Locale } from "@/i18n/config";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Label3D } from "@/components/Label3D";

interface LivingArchitectureCanvasProps {
  locale: Locale;
  selectedSector: SectorId | null;
  onSelectSector?: (sectorId: SectorId) => void;
  stressMode?: boolean;
  compact?: boolean;
  className?: string;
}

const LINKS: [SectorId, SectorId][] = [
  ["frontend", "edge"],
  ["edge", "application"],
  ["application", "data"],
  ["delivery", "edge"],
  ["delivery", "application"],
];

function SectorSculpture({
  sector,
  active,
  stressed,
}: {
  sector: SectorDefinition;
  active: boolean;
  stressed: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    elapsedRef.current += delta;
    if (ref.current) {
      ref.current.rotation.y += delta * (stressed ? 1.6 : active ? 0.65 : 0.25);
      if (stressed) {
        ref.current.position.y = 1.1 + Math.sin(elapsedRef.current * 14) * 0.08;
      } else {
        ref.current.position.y = 1.1;
      }
    }
  });

  const primaryColor = stressed ? "#f43f5e" : active ? "#ffffff" : "#a1a1aa";
  const secondaryColor = stressed ? "#fb7185" : active ? "#e4e4e7" : "#52525b";

  if (sector.id === "frontend") {
    return (
      <group ref={ref} position={[0, 1.1, 0]}>
        <mesh position={[0, 0.28, 0]}>
          <boxGeometry args={[1.1, 0.08, 0.75]} />
          <meshStandardMaterial color={primaryColor} metalness={0.35} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[0.9, 0.08, 0.6]} />
          <meshStandardMaterial color={secondaryColor} metalness={0.35} roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.24, 0]}>
          <boxGeometry args={[0.7, 0.08, 0.45]} />
          <meshStandardMaterial color="#3f3f46" metalness={0.35} roughness={0.45} />
        </mesh>
      </group>
    );
  }

  if (sector.id === "edge") {
    return (
      <group ref={ref} position={[0, 1.1, 0]}>
        <mesh>
          <torusGeometry args={[0.55, 0.1, 14, 32]} />
          <meshStandardMaterial color={primaryColor} metalness={0.45} roughness={0.28} />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.3]} />
          <meshStandardMaterial color={secondaryColor} metalness={0.4} roughness={0.35} />
        </mesh>
      </group>
    );
  }

  if (sector.id === "application") {
    return (
      <group ref={ref} position={[0, 1.1, 0]}>
        <mesh>
          <icosahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color={primaryColor} metalness={0.4} roughness={0.3} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.7, 0.045, 10, 32]} />
          <meshStandardMaterial color={secondaryColor} metalness={0.45} roughness={0.3} />
        </mesh>
      </group>
    );
  }

  if (sector.id === "data") {
    return (
      <group ref={ref} position={[0, 1.05, 0]}>
        {[-0.3, 0, 0.3].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0]}>
            <cylinderGeometry args={[0.5, 0.5, 0.18, 24]} />
            <meshStandardMaterial
              color={idx === 2 ? primaryColor : secondaryColor}
              metalness={0.45}
              roughness={0.35}
            />
          </mesh>
        ))}
      </group>
    );
  }

  return (
    <group ref={ref} position={[0, 1.1, 0]}>
      <mesh>
        <coneGeometry args={[0.5, 0.82, 4]} />
        <meshStandardMaterial color={primaryColor} metalness={0.4} roughness={0.3} />
      </mesh>
    </group>
  );
}

function SectorNode({
  sector,
  locale,
  selected,
  stressed,
  onSelect,
}: {
  sector: SectorDefinition;
  locale: Locale;
  selected: boolean;
  stressed: boolean;
  onSelect?: (id: SectorId) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const active = selected || hovered;

  const rimColor = stressed ? "#f43f5e" : selected ? "#10b981" : active ? "#ffffff" : "#52525b";

  return (
    <group
      position={sector.hubPosition}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(sector.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
    >
      {/* Architectural pedestal */}
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[1.25, 1.42, 0.28, 6]} />
        <meshStandardMaterial
          color={stressed ? "#3f141d" : active ? "#272727" : "#181818"}
          metalness={0.45}
          roughness={0.4}
        />
      </mesh>

      {/* Status ring */}
      <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.26, 0.045, 10, 36]} />
        <meshStandardMaterial
          color={rimColor}
          emissive={rimColor}
          emissiveIntensity={stressed ? 1.4 : active ? 0.9 : 0.15}
        />
      </mesh>

      <Float speed={1.5} rotationIntensity={0.08} floatIntensity={0.18}>
        <SectorSculpture sector={sector} active={active} stressed={stressed} />
      </Float>

      <Label3D
        text={pickText(sector.shortName, locale)}
        position={[0, 2.35, 0]}
        active={selected && !stressed}
        tone={stressed ? "danger" : "default"}
        fontSize={0.28}
      />
    </group>
  );
}

function DataPacketStream({
  from,
  to,
  offset,
  highlighted,
  stressed,
}: {
  from: [number, number, number];
  to: [number, number, number];
  offset: number;
  highlighted: boolean;
  stressed: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef(offset);

  const curve = useMemo(() => {
    const start = new THREE.Vector3(from[0], 0.35, from[2]);
    const end = new THREE.Vector3(to[0], 0.35, to[2]);
    const mid = start.clone().lerp(end, 0.5);
    mid.y = 1.25;
    return new THREE.QuadraticBezierCurve3(start, mid, end);
  }, [from, to]);

  const points = useMemo(
    () =>
      curve.getPoints(24).map((p) => [p.x, p.y, p.z] as [number, number, number]),
    [curve]
  );

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const speed = stressed ? 0.08 : highlighted ? 0.48 : 0.25;
    progressRef.current = (progressRef.current + delta * speed) % 1;
    const pos = curve.getPoint(progressRef.current);
    meshRef.current.position.copy(pos);
  });

  const lineColor = stressed ? "#f43f5e" : highlighted ? "#10b981" : "#3f3f46";
  const orbColor = stressed ? "#f43f5e" : highlighted ? "#6ee7b7" : "#ffffff";

  return (
    <group>
      <Line
        points={points}
        color={lineColor}
        lineWidth={highlighted || stressed ? 2.2 : 1.2}
        transparent
        opacity={highlighted || stressed ? 0.85 : 0.55}
      />
      <mesh ref={meshRef}>
        <sphereGeometry args={[highlighted || stressed ? 0.14 : 0.1, 12, 12]} />
        <meshStandardMaterial
          color={orbColor}
          emissive={orbColor}
          emissiveIntensity={1.4}
        />
      </mesh>
    </group>
  );
}

function CameraRig({
  selectedSector,
  compact,
}: {
  selectedSector: SectorId | null;
  compact?: boolean;
}) {
  const { camera } = useThree();
  const targetPos = useMemo(() => {
    if (!selectedSector) {
      return compact
        ? new THREE.Vector3(0.4, 7.6, 11.8)
        : new THREE.Vector3(0.2, 7.2, 11.4);
    }
    const sec = SECTORS.find((s) => s.id === selectedSector);
    if (!sec) return new THREE.Vector3(0.2, 7.2, 11.4);
    return new THREE.Vector3(
      sec.hubPosition[0] * 0.72,
      4.9,
      sec.hubPosition[2] + 6.4
    );
  }, [selectedSector, compact]);

  useFrame((_, delta) => {
    camera.position.lerp(targetPos, Math.min(1, delta * 3.0));
  });

  return null;
}

export function LivingArchitectureCanvas({
  locale,
  selectedSector,
  onSelectSector,
  stressMode = false,
  compact = false,
  className,
}: LivingArchitectureCanvasProps) {
  return (
    <SceneCanvas
      cameraPosition={compact ? [0.4, 7.6, 11.8] : [0.2, 7.2, 11.4]}
      fov={44}
      className={className}
    >
      <Grid
        position={[0, -0.02, 0]}
        args={[36, 36]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#272727"
        sectionSize={4}
        sectionThickness={0.9}
        sectionColor="#3f3f46"
        fadeDistance={24}
        infiniteGrid
      />

      {SECTORS.map((sector) => (
        <SectorNode
          key={sector.id}
          sector={sector}
          locale={locale}
          selected={selectedSector === sector.id}
          stressed={stressMode && selectedSector === sector.id}
          onSelect={onSelectSector}
        />
      ))}

      {LINKS.map(([fromId, toId], idx) => {
        const from = SECTORS.find((s) => s.id === fromId)!;
        const to = SECTORS.find((s) => s.id === toId)!;
        const touchesSelected =
          selectedSector !== null &&
          (fromId === selectedSector || toId === selectedSector);
        return (
          <DataPacketStream
            key={`${fromId}-${toId}`}
            from={from.hubPosition}
            to={to.hubPosition}
            offset={idx * 0.21}
            highlighted={touchesSelected && !stressMode}
            stressed={touchesSelected && stressMode}
          />
        );
      })}

      <CameraRig selectedSector={selectedSector} compact={compact} />
      <OrbitControls
        enablePan={false}
        minDistance={5.5}
        maxDistance={18}
        maxPolarAngle={Math.PI / 2.2}
        autoRotate={!selectedSector}
        autoRotateSpeed={0.25}
      />
    </SceneCanvas>
  );
}
