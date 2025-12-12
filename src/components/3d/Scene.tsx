'use client';

import React from 'react';
import { Environment, ContactShadows } from '@react-three/drei';

export const Scene = () => {
  return (
    <>
      <ambientLight intensity={0.7} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
      <pointLight position={[-10, -10, -10]} intensity={0.5} />
      
      <Environment preset="city" />
      <ContactShadows resolution={1024} scale={10} blur={1} opacity={0.5} far={10} color="#8a6246" />
    </>
  );
};
