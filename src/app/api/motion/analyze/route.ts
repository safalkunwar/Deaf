import { NextResponse } from 'next/server';
import { GeminiMotionService } from '@/lib/gemini-motion';

export async function POST(req: Request) {
  try {
    const { text } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      // Fallback for demo if no key
      return NextResponse.json({ 
        sentiment: 'neutral', 
        gesture: 'none', 
        intensity: 0.5,
        note: 'No API Key configured' 
      });
    }

    const service = new GeminiMotionService(apiKey);
    const analysis = await service.analyzeText(text);

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Motion analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze motion' },
      { status: 500 }
    );
  }
}
