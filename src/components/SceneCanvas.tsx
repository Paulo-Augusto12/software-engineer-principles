"use client";

import { Component, Suspense, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { cn } from "@/lib/cn";

interface SceneCanvasProps {
  children: ReactNode;
  cameraPosition?: [number, number, number];
  fov?: number;
  className?: string;
}

class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
          <p className="title-4 text-white">Visualização 3D indisponível</p>
          <p className="caption-2 text-zinc-400">
            Os controles e métricas abaixo continuam funcionando normalmente.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export function SceneCanvas({
  children,
  cameraPosition = [0, 6.5, 11],
  fov = 44,
  className,
}: SceneCanvasProps) {
  return (
    <div
      className={cn(
        "relative w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-[#313131] bg-[#131209]",
        className
      )}
    >
      <WebGLErrorBoundary>
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: cameraPosition, fov }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <color attach="background" args={["#131209"]} />
          <fog attach="fog" args={["#131209", 18, 36]} />
          <ambientLight intensity={0.6} />
          <directionalLight position={[10, 14, 10]} intensity={1.25} color="#ffffff" />
          <directionalLight position={[-8, 6, -8]} intensity={0.45} color="#d4d4d8" />
          <Suspense fallback={null}>{children}</Suspense>
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
