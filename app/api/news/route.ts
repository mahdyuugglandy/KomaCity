import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
export async function GET() {
  try {
    const articles = await prisma.newsArticle.findMany({ where: { status: 'PUBLISHED', publishedAt: { lte: new Date() } }, orderBy: { publishedAt: 'desc' }, take: 30, select: { slug: true, title: true, excerpt: true, coverImage: true, category: true, publishedAt: true, author: { select: { username: true } } } });
    return NextResponse.json({ ok: true, articles });
  } catch (error) {
    console.error('news failed', error);
    return NextResponse.json({ ok: false, error: 'News is unavailable.' }, { status: 503 });
  }
}
