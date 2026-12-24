import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser, isAdmin } from '@/lib/session';
import { getClientIp, jsonError } from '@/lib/http';
import { z } from 'zod';
const schema = z.object({ serverHost: z.string().trim().min(3).max(253), serverPort: z.number().int().min(1).max(65535), serverVersion: z.string().trim().max(40).optional(), joinInstructions: z.string().trim().max(3000).optional() });
export async function GET() {
  const user = await getSessionUser();
  if (!user || !isAdmin(user.role)) return jsonError('Forbidden.', 403);
  const rows = await prisma.siteSetting.findMany({ where: { key: { in: ['serverHost', 'serverPort', 'serverVersion', 'joinInstructions'] } } });
  const settings = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  return NextResponse.json({ ok: true, settings });
}
export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user || !isAdmin(user.role)) return jsonError('Forbidden.', 403);
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return jsonError('Invalid settings.', 422, parsed.error.flatten().fieldErrors);
  const settings = parsed.data;
  await prisma.$transaction(Object.entries(settings).map(([key, value]) => prisma.siteSetting.upsert({ where: { key }, create: { key, value }, update: { value } })));
  await prisma.auditLog.create({ data: { actorId: user.id, action: 'SITE_SETTINGS_UPDATED', targetType: 'SiteSetting', metadata: settings, ipAddress: getClientIp(request) } });
  return NextResponse.json({ ok: true });
}
