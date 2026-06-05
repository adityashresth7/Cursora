import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { PresenceModel } from '@/lib/models/Presence';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDatabase();
    const docId = params.id;

    // Fetch presence of users active in the last 2 hours
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const presences = await PresenceModel.find({ 
      docId, 
      lastActive: { $gte: twoHoursAgo } 
    }).sort({ lastActive: -1 });

    return NextResponse.json(presences);
  } catch (error) {
    console.error('Failed to get presence:', error);
    return NextResponse.json({ error: 'Failed to fetch presence' }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDatabase();
    const docId = params.id;
    const body = await req.json();
    const { userId, userName, color, status } = body;

    if (!userId || !userName) {
      return NextResponse.json({ error: 'Missing userId or userName' }, { status: 400 });
    }

    const presence = await PresenceModel.findOneAndUpdate(
      { docId, userId },
      {
        $set: {
          userName,
          color,
          status,
          lastActive: new Date()
        }
      },
      { upsert: true, new: true }
    );

    return NextResponse.json(presence);
  } catch (error) {
    console.error('Failed to update presence:', error);
    return NextResponse.json({ error: 'Failed to update presence' }, { status: 500 });
  }
}
