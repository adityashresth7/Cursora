import { NextRequest, NextResponse } from 'next/server';
import { createDocument, getAllDocuments, getDocumentByIdOrName, joinDocument } from '@/lib/documents';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search');
    const userId = searchParams.get('userId');

    if (search) {
      // Search by document name or ID
      const doc = await getDocumentByIdOrName(search);
      if (!doc) {
        return NextResponse.json(
          { error: 'Document not found' },
          { status: 404 }
        );
      }
      return NextResponse.json({
        ...doc,
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
      });
    }

    const rawDocs = await getAllDocuments(userId || undefined);
    const docs = rawDocs.map((doc: any) => ({
      ...doc,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    }));
    return NextResponse.json(docs);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch documents' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = body.name || body.title || '';
    const userId = body.userId;
    const joinId = body.joinId; // Used if they want to join an existing doc
    
    if (joinId && userId) {
      const success = await joinDocument(joinId, userId);
      if (!success) {
        return NextResponse.json(
          { error: 'Document not found' },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, id: joinId });
    }
    
    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: 'Document name is required' },
        { status: 400 }
      );
    }

    const doc = await createDocument(name, userId);
    return NextResponse.json({
      ...doc,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    }, { status: 201 });
  } catch (error) {
    console.error('Document creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create document' },
      { status: 500 }
    );
  }
}
