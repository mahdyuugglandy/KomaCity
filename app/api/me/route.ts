import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Authentication required.' }, { status: 401 });
  const [stats, ordersCount, ticketsCount] = await Promise.all([
    prisma.playerStats.findUnique({ where: { userId: user.id } }),
    prisma.order.count({ where: { userId: user.id } }),
    prisma.supportTicket.count({ where: { userId: user.id } })
  ]);
  return NextResponse.json({ ok: true, user, stats: stats ? { ...stats, playtimeSecs: Number(stats.playtimeSecs), money: Number(stats.money) } : null, ordersCount, ticketsCount });
}
