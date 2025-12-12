import { useState, useRef, useCallback } from 'react';
import RecordRTC, { StereoAudioRecorder } from 'recordrtc';

interface UseDeepgramTranscriptionReturn {
  isRecording: boolean;
  transcript: string;
  startTranscription: () => Promise<void>;
  stopTranscription: () => void;
  error: string | null;
}

export const useDeepgramTranscription = (): UseDeepgramTranscriptionReturn => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const socketRef = useRef<WebSocket | null>(null);
  const recorderRef = useRef<RecordRTC | null>(null);

  const startTranscription = useCallback(async () => {
    if (typeof window === 'undefined') return;
    
    try {
      setError(null);
      
      const response = await fetch('/api/deepgram/token');
      const data = await response.json();
      
      if (data.error) throw new Error(data.error);
      
      const key = data.key;
      
      // Connect to Deepgram
      const socket = new WebSocket('wss://api.deepgram.com/v1/listen?smart_format=true&model=nova-2', [
        'token',
        key,
      ]);
      socketRef.current = socket;

      socket.onopen = async () => {
        console.log('Deepgram WebSocket connected');
        
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        recorderRef.current = new RecordRTC(stream, {
          type: 'audio',
          mimeType: 'audio/webm',
          recorderType: StereoAudioRecorder,
          timeSlice: 250,
          desiredSampRate: 16000,
          numberOfAudioChannels: 1,
          ondataavailable: (blob) => {
            if (socket.readyState === WebSocket.OPEN) {
              socket.send(blob);
            }
          },
        });

        recorderRef.current.startRecording();
        setIsRecording(true);
      };

      socket.onmessage = (event) => {
        const message = JSON.parse(event.data);
        if (message.channel?.alternatives?.[0]?.transcript) {
          const text = message.channel.alternatives[0].transcript;
          if (text) {
             setTranscript((prev) => prev + ' ' + text);
          }
        }
      };

      socket.onerror = (event) => {
        console.error('Deepgram WS Error:', event);
        setError('Deepgram connection error');
      };

      socket.onclose = () => {
        setIsRecording(false);
      };

    } catch (err: any) {
      console.error('Error starting Deepgram:', err);
      setError(err.message);
    }
  }, []);

  const stopTranscription = useCallback(() => {
    if (recorderRef.current) {
      recorderRef.current.stopRecording(() => {});
    }
    if (socketRef.current) {
      socketRef.current.close();
    }
    setIsRecording(false);
  }, []);

  return {
    isRecording,
    transcript,
    startTranscription,
    stopTranscription,
    error,
  };
};
