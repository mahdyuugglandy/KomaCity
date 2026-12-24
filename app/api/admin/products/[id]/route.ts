import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser, isAdmin } from '@/lib/session';
import { productSchema } from '@/lib/validators';
import { getClientIp, jsonError } from '@/lib/http';
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || !isAdmin(user.role)) return jsonError('Forbidden.', 403);
  const { id } = await context.params;
  const parsed = productSchema.partial().safeParse(await request.json());
  if (!parsed.success) return jsonError('Invalid product data.', 422, parsed.error.flatten().fieldErrors);
  try {
    const product = await prisma.product.update({ where: { id }, data: { ...parsed.data, ...(parsed.data.imageUrl !== undefined ? { imageUrl: parsed.data.imageUrl || null } : {}) } });
    await prisma.auditLog.create({ data: { actorId: user.id, action: 'PRODUCT_UPDATED', targetType: 'Product', targetId: id, ipAddress: getClientIp(request) } });
    return NextResponse.json({ ok: true, product });
  } catch { return jsonError('Product not found or update conflict.', 409); }
}
export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || !isAdmin(user.role)) return jsonError('Forbidden.', 403);
  const { id } = await context.params;
  try {
    const product = await prisma.product.update({ where: { id }, data: { isActive: false } });
    await prisma.auditLog.create({ data: { actorId: user.id, action: 'PRODUCT_ARCHIVED', targetType: 'Product', targetId: id, ipAddress: getClientIp(request) } });
    return NextResponse.json({ ok: true, product });
  } catch { return jsonError('Product not found.', 404); }
}
