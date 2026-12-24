import { NextResponse } from 'next/server';
import { getMinecraftStatus } from '@/lib/server-status';

export const dynamic = 'force-dynamic';

export async function GET() {
  const status = await getMinecraftStatus();
  return NextResponse.json({ ok: true, status }, { headers: { 'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=15' } });
}
