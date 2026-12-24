import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';
import { ticketSchema } from '@/lib/validators';
import { jsonError } from '@/lib/http';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return jsonError('Log in to view your tickets.', 401);
  const tickets = await prisma.supportTicket.findMany({ where: { userId: user.id }, include: { messages: { orderBy: { createdAt: 'asc' }, select: { id: true, body: true, createdAt: true, author: { select: { username: true, role: true } } } } }, orderBy: { updatedAt: 'desc' }, take: 40 });
  return NextResponse.json({ ok: true, tickets });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return jsonError('Log in to create a ticket.', 401);
  try {
    const parsed = ticketSchema.safeParse(await request.json());
    if (!parsed.success) return jsonError('Check your ticket details.', 422, parsed.error.flatten().fieldErrors);
    const lastDay = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recent = await prisma.supportTicket.count({ where: { userId: user.id, createdAt: { gte: lastDay } } });
    if (recent >= 8) return jsonError('Ticket limit reached. Please wait before opening another request.', 429);
    const ticket = await prisma.supportTicket.create({
      data: {
        ticketNo: `KM-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString('hex').toUpperCase()}`,
        userId: user.id, subject: parsed.data.subject, category: parsed.data.category,
        messages: { create: { authorId: user.id, body: parsed.data.message } }
      }, select: { id: true, ticketNo: true, subject: true, status: true, createdAt: true }
    });
    return NextResponse.json({ ok: true, ticket }, { status: 201 });
  } catch (error) {
    console.error('ticket create failed', error);
    return jsonError('Could not create ticket right now.', 503);
  }
}
