import { WebSocketServer, WebSocket } from 'ws';
import dotenv from 'dotenv';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Simple HTTP server to serve static files (so we don't need Live Server)
const server = http.createServer((req, res) => {
    let filePath = '.' + req.url;
    if (filePath === './') filePath = './index.html';

    const extname = path.extname(filePath);
    let contentType = 'text/html';
    switch (extname) {
        case '.js': contentType = 'text/javascript'; break;
        case '.css': contentType = 'text/css'; break;
        case '.json': contentType = 'application/json'; break;
        case '.png': contentType = 'image/png'; break;
        case '.jpg': contentType = 'image/jpg'; break;
        case '.wav': contentType = 'audio/wav'; break;
    }

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if(error.code == 'ENOENT'){
                res.writeHead(404);
                res.end('404 Not Found');
            } else {
                res.writeHead(500);
                res.end('Sorry, check with the site admin for error: '+error.code+' ..\n');
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
    console.log('Client connected to Relay');

    let deepgram = null;
    let apiKey = process.env.DEEPGRAM_API_KEY;

    // Log API Key status (masked)
    if (apiKey) {
        console.log(`API Key found: ${apiKey.substring(0, 5)}...`);
    } else {
        console.error('DEEPGRAM_API_KEY is missing from environment variables');
        ws.send(JSON.stringify({ type: 'error', message: 'Server missing API Key' }));
        return;
    }

    const setupDeepgram = () => {
        if (deepgram) return; // Already setup

        console.log(`Initializing Deepgram (Auto-detect format)`);
        
        try {
            // Remove specific encoding params so Deepgram detects WebM/Opus from MediaRecorder
            deepgram = new WebSocket(`wss://api.deepgram.com/v1/listen?smart_format=true&model=nova-2&filler_words=false&punctuate=true&endpointing=300`, {
                headers: {
                    Authorization: `Token ${apiKey}`
                }
            });

            deepgram.on('open', () => {
                console.log('Connected to Deepgram upstream');
                ws.send(JSON.stringify({ type: 'status', message: 'Connected to High-Speed STT Engine' }));
            });

            deepgram.on('message', (data) => {
                const received = JSON.parse(data.toString());
                const transcript = received.channel?.alternatives[0]?.transcript;
                
                if (transcript && transcript.trim().length > 0) {
                    console.log(`STT Success: "${transcript}"`);
                    const isFinal = received.is_final;
                    ws.send(JSON.stringify({
                        type: isFinal ? 'final' : 'partial',
                        text: transcript
                    }));
                }
            });

            deepgram.on('close', () => {
                console.log('Deepgram upstream disconnected');
                deepgram = null;
            });

            deepgram.on('error', (err) => {
                console.error('Deepgram upstream error:', err);
                ws.send(JSON.stringify({ type: 'error', message: 'STT Engine Error' }));
            });

        } catch (e) {
            console.error('Failed to create Deepgram socket', e);
        }
    };

    ws.on('message', (data, isBinary) => {
        if (isBinary) {
            // Audio data
            if (deepgram && deepgram.readyState === WebSocket.OPEN) {
                deepgram.send(data);
                // process.stdout.write('.'); // Dot for every packet (too noisy?)
            } else if (!deepgram) {
                // If we get audio before config, maybe default to 16k?
                // Or just wait.
                // console.warn('Received audio, but Deepgram not ready yet.');
            }
        } else {
            // Text data (Config or KeepAlive)
            try {
                const msg = JSON.parse(data.toString());
                console.log('Received message:', msg);
                if (msg.type === 'config') {
                    setupDeepgram();
                }
            } catch (e) {
                console.error('Error parsing config message:', e);
            }
        }
    });

    ws.on('close', () => {
        console.log('Client disconnected');
        if (deepgram) {
            deepgram.close();
            deepgram = null;
        }
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
