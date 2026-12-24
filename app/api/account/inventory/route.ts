import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Authentication required.' }, { status: 401 });
  const items = await prisma.inventoryItem.findMany({ where: { userId: user.id }, include: { product: { select: { name: true, category: true, rarity: true, imageUrl: true } } }, orderBy: { grantedAt: 'desc' }, take: 100 });
  return NextResponse.json({ ok: true, items });
}
