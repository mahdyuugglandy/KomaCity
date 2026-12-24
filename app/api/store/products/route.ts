import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const category = url.searchParams.get('category');
    const q = url.searchParams.get('q')?.trim().slice(0, 60);
    const products = await prisma.product.findMany({
      where: { isActive: true, ...(category ? { category: category as never } : {}), ...(q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { summary: { contains: q, mode: 'insensitive' } }] } : {}) },
      select: { id: true, slug: true, name: true, summary: true, description: true, category: true, rarity: true, priceMinor: true, compareAtMinor: true, currency: true, imageUrl: true, featured: true },
      orderBy: [{ featured: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }], take: 60
    });
    return NextResponse.json({ ok: true, products });
  } catch (error) {
    console.error('products query failed', error);
    return NextResponse.json({ ok: false, error: 'Store catalog is unavailable.' }, { status: 503 });
  }
}
