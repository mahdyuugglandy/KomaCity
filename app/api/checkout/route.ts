import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';
import { createProviderPayment } from '@/lib/payment';
import { jsonError } from '@/lib/http';
import { z } from 'zod';

const checkoutSchema = z.object({ items: z.array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(10) })).min(1).max(20), couponCode: z.string().trim().max(40).optional() });

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return jsonError('Log in before checking out.', 401);
  try {
    const parsed = checkoutSchema.safeParse(await request.json());
    if (!parsed.success) return jsonError('Invalid cart.', 422);
    const ids = [...new Set(parsed.data.items.map((item) => item.productId))];
    const products = await prisma.product.findMany({ where: { id: { in: ids }, isActive: true } });
    if (products.length !== ids.length) return jsonError('One or more products are unavailable.', 409);
    const byId = new Map(products.map((product) => [product.id, product]));
    const orderItems = parsed.data.items.map((item) => {
      const product = byId.get(item.productId)!;
      return { productId: product.id, productName: product.name, unitPriceMinor: product.priceMinor, quantity: item.quantity };
    });
    const currencies = new Set(products.map((p) => p.currency));
    if (currencies.size !== 1) return jsonError('Your cart contains products with different currencies.', 409);
    const subtotalMinor = orderItems.reduce((sum, item) => sum + item.unitPriceMinor * item.quantity, 0);
    let discountMinor = 0;
    let couponCode: string | undefined;
    if (parsed.data.couponCode) {
      const coupon = await prisma.coupon.findUnique({ where: { code: parsed.data.couponCode.toUpperCase() } });
      const now = new Date();
      if (!coupon || !coupon.isActive || (coupon.startsAt && coupon.startsAt > now) || (coupon.expiresAt && coupon.expiresAt < now) || (coupon.maxRedemptions !== null && coupon.redeemedCount >= coupon.maxRedemptions)) return jsonError('Coupon is invalid or expired.', 422);
      if (coupon.currency && coupon.currency !== [...currencies][0]) return jsonError('Coupon currency does not match your cart.', 422);
      discountMinor = coupon.percentOff ? Math.floor(subtotalMinor * coupon.percentOff / 100) : Math.min(subtotalMinor, coupon.amountOffMinor || 0);
      couponCode = coupon.code;
    }
    const orderNumber = `KOMA-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString('hex').toUpperCase()}`;
    const order = await prisma.order.create({ data: { orderNumber, userId: user.id, subtotalMinor, discountMinor, totalMinor: subtotalMinor - discountMinor, currency: [...currencies][0], couponCode, items: { create: orderItems } }, include: { items: true } });
    try {
      const payment = await createProviderPayment({ orderId: order.id, orderNumber, amountMinor: order.totalMinor, currency: order.currency, customerEmail: user.email, returnUrl: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/account?order=${orderNumber}` });
      await prisma.order.update({ where: { id: order.id }, data: { paymentUrl: payment.redirectUrl, providerReference: payment.providerReference } });
      return NextResponse.json({ ok: true, orderNumber, paymentUrl: payment.redirectUrl });
    } catch (error) {
      await prisma.order.update({ where: { id: order.id }, data: { status: 'CANCELLED' } });
      return jsonError(error instanceof Error ? error.message : 'Payment provider unavailable. No charge has been made.', 503);
    }
  } catch (error) {
    console.error('checkout failed', error);
    return jsonError('Checkout failed. Please try again.', 503);
  }
}
