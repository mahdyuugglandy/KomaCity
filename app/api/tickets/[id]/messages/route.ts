import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';
import { jsonError } from '@/lib/http';
import { z } from 'zod';
const schema = z.object({ body: z.string().trim().min(2).max(5000) });
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return jsonError('Authentication required.', 401);
  const { id } = await context.params;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return jsonError('Message must contain between 2 and 5000 characters.', 422);
  const ticket = await prisma.supportTicket.findUnique({ where: { id }, select: { id: true, userId: true, status: true } });
  if (!ticket || (ticket.userId !== user.id && !['HELPER', 'MODERATOR', 'ADMIN', 'OWNER'].includes(user.role))) return jsonError('Ticket not found.', 404);
  if (['CLOSED', 'RESOLVED'].includes(ticket.status)) return jsonError('This ticket is closed. Reopen it through support if needed.', 409);
  const message = await prisma.ticketMessage.create({ data: { ticketId: id, authorId: user.id, body: parsed.data.body } });
  await prisma.supportTicket.update({ where: { id }, data: { status: ['HELPER', 'MODERATOR', 'ADMIN', 'OWNER'].includes(user.role) ? 'IN_PROGRESS' : 'WAITING' } });
  return NextResponse.json({ ok: true, message: { id: message.id, body: message.body, createdAt: message.createdAt } }, { status: 201 });
}
