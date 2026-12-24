import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser, isAdmin } from '@/lib/session';
import { getMinecraftStatus } from '@/lib/server-status';
export async function GET() {
  const user = await getSessionUser();
  if (!user || !isAdmin(user.role)) return NextResponse.json({ ok: false, error: 'Forbidden.' }, { status: 403 });
  try {
    const [users, orders, paid, openTickets, revenue, products, status] = await Promise.all([
      prisma.user.count(), prisma.order.count(), prisma.order.count({ where: { status: 'PAID' } }),
      prisma.supportTicket.count({ where: { status: { in: ['OPEN', 'IN_PROGRESS', 'WAITING'] } } }),
      prisma.order.aggregate({ where: { status: 'PAID' }, _sum: { totalMinor: true } }),
      prisma.product.count({ where: { isActive: true } }), getMinecraftStatus()
    ]);
    return NextResponse.json({ ok: true, metrics: { users, orders, paidOrders: paid, openTickets, revenueMinor: revenue._sum.totalMinor || 0, products }, server: status });
  } catch (error) {
    console.error('admin overview failed', error);
    return NextResponse.json({ ok: false, error: 'Admin data is unavailable.' }, { status: 503 });
  }
}
