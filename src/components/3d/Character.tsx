'use client';

import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh } from 'three';

interface CharacterProps {
  isSpeaking: boolean;
}

export const Character = ({ isSpeaking }: CharacterProps) => {
  const meshRef = useRef<Mesh>(null);

  useFrame((state, delta) => {
    if (meshRef.current && isSpeaking) {
      // Simple idle/talking animation simulation
      meshRef.current.rotation.y += delta * 0.5;
      meshRef.current.scale.y = 1 + Math.sin(state.clock.elapsedTime * 10) * 0.1;
    } else if (meshRef.current) {
      // Reset
      meshRef.current.rotation.y = 0;
      meshRef.current.scale.y = 1;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <boxGeometry args={[1, 2, 1]} />
      <meshStandardMaterial color={isSpeaking ? "hotpink" : "orange"} />
    </mesh>
  );
};
