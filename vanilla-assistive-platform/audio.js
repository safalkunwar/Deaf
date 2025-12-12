export class AudioController {
    constructor(visualizerCanvasId, onTranscription, onAnalysis) {
        this.canvas = document.getElementById(visualizerCanvasId);
        this.canvasCtx = this.canvas.getContext('2d');
        this.onTranscription = onTranscription;
        this.onAnalysis = onAnalysis;
        
        this.stream = null;
        this.mediaRecorder = null;
        this.socket = null;
        this.isRecording = false;
        this.analyser = null;
        this.audioContext = null;
        this.source = null;
    }

    async start() {
        if (this.isRecording) return;

        try {
            // Get Stream
            this.stream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                } 
            });
            
            // Connect Socket
            this.socket = new WebSocket('ws://localhost:3000');
            
            this.socket.onopen = () => {
                console.log('Connected to server');
                // Send Config (Just to trigger server init)
                this.socket.send(JSON.stringify({ type: 'config' }));
                
                document.getElementById('connectionStatus').classList.add('connected');
                document.getElementById('connectionStatus').textContent = 'Connected';
                
                // Start Recorder after socket is open
                this.startMediaRecorder();
            };

            this.socket.onmessage = (event) => {
                const data = JSON.parse(event.data);
                if (this.onTranscription) this.onTranscription(data);
            };

            this.socket.onclose = () => {
                console.log('Disconnected');
                document.getElementById('connectionStatus').classList.remove('connected');
                document.getElementById('connectionStatus').textContent = 'Disconnected';
                this.stop(); // Auto stop if disconnect
            };

            // Visual Setup
            this.setupVisualizer();

        } catch (err) {
            console.error('Error starting audio:', err);
            alert('Could not access microphone.');
        }
    }

    startMediaRecorder() {
        // Use MediaRecorder for robust streaming (WebM/Opus)
        // Send small chunks (250ms) for low latency
        this.mediaRecorder = new MediaRecorder(this.stream, { mimeType: 'audio/webm' });
        
        this.mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0 && this.socket && this.socket.readyState === WebSocket.OPEN) {
                this.socket.send(event.data);
            }
        };

        this.mediaRecorder.start(250); // Slice every 250ms
        this.isRecording = true;
    }

    setupVisualizer() {
        // Separate AudioContext just for visualization/analysis
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.audioContext.state === 'suspended') this.audioContext.resume();

        this.source = this.audioContext.createMediaStreamSource(this.stream);
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 256;
        this.source.connect(this.analyser);
        
        this.drawVisualizer();
    }

    stop() {
        if (!this.isRecording) return;
        
        this.isRecording = false;
        
        if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
            this.mediaRecorder.stop();
        }

        if (this.stream) this.stream.getTracks().forEach(track => track.stop());
        if (this.socket) this.socket.close();
        if (this.source) this.source.disconnect();
        
        // Clear Viz
        this.canvasCtx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawVisualizer() {
        if (!this.isRecording) return;
        requestAnimationFrame(() => this.drawVisualizer());

        const bufferLength = this.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        this.analyser.getByteFrequencyData(dataArray);

        // Analyze Volume
        let sum = 0;
        for(let i = 0; i < bufferLength; i++) {
            sum += dataArray[i];
        }
        const average = sum / bufferLength;
        const normalizedVol = average / 255;
        
        if (this.onAnalysis) {
            this.onAnalysis({ vol: normalizedVol });
        }

        // Draw Bars
        const width = this.canvas.width;
        const height = this.canvas.height;
        this.canvasCtx.clearRect(0, 0, width, height);
        
        const barWidth = (width / bufferLength) * 2.5;
        let barHeight;
        let x = 0;

        for(let i = 0; i < bufferLength; i++) {
            barHeight = dataArray[i] / 2;
            this.canvasCtx.fillStyle = `rgb(${barHeight + 100}, 50, 255)`;
            this.canvasCtx.fillRect(x, height - barHeight, barWidth, barHeight);
            x += barWidth + 1;
        }
    }
}
