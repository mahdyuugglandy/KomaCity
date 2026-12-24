import { z } from 'zod';

export const registerSchema = z.object({
  username: z.string().trim().min(3).max(16).regex(/^[A-Za-z0-9_]+$/, 'Username may contain letters, numbers and underscores only.'),
  email: z.email().max(254),
  password: z.string().min(10).max(128),
  acceptedRules: z.literal(true)
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(3).max(254),
  password: z.string().min(1).max(128)
});

export const ticketSchema = z.object({
  subject: z.string().trim().min(6).max(120),
  category: z.enum(['ACCOUNT', 'PAYMENT', 'BUG', 'PLAYER_REPORT', 'OTHER']),
  message: z.string().trim().min(20).max(5000)
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(90).regex(/^[a-z0-9-]+$/),
  summary: z.string().trim().min(4).max(180),
  description: z.string().trim().min(10).max(10000),
  category: z.enum(['RANK', 'KEY', 'CRATE', 'COSMETIC', 'CAPE', 'PET', 'BUNDLE', 'SPECIAL']),
  rarity: z.enum(['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC']).default('COMMON'),
  priceMinor: z.number().int().positive().max(100000000),
  currency: z.string().length(3).default('USD'),
  imageUrl: z.url().optional().or(z.literal('')),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true)
});
