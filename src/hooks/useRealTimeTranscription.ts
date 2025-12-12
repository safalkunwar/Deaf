import { useState, useRef, useCallback, useEffect } from 'react';
import RecordRTC, { StereoAudioRecorder } from 'recordrtc';

interface UseRealTimeTranscriptionReturn {
  isRecording: boolean;
  transcript: string;
  partialTranscript: string;
  startTranscription: () => Promise<void>;
  stopTranscription: () => void;
  error: string | null;
}

export const useRealTimeTranscription = (): UseRealTimeTranscriptionReturn => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [partialTranscript, setPartialTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const socketRef = useRef<WebSocket | null>(null);
  const recorderRef = useRef<RecordRTC | null>(null);

  const startTranscription = useCallback(async () => {
    if (typeof window === 'undefined') return;
    
    try {
      setError(null);
      
      // 1. Get Token
      const response = await fetch('/api/token');
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      const token = data.token;

      // 2. Connect WebSocket
      const socket = new WebSocket(`wss://api.assemblyai.com/v2/realtime/ws?sample_rate=16000&token=${token}`);
      socketRef.current = socket;

      socket.onopen = async () => {
        console.log('AssemblyAI WebSocket connected');
        
        // 3. Start Recording
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        recorderRef.current = new RecordRTC(stream, {
          type: 'audio',
          mimeType: 'audio/webm;codecs=pcm', // or audio/wav
          recorderType: StereoAudioRecorder,
          timeSlice: 250, // 250ms chunks
          desiredSampRate: 16000,
          numberOfAudioChannels: 1,
          bufferSize: 4096,
          audioBitsPerSecond: 128000,
          ondataavailable: (blob) => {
            if (socket.readyState === WebSocket.OPEN) {
              blob.arrayBuffer().then((buffer) => {
                // Convert to base64 and send
                const base64 = btoa(
                  new Uint8Array(buffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
                );
                socket.send(JSON.stringify({ audio_data: base64 }));
              });
            }
          },
        });

        recorderRef.current.startRecording();
        setIsRecording(true);
      };

      socket.onmessage = (event) => {
        const message = JSON.parse(event.data);
        
        if (message.message_type === 'FinalTranscript') {
          setTranscript((prev) => prev + ' ' + message.text);
          setPartialTranscript('');
        } else if (message.message_type === 'PartialTranscript') {
          setPartialTranscript(message.text);
        } else if (message.error) {
          console.error('AssemblyAI Error:', message.error);
          setError(message.error);
        }
      };

      socket.onerror = (event) => {
        console.error('WebSocket error:', event);
        setError('WebSocket connection error');
      };

      socket.onclose = () => {
        console.log('WebSocket closed');
        setIsRecording(false);
      };

    } catch (err: any) {
      console.error('Error starting transcription:', err);
      setError(err.message || 'Failed to start transcription');
    }
  }, []);

  const stopTranscription = useCallback(() => {
    if (recorderRef.current) {
      recorderRef.current.stopRecording(() => {
        // Optional: do something with final blob
      });
    }
    if (socketRef.current) {
      socketRef.current.send(JSON.stringify({ terminate_session: true }));
      socketRef.current.close();
    }
    setIsRecording(false);
  }, []);

  return {
    isRecording,
    transcript,
    partialTranscript,
    startTranscription,
    stopTranscription,
    error,
  };
};
