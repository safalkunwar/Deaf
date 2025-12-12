import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import { Scene } from './Scene';
import { HumanoidAvatar } from './HumanoidAvatar';
import { Loader2 } from 'lucide-react';
import { AnimationState } from '@/lib/gemini-motion';

interface AvatarViewerProps {
  isSpeaking: boolean;
  animationState?: AnimationState;
}

export const AvatarViewer = ({ isSpeaking, animationState }: AvatarViewerProps) => {
  const defaultState: AnimationState = { sentiment: 'neutral', gesture: 'none', intensity: 0.5 };
  
  return (
    <div className="w-full h-full min-h-[400px] bg-slate-100 dark:bg-slate-900 rounded-lg overflow-hidden relative">
      <Canvas shadows camera={{ position: [0, 1, 4], fov: 50 }}>
        <Suspense fallback={<Html center><Loader2 className="animate-spin text-slate-500" /></Html>}>
          <Scene />
          <HumanoidAvatar isSpeaking={isSpeaking} animationState={animationState || defaultState} />
          <OrbitControls enablePan={false} minPolarAngle={Math.PI / 2.5} maxPolarAngle={Math.PI / 2} />
        </Suspense>
      </Canvas>
      
      <div className="absolute bottom-4 right-4 bg-white/80 dark:bg-black/50 p-2 rounded text-xs backdrop-blur-sm">
        Gemini Powered Avatar
      </div>
    </div>
  );
};
