import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const payloadSchema = z.object({
  eventId: z.string().min(8).max(100),
  eventType: z.enum(['PLAYER_SYNC', 'PLAYER_JOIN', 'PLAYER_QUIT', 'RANK_UPDATE']),
  player: z.object({ username: z.string().min(3).max(16), uuid: z.string().regex(/^[0-9a-fA-F-]{32,36}$/).optional(), rank: z.string().max(40).optional(), playtimeSecs: z.number().int().nonnegative().optional(), kills: z.number().int().nonnegative().optional(), deaths: z.number().int().nonnegative().optional(), wins: z.number().int().nonnegative().optional(), money: z.number().int().nonnegative().optional(), online: z.boolean().optional() }).optional(),
  server: z.object({ online: z.number().int().nonnegative().optional(), max: z.number().int().positive().optional(), version: z.string().max(40).optional() }).optional()
});

function safeEqualHex(a: string, b: string) {
  if (!/^[a-f0-9]+$/i.test(a) || !/^[a-f0-9]+$/i.test(b) || a.length !== b.length) return false;
  return timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}

export async function POST(request: Request) {
  const secret = process.env.BRIDGE_SHARED_SECRET;
  if (!secret || secret.length < 32) return NextResponse.json({ ok: false, error: 'Bridge is not configured.' }, { status: 503 });
  const timestamp = request.headers.get('x-koma-timestamp') || '';
  const signature = request.headers.get('x-koma-signature') || '';
  const epoch = Number(timestamp);
  if (!Number.isFinite(epoch) || Math.abs(Date.now() - epoch) > 60_000) return NextResponse.json({ ok: false, error: 'Expired request.' }, { status: 401 });
  const raw = await request.text();
  const expected = createHmac('sha256', secret).update(`${timestamp}.${raw}`).digest('hex');
  if (!safeEqualHex(signature, expected)) return NextResponse.json({ ok: false, error: 'Invalid signature.' }, { status: 401 });
  let json: unknown;
  try { json = JSON.parse(raw); } catch { return NextResponse.json({ ok: false, error: 'Invalid JSON.' }, { status: 400 }); }
  const parsed = payloadSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'Invalid payload.' }, { status: 422 });
  const payload = parsed.data;
  try {
    const previous = await prisma.bridgeEvent.findUnique({ where: { eventKey: payload.eventId } });
    if (previous) return NextResponse.json({ ok: true, duplicate: true });
    if (payload.player) {
      const { player } = payload;
      const user = await prisma.user.findFirst({ where: { OR: [ ...(player.uuid ? [{ minecraftUuid: player.uuid.replaceAll('-', '').toLowerCase() }] : []), { username: { equals: player.username, mode: 'insensitive' } } ] } });
      if (user) {
        await prisma.$transaction(async (tx) => {
          if (player.rank && payload.eventType === 'RANK_UPDATE') await tx.user.update({ where: { id: user.id }, data: { currentRank: player.rank } });
          await tx.playerStats.upsert({ where: { userId: user.id }, create: { userId: user.id, playtimeSecs: BigInt(player.playtimeSecs ?? 0), kills: player.kills ?? 0, deaths: player.deaths ?? 0, wins: player.wins ?? 0, money: BigInt(player.money ?? 0), lastSeenAt: new Date() }, update: {
            ...(player.playtimeSecs !== undefined ? { playtimeSecs: BigInt(player.playtimeSecs) } : {}),
            ...(player.kills !== undefined ? { kills: player.kills } : {}), ...(player.deaths !== undefined ? { deaths: player.deaths } : {}),
            ...(player.wins !== undefined ? { wins: player.wins } : {}), ...(player.money !== undefined ? { money: BigInt(player.money) } : {}),
            ...(player.online === false ? { lastSeenAt: new Date() } : {})
          } });
          if (player.uuid && !user.minecraftUuid) await tx.user.update({ where: { id: user.id }, data: { minecraftUuid: player.uuid.replaceAll('-', '').toLowerCase() } });
        });
      }
    }
    await prisma.bridgeEvent.create({ data: { eventKey: payload.eventId, eventType: payload.eventType, payload: payload as object } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('bridge sync failed', error);
    return NextResponse.json({ ok: false, error: 'Bridge sync failed.' }, { status: 503 });
  }
}
