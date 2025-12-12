'use client';

import React, { useEffect, useRef } from 'react';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mic, MicOff, AlertCircle } from 'lucide-react';

export const AudioCapture = () => {
  const { isRecording, startRecording, stopRecording, error, audioData } = useAudioRecorder();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Simple visualizer (placeholder for now)
  useEffect(() => {
    if (!isRecording) return;
    // In a real app, we'd connect an AudioContext here to visualize the stream
  }, [isRecording]);

  return (
    <Card className="w-full max-w-md mx-auto mt-8">
      <CardHeader>
        <CardTitle>Audio Capture</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        {error && (
          <div className="text-red-500 flex items-center gap-2">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        <div className="relative w-32 h-32 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
          {isRecording ? (
            <Mic size={48} className="text-red-500 animate-pulse" />
          ) : (
            <MicOff size={48} className="text-slate-400" />
          )}
        </div>

        <div className="flex gap-4">
          {!isRecording ? (
            <Button onClick={startRecording} variant="default">
              Start Recording
            </Button>
          ) : (
            <Button onClick={stopRecording} variant="destructive">
              Stop Recording
            </Button>
          )}
        </div>

        <div className="text-sm text-slate-500">
          Chunks captured: {audioData.length}
        </div>
      </CardContent>
    </Card>
  );
};
