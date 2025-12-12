'use client';

import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSpring, animated, config } from '@react-spring/three';
import { AnimationState } from '@/lib/gemini-motion';

interface HumanoidAvatarProps {
  animationState: AnimationState;
  isSpeaking: boolean;
}

// Helper for joint rotation
const Joint = ({ position, rotation, children }: any) => (
  <group position={position} rotation={rotation}>
    {children}
  </group>
);

export const HumanoidAvatar = ({ animationState, isSpeaking }: HumanoidAvatarProps) => {
  const { gesture, sentiment } = animationState;

  // Spring animations for smooth transitions
  const { 
    headRotation, 
    rightArmRotation, 
    leftArmRotation, 
    bodyColor 
  } = useSpring({
    headRotation: gesture === 'nod' ? [0.5, 0, 0] : 
                  gesture === 'shake_head' ? [0, 0.5, 0] : 
                  [0, 0, 0],
    rightArmRotation: gesture === 'wave' ? [0, 0, 2.5] : 
                      gesture === 'thumbs_up' ? [0, 0, 1.5] : 
                      gesture === 'point' ? [0, 0, 1.5] :
                      [0, 0, 0.2], // Idle
    leftArmRotation: gesture === 'explain' ? [0, 0, -1] : 
                     [0, 0, -0.2], // Idle
    bodyColor: sentiment === 'happy' ? '#FFD700' : 
               sentiment === 'sad' ? '#4682B4' : 
               sentiment === 'excited' ? '#FF4500' : 
               '#E0E0E0', // Neutral
    config: config.gentle
  });

  // Procedural "breathing" and "talking" animation
  const headRef = useRef<any>();
  useFrame((state) => {
    if (headRef.current) {
      // Breathing
      const t = state.clock.getElapsedTime();
      headRef.current.position.y = 1.5 + Math.sin(t * 1) * 0.02;
      
      // Talking (jaw movement simulation via scale)
      if (isSpeaking) {
        headRef.current.scale.y = 1 + Math.sin(t * 20) * 0.05;
      } else {
        headRef.current.scale.y = 1;
      }
    }
  });

  return (
    <group position={[0, -1, 0]}>
      {/* Body */}
      <animated.mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 1.2, 32]} />
        <animated.meshStandardMaterial color={bodyColor} />
      </animated.mesh>

      {/* Head */}
      <animated.group ref={headRef} rotation={headRotation as any}>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.35, 32, 32]} />
          <meshStandardMaterial color="#F5DEB3" /> {/* Skin tone */}
        </mesh>
        {/* Eyes */}
        <mesh position={[0.12, 0.1, 0.3]}>
          <sphereGeometry args={[0.05]} />
          <meshStandardMaterial color="black" />
        </mesh>
        <mesh position={[-0.12, 0.1, 0.3]}>
          <sphereGeometry args={[0.05]} />
          <meshStandardMaterial color="black" />
        </mesh>
      </animated.group>

      {/* Right Arm */}
      <animated.group position={[0.4, 0.5, 0]} rotation={rightArmRotation as any}>
        <mesh position={[0, -0.4, 0]}>
          <capsuleGeometry args={[0.08, 0.8, 4, 8]} />
          <meshStandardMaterial color="#E0E0E0" />
        </mesh>
        {/* Hand */}
        <mesh position={[0, -0.9, 0]}>
          <sphereGeometry args={[0.1]} />
          <meshStandardMaterial color="#F5DEB3" />
        </mesh>
      </animated.group>

      {/* Left Arm */}
      <animated.group position={[-0.4, 0.5, 0]} rotation={leftArmRotation as any}>
        <mesh position={[0, -0.4, 0]}>
          <capsuleGeometry args={[0.08, 0.8, 4, 8]} />
          <meshStandardMaterial color="#E0E0E0" />
        </mesh>
        {/* Hand */}
        <mesh position={[0, -0.9, 0]}>
          <sphereGeometry args={[0.1]} />
          <meshStandardMaterial color="#F5DEB3" />
        </mesh>
      </animated.group>
    </group>
  );
};
