import { NextResponse } from 'next/server';
import { createClient } from '@deepgram/sdk';

export async function GET() {
  const apiKey = process.env.DEEPGRAM_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'DEEPGRAM_API_KEY is not set' },
      { status: 500 }
    );
  }

  try {
    // For production, you should create temporary keys or use a proxy
    // For this demo, we'll just return the API key
    // IMPORTANT: In production, never expose your API key to the client
    return NextResponse.json({ key: apiKey });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to generate Deepgram credentials' },
      { status: 500 }
    );
  }
}
