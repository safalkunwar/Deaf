export interface AudioChunk {
  data: Blob;
  timestamp: number;
}

export interface Transcript {
  text: string;
  confidence: number;
  isFinal: boolean;
  language: string;
  timestamp: number;
}

export interface VisualOutput {
  videoUrl?: string;
  avatarAnimationId?: string;
  timestamp: number;
  status: 'processing' | 'ready' | 'error';
}

export interface Session {
  id: string;
  startTime: number;
  endTime?: number;
  sttProvider: 'assemblyai' | 'deepgram' | 'amazon';
  visualProvider: 'signapse' | 'signavatar';
  language: string;
}

export interface ProviderStatus {
  name: string;
  status: 'online' | 'degraded' | 'offline';
  latency: number;
}
