import { GoogleGenerativeAI } from '@google/generative-ai';

export interface AnimationState {
  sentiment: 'neutral' | 'happy' | 'sad' | 'excited' | 'thinking';
  gesture: 'none' | 'wave' | 'thumbs_up' | 'point' | 'explain' | 'nod' | 'shake_head';
  intensity: number; // 0.0 to 1.0
}

export class GeminiMotionService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor(apiKey: string) {
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }

  async analyzeText(text: string): Promise<AnimationState> {
    try {
      if (!text || text.length < 2) return this.getDefaultState();

      const prompt = `
        Analyze the following spoken text and determine the speaker's likely emotional state and any specific physical gesture that would accompany it.
        
        Text: "${text}"
        
        Return ONLY a JSON object with these fields:
        - sentiment: "neutral", "happy", "sad", "excited", or "thinking"
        - gesture: "none", "wave" (for greetings), "thumbs_up" (for agreement/good), "point" (for direction/emphasis), "explain" (for long descriptions), "nod" (for yes), "shake_head" (for no)
        - intensity: a number between 0.0 and 1.0 representing how energetic the motion should be.

        Example: {"sentiment": "happy", "gesture": "wave", "intensity": 0.8}
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const jsonString = response.text().replace(/```json/g, '').replace(/```/g, '').trim();
      
      return JSON.parse(jsonString);
    } catch (error) {
      console.error('Gemini analysis failed:', error);
      return this.getDefaultState();
    }
  }

  private getDefaultState(): AnimationState {
    return {
      sentiment: 'neutral',
      gesture: 'none',
      intensity: 0.5
    };
  }
}
