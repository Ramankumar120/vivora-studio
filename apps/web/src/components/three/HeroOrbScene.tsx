import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function VyoraSculpture() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y = t * 0.22 + state.pointer.x * 0.35;
    groupRef.current.rotation.x = Math.sin(t * 0.35) * 0.15 - state.pointer.y * 0.25;
  });

  return (
    <group ref={groupRef}>
      <Float speed={1.8} rotationIntensity={0.35} floatIntensity={0.6}>
        <mesh>
          <icosahedronGeometry args={[1.55, 2]} />
          <MeshDistortMaterial
            color="#15181C"
            emissive="#1D260A"
            roughness={0.22}
            metalness={0.88}
            distort={0.28}
            speed={1.8}
          />
        </mesh>
        <mesh rotation={[Math.PI / 4, Math.PI / 6, 0]}>
          <torusGeometry args={[2.15, 0.025, 16, 120]} />
          <meshStandardMaterial color="#C5FF3D" emissive="#C5FF3D" emissiveIntensity={1.6} />
        </mesh>
        <mesh rotation={[-Math.PI / 3, 0, Math.PI / 5]}>
          <torusGeometry args={[2.45, 0.014, 16, 120]} />
          <meshStandardMaterial color="#F2F2ED" opacity={0.45} transparent />
        </mesh>
      </Float>
      <Sparkles count={45} scale={6} size={2.2} speed={0.35} color="#C5FF3D" opacity={0.6} />
    </group>
  );
}

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')),
    );
  } catch {
    return false;
  }
}

export const HeroOrbScene: React.FC = () => {
  const [canRender3D, setCanRender3D] = useState(false);

  const reducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  useEffect(() => {
    const isSmallMobile = window.innerWidth < 640;
    if (!reducedMotion && !isSmallMobile && supportsWebGL()) {
      setCanRender3D(true);
    }
  }, [reducedMotion]);

  if (!canRender3D) {
    return (
      <div className="relative h-full w-full flex items-center justify-center">
        <div className="h-64 w-64 rounded-full border border-[#C5FF3D]/30 bg-gradient-to-br from-[#C5FF3D]/15 via-[#101113] to-transparent blur-[1px] flex items-center justify-center">
          <div className="h-36 w-36 rounded-full border border-[#C5FF3D]/60 bg-[#070708]/80" />
        </div>
      </div>
    );
  }

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6.2], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      className="h-full w-full"
    >
      <ambientLight intensity={0.45} />
      <directionalLight position={[5, 5, 5]} intensity={1.8} color="#C5FF3D" />
      <directionalLight position={[-5, -3, 2]} intensity={0.9} color="#F2F2ED" />
      <VyoraSculpture />
    </Canvas>
  );
};
