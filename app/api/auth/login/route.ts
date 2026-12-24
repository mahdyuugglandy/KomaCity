import argon2 from 'argon2';
import { prisma } from '@/lib/prisma';
import { createSession } from '@/lib/session';
import { loginSchema } from '@/lib/validators';
import { jsonError } from '@/lib/http';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const parsed = loginSchema.safeParse(await request.json());
    if (!parsed.success) return jsonError('Enter your username or email and password.', 422);
    const identifier = parsed.data.identifier;
    const user = await prisma.user.findFirst({ where: { OR: [{ email: identifier.toLowerCase() }, { username: { equals: identifier, mode: 'insensitive' } }] } });
    if (!user || !(await argon2.verify(user.passwordHash, parsed.data.password))) return jsonError('Invalid credentials.', 401);
    if (user.status !== 'ACTIVE') return jsonError('This account is not active. Contact support.', 403);
    await createSession(user.id);
    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    return NextResponse.json({ ok: true, user: { id: user.id, username: user.username, role: user.role } });
  } catch (error) {
    console.error('login failed', error);
    return jsonError('Login is temporarily unavailable.', 503);
  }
}
