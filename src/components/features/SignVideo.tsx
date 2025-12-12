'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

interface SignVideoProps {
  videoUrl: string | null;
  isLoading?: boolean;
}

export const SignVideo = ({ videoUrl, isLoading }: SignVideoProps) => {
  return (
    <Card className="aspect-video w-full bg-black overflow-hidden relative flex items-center justify-center">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
          <Loader2 className="text-white animate-spin" size={32} />
        </div>
      )}
      
      {videoUrl ? (
        <video 
          src={videoUrl} 
          autoPlay 
          loop // For demo purposes, loop the clip
          muted 
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="text-slate-500 flex flex-col items-center gap-2">
          <span className="text-4xl">👋</span>
          <p>Waiting for speech...</p>
        </div>
      )}
    </Card>
  );
};
