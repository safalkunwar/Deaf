import { NextResponse } from 'next/server';
import { AssemblyAI } from 'assemblyai';

export async function GET() {
  const apiKey = process.env.ASSEMBLYAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'ASSEMBLYAI_API_KEY is not set in environment variables' },
      { status: 500 }
    );
  }

  try {
    const client = new AssemblyAI({ apiKey });
    const token = await client.realtime.createTemporaryToken({ expires_in: 3600 });
    return NextResponse.json({ token });
  } catch (error) {
    console.error('Error generating token:', error);
    return NextResponse.json(
      { error: 'Failed to generate token' },
      { status: 500 }
    );
  }
}
