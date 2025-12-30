import { NextRequest, NextResponse } from 'next/server';
import { CreatePasteRequest, CreatePasteResponse, Paste } from '@/lib/types';
import { generateId, getBaseUrl, savePaste } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const body: CreatePasteRequest = await request.json();

    // Validate content
    if (!body.content || typeof body.content !== 'string' || body.content.trim() === '') {
      return NextResponse.json({ error: 'Content is required and must be a non-empty string' }, { status: 400 });
    }

    // Validate ttl_seconds
    if (body.ttl_seconds !== undefined && (typeof body.ttl_seconds !== 'number' || body.ttl_seconds < 1)) {
      return NextResponse.json({ error: 'ttl_seconds must be an integer >= 1' }, { status: 400 });
    }

    // Validate max_views
    if (body.max_views !== undefined && (typeof body.max_views !== 'number' || body.max_views < 1)) {
      return NextResponse.json({ error: 'max_views must be an integer >= 1' }, { status: 400 });
    }

    const id = generateId();
    const paste: Paste = {
      id,
      content: body.content.trim(),
      ttl_seconds: body.ttl_seconds || null,
      max_views: body.max_views || null,
      created_at: Date.now(),
      views_count: 0,
    };

    await savePaste(paste);

    const url = `${getBaseUrl()}/p/${id}`;
    const response: CreatePasteResponse = { id, url };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Error creating paste:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
