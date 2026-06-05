import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Assume API key might be in process.env.GEMINI_API_KEY
// Fallback if missing? Let's just pass the env variable.
export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY not configured' }, { status: 500 });
    }

    const { text, mode } = await req.json();

    if (!text || !mode) {
      return NextResponse.json({ error: 'Text and mode are required' }, { status: 400 });
    }

    let prompt = '';
    switch (mode) {
      case 'Make Professional':
        prompt = `Rewrite the following text to sound more professional and formal, keeping the same meaning without adding markdown formatting:\n\n${text}`;
        break;
      case 'Make Shorter':
        prompt = `Rewrite the following text to be more concise and shorter, keeping the same core meaning without adding markdown formatting:\n\n${text}`;
        break;
      case 'Simplify':
        prompt = `Rewrite the following text so it is simpler and easier to understand for a general audience, without adding markdown formatting:\n\n${text}`;
        break;
      case 'Make Creative':
        prompt = `Rewrite the following text to sound more creative, engaging, and expressive, without adding markdown formatting:\n\n${text}`;
        break;
      default:
        return NextResponse.json({ error: 'Invalid mode' }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();

    return NextResponse.json({ result: responseText });
  } catch (error) {
    console.error('AI Rewrite Error:', error);
    return NextResponse.json({ error: 'Failed to rewrite text' }, { status: 500 });
  }
}
