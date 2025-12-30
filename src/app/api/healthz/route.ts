import { NextResponse } from 'next/server';

export async function GET() {
  // Simple health check - always return ok for now
  // In production, you could check database connectivity
  return NextResponse.json({ ok: true });
}
