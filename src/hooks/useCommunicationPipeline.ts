import { useState, useEffect, useCallback } from 'react';
import { useRealTimeTranscription } from './useRealTimeTranscription';
import { useDeepgramTranscription } from './useDeepgramTranscription';
import { motionService } from '@/lib/motion/motion-service';
import { AnimationState } from '@/lib/gemini-motion';

interface PipelineState {
  isRecording: boolean;
  isSpeaking: boolean;
  transcript: string;
  visualUrl: string | null;
  sttProvider: 'assemblyai' | 'deepgram';
  visualProvider: 'signapse' | 'signavatar';
  error: string | null;
  animationState: AnimationState;
}

export const useCommunicationPipeline = () => {
  const [state, setState] = useState<PipelineState>({
    isRecording: false,
    isSpeaking: false,
    transcript: '',
    visualUrl: null,
    sttProvider: 'assemblyai',
    visualProvider: 'signapse',
    error: null,
    animationState: { sentiment: 'neutral', gesture: 'none', intensity: 0.5 }
  });

  // STT Hooks
  const assemblyAI = useRealTimeTranscription();
  const deepgram = useDeepgramTranscription();

  // Prevent running on server
  const isBrowser = typeof window !== 'undefined';

  // Failover Logic for STT
  useEffect(() => {
    if (state.sttProvider === 'assemblyai' && assemblyAI.error) {
      console.warn('AssemblyAI failed, switching to Deepgram...');
      setState(prev => ({ ...prev, sttProvider: 'deepgram' }));
      assemblyAI.stopTranscription();
      deepgram.startTranscription();
    }
  }, [assemblyAI.error, state.sttProvider, assemblyAI, deepgram]);

  // Sync transcript from active provider
  useEffect(() => {
    if (state.sttProvider === 'assemblyai') {
      setState(prev => ({ ...prev, transcript: assemblyAI.transcript }));
    } else {
      setState(prev => ({ ...prev, transcript: deepgram.transcript }));
    }
  }, [assemblyAI.transcript, deepgram.transcript, state.sttProvider]);

  // Visual Generation (Mocked Trigger)
  useEffect(() => {
    if (!state.transcript) return;
    
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/visual/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            text: state.transcript.slice(-100),
            provider: state.visualProvider 
          }),
        });
        const data = await res.json();
        if (data.videoUrl) {
          setState(prev => ({ ...prev, visualUrl: data.videoUrl }));
        } else if (data.error && state.visualProvider === 'signapse') {
           console.warn('Signapse failed, switching to SignAvatar...');
           setState(prev => ({ ...prev, visualProvider: 'signavatar' }));
        }
      } catch (e) {
        console.error('Visual generation failed', e);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [state.transcript, state.visualProvider]);

  // Motion Generation (Gemini Powered)
  useEffect(() => {
    if (!state.transcript || !isBrowser) return;
    
    let isMounted = true;
    let timer: NodeJS.Timeout;

    const processMotion = async () => {
      // 1. Analyze text with Gemini
      try {
        const response = await fetch('/api/motion/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: state.transcript.slice(-100) }) // Analyze last chunk
        });
        
        const analysis: AnimationState = await response.json();
        
        if (isMounted) {
          console.log('Gemini Analysis:', analysis);
          setState(prev => ({ 
            ...prev, 
            isSpeaking: true,
            animationState: analysis
          }));
        }

        // Reset to neutral after a delay
        timer = setTimeout(() => {
          if (isMounted) {
            setState(prev => ({ 
              ...prev, 
              isSpeaking: false,
              animationState: { sentiment: 'neutral', gesture: 'none', intensity: 0.5 }
            }));
          }
        }, 3000); // Hold gesture for 3 seconds

      } catch (e) {
        console.error('Motion analysis failed', e);
      }
    };

    // Debounce analysis to avoid too many API calls
    const debounceTimer = setTimeout(processMotion, 1000);

    return () => {
        isMounted = false;
        clearTimeout(timer);
        clearTimeout(debounceTimer);
    };
  }, [state.transcript, isBrowser]);

  const start = useCallback(async () => {
    setState(prev => ({ ...prev, isRecording: true, error: null }));
    if (state.sttProvider === 'assemblyai') {
      await assemblyAI.startTranscription();
    } else {
      await deepgram.startTranscription();
    }
  }, [state.sttProvider, assemblyAI, deepgram]);

  const stop = useCallback(() => {
    setState(prev => ({ ...prev, isRecording: false, isSpeaking: false }));
    assemblyAI.stopTranscription();
    deepgram.stopTranscription();
  }, [assemblyAI, deepgram]);

  return {
    ...state,
    start,
    stop,
  };
};
