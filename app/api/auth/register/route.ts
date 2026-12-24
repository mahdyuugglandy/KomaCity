import { NextResponse } from 'next/server';
import argon2 from 'argon2';
import { prisma } from '@/lib/prisma';
import { createSession } from '@/lib/session';
import { registerSchema } from '@/lib/validators';
import { jsonError } from '@/lib/http';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) return jsonError('Please check your details and try again.', 422, parsed.error.flatten().fieldErrors);
    const { username, email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase();
    const exists = await prisma.user.findFirst({ where: { OR: [{ username: { equals: username, mode: 'insensitive' } }, { email: normalizedEmail }] }, select: { id: true } });
    if (exists) return jsonError('That username or email is already registered.', 409);
    const passwordHash = await argon2.hash(password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
    const user = await prisma.user.create({ data: { username, email: normalizedEmail, passwordHash, stats: { create: {} } }, select: { id: true, username: true, email: true } });
    await createSession(user.id);
    return NextResponse.json({ ok: true, user }, { status: 201 });
  } catch (error) {
    console.error('register failed', error);
    return jsonError('Registration is temporarily unavailable. Please try again later.', 503);
  }
}
