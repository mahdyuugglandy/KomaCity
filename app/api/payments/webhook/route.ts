import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const schema = z.object({
  eventId: z.string().min(8).max(160),
  orderNumber: z.string().min(6).max(80),
  providerReference: z.string().min(2).max(180),
  amountMinor: z.number().int().nonnegative(),
  currency: z.string().length(3),
  status: z.enum(['paid', 'failed', 'refunded'])
});

function validSignature(provided: string, expected: string) {
  if (!/^[a-f0-9]{64}$/i.test(provided)) return false;
  return timingSafeEqual(Buffer.from(provided, 'hex'), Buffer.from(expected, 'hex'));
}

export async function POST(request: Request) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret || secret.length < 32) return NextResponse.json({ ok: false, error: 'Payment webhook is not configured.' }, { status: 503 });
  const timestamp = request.headers.get('x-koma-payment-timestamp') || '';
  const signature = request.headers.get('x-koma-payment-signature') || '';
  const epoch = Number(timestamp);
  if (!Number.isFinite(epoch) || Math.abs(Date.now() - epoch) > 5 * 60_000) return NextResponse.json({ ok: false, error: 'Expired webhook request.' }, { status: 401 });
  const raw = await request.text();
  const expected = createHmac('sha256', secret).update(`${timestamp}.${raw}`).digest('hex');
  if (!validSignature(signature, expected)) return NextResponse.json({ ok: false, error: 'Invalid webhook signature.' }, { status: 401 });
  let rawData: unknown;
  try { rawData = JSON.parse(raw); } catch { return NextResponse.json({ ok: false, error: 'Invalid JSON.' }, { status: 400 }); }
  const parsed = schema.safeParse(rawData);
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'Invalid payment event.' }, { status: 422 });
  const event = parsed.data;
  try {
    const duplicate = await prisma.paymentWebhookEvent.findUnique({ where: { eventId: event.eventId } });
    if (duplicate) return NextResponse.json({ ok: true, duplicate: true });
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { orderNumber: event.orderNumber }, include: { user: { select: { username: true } }, items: { include: { product: { select: { slug: true } } } } } });
      if (!order) throw new Error('Unknown order number.');
      if (order.totalMinor !== event.amountMinor || order.currency.toUpperCase() !== event.currency.toUpperCase()) throw new Error('Payment amount or currency mismatch.');
      if (event.status === 'paid' && order.status === 'PENDING') {
        await tx.order.update({ where: { id: order.id }, data: { status: 'PAID', paidAt: new Date(), providerReference: event.providerReference } });
        await tx.inventoryItem.createMany({ data: order.items.map((item) => ({ userId: order.userId, productId: item.productId, quantity: item.quantity, sourceOrder: order.id })), skipDuplicates: true });
        await tx.deliveryJob.createMany({ data: order.items.map((item) => ({ orderId: order.id, orderItemId: item.id, username: order.user.username, productSlug: item.product.slug, quantity: item.quantity })), skipDuplicates: true });
      } else if (event.status === 'failed' && order.status === 'PENDING') {
        await tx.order.update({ where: { id: order.id }, data: { status: 'FAILED', providerReference: event.providerReference } });
      } else if (event.status === 'refunded' && order.status === 'PAID') {
        await tx.order.update({ where: { id: order.id }, data: { status: 'REFUNDED', providerReference: event.providerReference } });
        await tx.deliveryJob.updateMany({ where: { orderId: order.id, status: { in: ['PENDING', 'FAILED'] } }, data: { status: 'FAILED', lastError: 'Order refunded; manual inventory review required.' } });
      } else if (order.status !== 'PAID' && order.status !== 'FAILED' && order.status !== 'REFUNDED') {
        throw new Error(`Unexpected order state: ${order.status}`);
      }
      await tx.paymentWebhookEvent.create({ data: { eventId: event.eventId, providerReference: event.providerReference } });
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') return NextResponse.json({ ok: true, duplicate: true });
    console.error('payment webhook rejected', error);
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : 'Webhook processing failed.' }, { status: 409 });
  }
}
