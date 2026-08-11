import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function IceCrystal({ isShattered }) {
  const crystalRef = useRef();
  const particlesRef = useRef([]);

  // Generate random fragment direction vectors
  const fragmentData = useMemo(() => {
    return Array.from({ length: 18 }, () => ({
      dir: new THREE.Vector3(
        (Math.random() - 0.5) * 3,
        (Math.random() - 0.5) * 3,
        (Math.random() - 0.5) * 3
      ).normalize(),
      speed: 0.05 + Math.random() * 0.08,
      rotationSpeed: (Math.random() - 0.5) * 0.2,
      scale: 0.12 + Math.random() * 0.15
    }));
  }, []);

  useFrame((state, delta) => {
    if (crystalRef.current) {
      if (!isShattered) {
        // Idle rotation
        crystalRef.current.rotation.y += delta * 0.6;
        crystalRef.current.rotation.x = Math.sin(state.clock.elapsedTime) * 0.1;
        crystalRef.current.scale.lerp(new THREE.Vector3(1, 1.4, 1), 0.1);
      } else {
        // Shatter shrink
        crystalRef.current.scale.lerp(new THREE.Vector3(0, 0, 0), 0.15);
      }
    }

    // Particle explosion animation
    particlesRef.current.forEach((part, idx) => {
      if (part) {
        if (isShattered) {
          const data = fragmentData[idx];
          part.position.addScaledVector(data.dir, data.speed);
          part.rotation.x += data.rotationSpeed;
          part.rotation.y += data.rotationSpeed;
          part.scale.lerp(new THREE.Vector3(0, 0, 0), 0.03);
        } else {
          // Reset particles
          part.position.set(0, 0, 0);
          part.scale.set(fragmentData[idx].scale, fragmentData[idx].scale, fragmentData[idx].scale);
        }
      }
    });
  });

  return (
    <group>
      {/* Main Glass Ice Shard */}
      <mesh ref={crystalRef} scale={[1, 1.4, 1]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshPhysicalMaterial
          color="#38BDF8"
          transmission={0.85}
          opacity={1}
          transparent
          roughness={0.1}
          metalness={0.1}
          ior={1.4}
          thickness={1.2}
          flatShading
        />
      </mesh>

      {/* Bursting Shatter Particles */}
      {fragmentData.map((data, i) => (
        <mesh
          key={i}
          ref={(el) => (particlesRef.current[i] = el)}
          position={[0, 0, 0]}
          scale={[data.scale, data.scale, data.scale]}
        >
          <tetrahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color="#7DD3FC"
            emissive="#38BDF8"
            emissiveIntensity={0.5}
            transparent
            opacity={0.9}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}

export default function IceShard3D({ isShattered = false }) {
  return (
    <div
      style={{
        width: '100%',
        maxWidth: '140px',
        aspectRatio: '1',
        position: 'relative',
        margin: '0 auto'
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 3.5], fov: 45 }}
        dpr={[1, 2]}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[3, 5, 2]} intensity={2.5} color="#E0F2FE" />
        <pointLight position={[-3, -3, -2]} color="#0284C7" intensity={1.5} />
        <IceCrystal isShattered={isShattered} />
      </Canvas>
    </div>
  );
}
