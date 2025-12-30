import { NextRequest, NextResponse } from 'next/server';
import { FetchPasteResponse } from '@/lib/types';
import { getPaste, isPasteExpired, incrementViews } from '@/lib/utils';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const paste = await getPaste(id);

    if (!paste) {
      return NextResponse.json({ error: 'Paste not found' }, { status: 404 });
    }

    if (await isPasteExpired(paste)) {
      return NextResponse.json({ error: 'Paste not found' }, { status: 404 });
    }

    // Increment views
    await incrementViews(id);

    // Get updated paste after increment
    const updatedPaste = await getPaste(id);
    if (!updatedPaste) {
      return NextResponse.json({ error: 'Paste not found' }, { status: 404 });
    }

    const remaining_views = updatedPaste.max_views ? updatedPaste.max_views - updatedPaste.views_count : null;
    const expires_at = paste.ttl_seconds
      ? new Date(paste.created_at + paste.ttl_seconds * 1000).toISOString()
      : null;

    const response: FetchPasteResponse = {
      content: paste.content,
      remaining_views,
      expires_at,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching paste:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
