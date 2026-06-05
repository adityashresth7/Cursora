import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { text, tone } = await request.json();

    if (!text || text.trim().length === 0) {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Gemini API key not configured' },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = tone
      ? `Rewrite ONLY the text in a ${tone} tone. Return ONLY the rewritten text, nothing else:\n\n${text}`
      : `Improve ONLY the text. Return ONLY the improved text, nothing else:\n\n${text}`;

    const result = await model.generateContent(prompt);
    let rewrittenText = result.response.text();

    // Extract just the rewritten text by removing explanations
    const lines = rewrittenText.split('\n').map(line => line.trim()).filter(line => line);
    const cleanedText = lines
      .filter(line => !line.startsWith('*') && !line.startsWith('-') && !line.match(/^[\d.]+\s/))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    return NextResponse.json({ text: cleanedText || rewrittenText });
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    return NextResponse.json(
      { error: 'Failed to rewrite text. Please try again.' },
      { status: 500 }
    );
  }
}
