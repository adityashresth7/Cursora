import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY not configured' }, { status: 500 });
    }

    const { context } = await req.json();

    if (!context) {
      return NextResponse.json({ error: 'Context is required' }, { status: 400 });
    }

    const prompt = `You are a smart AI autocomplete assistant.
Continue the following text naturally. Do not repeat the original text, just provide the continuation.
Keep it extremely concise, between 1 and 3 sentences or just finish the current sentence.
Do NOT use markdown formatting. Just output the raw text completing the thought.
If the text seems complete, just return a single appropriate continuation sentence.

Text to complete:
${context}`;

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();

    return NextResponse.json({ result: responseText });
  } catch (error) {
    console.error('AI Completion Error:', error);
    return NextResponse.json({ error: 'Failed to generate completion' }, { status: 500 });
  }
}
