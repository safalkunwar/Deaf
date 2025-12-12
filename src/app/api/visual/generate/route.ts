import { NextResponse } from 'next/server';
import { signapse, signavatar, VisualGenerationRequest } from '@/lib/visual-service';

export async function POST(request: Request) {
  try {
    const body: VisualGenerationRequest = await request.json();
    const { text, provider } = body;

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    let result;
    if (provider === 'signapse') {
      result = await signapse.generate(text);
    } else {
      result = await signavatar.generate(text);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Visual generation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
