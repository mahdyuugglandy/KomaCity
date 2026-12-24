import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Authentication required.' }, { status: 401 });
  const orders = await prisma.order.findMany({ where: { userId: user.id }, include: { items: { select: { productName: true, quantity: true, unitPriceMinor: true } } }, orderBy: { createdAt: 'desc' }, take: 50 });
  return NextResponse.json({ ok: true, orders });
}
