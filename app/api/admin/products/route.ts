import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser, isAdmin } from '@/lib/session';
import { productSchema } from '@/lib/validators';
import { getClientIp, jsonError } from '@/lib/http';

export async function GET() {
  const user = await getSessionUser();
  if (!user || !isAdmin(user.role)) return jsonError('Forbidden.', 403);
  const products = await prisma.product.findMany({ orderBy: [{ createdAt: 'desc' }], take: 200 });
  return NextResponse.json({ ok: true, products });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !isAdmin(user.role)) return jsonError('Forbidden.', 403);
  const parsed = productSchema.safeParse(await request.json());
  if (!parsed.success) return jsonError('Invalid product data.', 422, parsed.error.flatten().fieldErrors);
  try {
    const product = await prisma.product.create({ data: { ...parsed.data, imageUrl: parsed.data.imageUrl || null, currency: parsed.data.currency.toUpperCase() } });
    await prisma.auditLog.create({ data: { actorId: user.id, action: 'PRODUCT_CREATED', targetType: 'Product', targetId: product.id, ipAddress: getClientIp(request) } });
    return NextResponse.json({ ok: true, product }, { status: 201 });
  } catch (error) {
    console.error('product create failed', error);
    return jsonError('Could not create product. Check that its slug is unique.', 409);
  }
}
