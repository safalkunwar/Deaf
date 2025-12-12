export interface MotionData {
  type: 'idle' | 'talking' | 'signing';
  blendShapes?: Record<string, number>;
  duration?: number;
}

export class MotionService {
  // Mock PantoMatrix / Audio2Face integration
  async generateFromAudio(audioBlob: Blob): Promise<MotionData> {
    // In a real app, upload blob to python backend -> get animation data
    console.log('Generating motion from audio...', audioBlob.size);
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 200));
    
    return {
      type: 'talking',
      duration: 1000, // Mock duration
    };
  }

  // Mock SLMocapArchive retrieval
  async getSignClip(text: string): Promise<MotionData | null> {
    // Check if we have a high-confidence match in our dataset
    const mockDatabase = ['hello', 'thank you', 'welcome'];
    const normalized = text.toLowerCase().trim();
    
    if (mockDatabase.some(phrase => normalized.includes(phrase))) {
      console.log('Found sign clip for:', text);
      return {
        type: 'signing',
        duration: 2000,
      };
    }
    
    return null;
  }
}

export const motionService = new MotionService();
