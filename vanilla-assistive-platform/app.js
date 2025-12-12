import { AvatarController } from './avatar.js';
import { AudioController } from './audio.js';

class App {
    constructor() {
        this.chatArea = document.getElementById('chatArea');
        this.recordBtn = document.getElementById('recordBtn');
        this.volDisplay = document.getElementById('volDisplay');
        this.emoDisplay = document.getElementById('emoDisplay');
        
        // this.avatar = new AvatarController('avatarContainer'); // Disabled for text focus
        this.audio = new AudioController(
            'audioVisualizer',
            (data) => this.handleTranscription(data),
            (analysis) => this.handleAnalysis(analysis)
        );

        this.currentPartialMsg = null;
        
        this.init();
    }

    init() {
        this.recordBtn.addEventListener('click', () => this.toggleRecording());
    }

    showSystemMessage(text) {
        const msg = document.createElement('div');
        msg.className = 'message system';
        msg.textContent = text;
        this.chatArea.appendChild(msg);
        this.scrollToBottom();
    }

    async toggleRecording() {
        if (this.audio.isRecording) {
            this.audio.stop();
            this.recordBtn.classList.remove('recording');
            this.recordBtn.innerHTML = '<span class="icon">🎙️</span> Start Listening';
            this.showSystemMessage('Stopped listening.');
        } else {
            this.showSystemMessage('Initializing audio...');
            await this.audio.start();
            this.recordBtn.classList.add('recording');
            this.recordBtn.innerHTML = '<span class="icon">⏹️</span> Stop Listening';
            this.showSystemMessage(`Listening (Auto-Format)...`);
        }
    }

    handleTranscription(data) {
        if (data.type === 'partial') {
            this.showPartialText(data.text);
        } else if (data.type === 'final') {
            this.showFinalText(data.text);
            this.analyzeTextForGestures(data.text);
        } else if (data.type === 'error') {
            this.showSystemMessage(`Error: ${data.message}`);
        } else if (data.type === 'status') {
            this.showSystemMessage(`Status: ${data.message}`);
        }
    }

    showPartialText(text) {
        if (!this.currentPartialMsg) {
            this.currentPartialMsg = document.createElement('div');
            this.currentPartialMsg.className = 'message user partial';
            this.chatArea.appendChild(this.currentPartialMsg);
        }
        this.currentPartialMsg.textContent = text;
        this.scrollToBottom();
    }

    showFinalText(text) {
        if (this.currentPartialMsg) {
            this.currentPartialMsg.remove();
            this.currentPartialMsg = null;
        }
        
        const msg = document.createElement('div');
        msg.className = 'message user';
        msg.textContent = text;
        this.chatArea.appendChild(msg);
        this.scrollToBottom();
    }

    scrollToBottom() {
        this.chatArea.scrollTop = this.chatArea.scrollHeight;
    }

    handleAnalysis(analysis) {
        // Update Debug UI
        this.volDisplay.textContent = analysis.vol.toFixed(2);
        
        // Map Volume to Avatar Mouth/Head (Simple energy mapping)
        // Ideally we would map Visemes here if we had them, 
        // but for now we'll use head bob/slight random movement based on volume
        if (analysis.vol > 0.1) {
             // If volume is high, maybe make the character look "alive"
             // This is a proxy for lip sync since we don't have per-frame phonemes from this simple analyzer
             // Ideally the robot model has a 'Talk' animation or we can rotate the jaw bone.
             // RobotExpressive doesn't have a jaw bone easily accessible without traversing.
             // But we can trigger 'Walking' or 'Running' if we want action? No.
             // Let's just track energy.
        }
    }

    analyzeTextForGestures(text) {
        const lower = text.toLowerCase();
        
        let detectedEmotion = 'Neutral';

        if (lower.includes('hello') || lower.includes('hi')) {
            // this.avatar.triggerEmotion('greeting');
            detectedEmotion = 'Greeting';
        } else if (lower.includes('yes') || lower.includes('agree') || lower.includes('sure')) {
            // this.avatar.triggerEmotion('agree');
            detectedEmotion = 'Agreement';
        } else if (lower.includes('no') || lower.includes('not') || lower.includes('disagree')) {
            // this.avatar.triggerEmotion('disagree');
            detectedEmotion = 'Disagreement';
        } else if (lower.includes('thank')) {
            // this.avatar.triggerEmotion('thanks');
            detectedEmotion = 'Gratitude';
        } else if (lower.includes('happy') || lower.includes('great') || lower.includes('awesome')) {
            // this.avatar.triggerEmotion('happy');
            detectedEmotion = 'Happy';
        } else if (lower.includes('sad') || lower.includes('bad') || lower.includes('sorry')) {
            // this.avatar.triggerEmotion('sad');
            detectedEmotion = 'Sad';
        }

        this.emoDisplay.textContent = detectedEmotion;
    }
}

// Start App when DOM ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
