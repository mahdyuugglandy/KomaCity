import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const sortMap = {
  playtime: { playtimeSecs: 'desc' as const },
  kills: { kills: 'desc' as const },
  wins: { wins: 'desc' as const },
  richest: { money: 'desc' as const },
  active: { lastSeenAt: 'desc' as const }
};

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const category = (url.searchParams.get('category') || 'playtime') as keyof typeof sortMap;
    const page = Math.min(100, Math.max(1, Number(url.searchParams.get('page') || 1)));
    const q = url.searchParams.get('q')?.trim().slice(0, 30);
    const orderBy = sortMap[category] || sortMap.playtime;
    const where = { user: { status: 'ACTIVE' as const, ...(q ? { username: { contains: q, mode: 'insensitive' as const } } : {}) } };
    const [total, rows] = await Promise.all([
      prisma.playerStats.count({ where }),
      prisma.playerStats.findMany({ where, orderBy, skip: (page - 1) * 20, take: 20, include: { user: { select: { username: true, currentRank: true, minecraftUuid: true } } } })
    ]);
    return NextResponse.json({ ok: true, category, page, total, pages: Math.max(1, Math.ceil(total / 20)), players: rows.map((row) => ({ username: row.user.username, rank: row.user.currentRank, uuid: row.user.minecraftUuid, playtimeSecs: Number(row.playtimeSecs), kills: row.kills, deaths: row.deaths, wins: row.wins, money: Number(row.money), lastSeenAt: row.lastSeenAt })) });
  } catch (error) {
    console.error('leaderboard failed', error);
    return NextResponse.json({ ok: false, error: 'Leaderboard data is unavailable.' }, { status: 503 });
  }
}
