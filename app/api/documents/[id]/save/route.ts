import { NextRequest, NextResponse } from 'next/server';
import { updateDocument } from '@/lib/documents';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { content } = await request.json();

    const doc = await updateDocument(id, content);

    if (!doc) {
      return NextResponse.json(
        { error: 'Document not found' },
        { status: 404 }
      );
    }

    console.log(`Document ${id} saved with content length: ${content?.length || 0}`);

    return NextResponse.json({
      id,
      content: doc.content,
      savedAt: doc.updatedAt.toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to save document' },
      { status: 500 }
    );
  }
}
