import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';

function FlameMesh() {
  const meshRef = useRef();

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.8;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 1.5) * 0.15;
    }
  });

  return (
    <group ref={meshRef}>
      {/* Flame Core - Low Poly Octahedron */}
      <mesh position={[0, 0, 0]} scale={[1, 1.6, 1]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#FF6B35"
          emissive="#FF4500"
          emissiveIntensity={0.8}
          roughness={0.2}
          metalness={0.1}
          flatShading
        />
      </mesh>

      {/* Flame Inner Glow Core */}
      <mesh position={[0, -0.1, 0]} scale={[0.6, 1.1, 0.6]}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#FFD700" />
      </mesh>

      {/* Floating Ember Orbs */}
      <mesh position={[0.9, 0.8, 0.4]} scale={0.15}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#F7931E" />
      </mesh>
      <mesh position={[-0.8, -0.6, -0.3]} scale={0.12}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#FF6B35" />
      </mesh>
    </group>
  );
}

export default function Flame3D() {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        minHeight: '180px',
        maxHeight: '260px',
        aspectRatio: '16/9',
        position: 'relative'
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 4.2], fov: 45 }}
        dpr={[1, 2]}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.7} />
        <pointLight position={[5, 5, 5]} color="#FF6B35" intensity={2} />
        <pointLight position={[-5, -5, -2]} color="#F7931E" intensity={1} />
        <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
          <FlameMesh />
        </Float>
      </Canvas>
    </div>
  );
}
