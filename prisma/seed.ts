import 'dotenv/config';
import argon2 from 'argon2';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is required.');
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const username = process.env.ADMIN_USERNAME || 'KOMAAdmin';
  if (!email || !password || password.length < 16) throw new Error('Set ADMIN_EMAIL and a unique ADMIN_PASSWORD of at least 16 characters before seeding.');
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (!existing) {
      const passwordHash = await argon2.hash(password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
      await prisma.user.create({ data: { username, email, passwordHash, role: 'OWNER', emailVerifiedAt: new Date(), stats: { create: {} } } });
      console.log(`Created KOMA owner account for ${email}.`);
    } else {
      await prisma.user.update({ where: { id: existing.id }, data: { role: 'OWNER', status: 'ACTIVE' } });
      console.log(`Promoted existing ${email} account to OWNER. Password was not changed.`);
    }
    const defaults: Record<string, unknown> = {
      serverHost: process.env.MINECRAFT_SERVER_HOST || 'play.komamc.net',
      serverPort: Number(process.env.MINECRAFT_SERVER_PORT || 25565),
      serverVersion: process.env.MINECRAFT_SERVER_VERSION || '',
      joinInstructions: 'Open Minecraft Java Edition → Multiplayer → Add Server → enter the KOMA server address.'
    };
    for (const [key, value] of Object.entries(defaults)) {
      await prisma.siteSetting.upsert({ where: { key }, create: { key, value: value as never }, update: {} });
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
