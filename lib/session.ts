import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import type { User, UserRole } from '@prisma/client';

const cookieName = process.env.SESSION_COOKIE_NAME || 'koma_session';
const sessionTtlMs = 1000 * 60 * 60 * 24 * 14;

type SafeUser = Pick<User, 'id' | 'username' | 'email' | 'role' | 'status' | 'minecraftUuid' | 'currentRank' | 'createdAt'>;

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + sessionTtlMs);
  await prisma.session.create({ data: { tokenHash: hashToken(token), userId, expiresAt } });
  const jar = await cookies();
  jar.set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  jar.delete(cookieName);
}

export async function getSessionUser(): Promise<SafeUser | null> {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true }
  });
  if (!session || session.expiresAt <= new Date() || session.user.status !== 'ACTIVE') {
    if (session) await prisma.session.delete({ where: { id: session.id } });
    jar.delete(cookieName);
    return null;
  }
  return {
    id: session.user.id,
    username: session.user.username,
    email: session.user.email,
    role: session.user.role,
    status: session.user.status,
    minecraftUuid: session.user.minecraftUuid,
    currentRank: session.user.currentRank,
    createdAt: session.user.createdAt
  };
}

const staffRoles: UserRole[] = ['HELPER', 'MODERATOR', 'ADMIN', 'OWNER'];
const adminRoles: UserRole[] = ['ADMIN', 'OWNER'];
export const isStaff = (role: UserRole) => staffRoles.includes(role);
export const isAdmin = (role: UserRole) => adminRoles.includes(role);
