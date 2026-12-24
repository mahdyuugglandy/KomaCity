import { NextResponse } from 'next/server';
import argon2 from 'argon2';
import { prisma } from '@/lib/prisma';
import { getSessionUser, createSession } from '@/lib/session';
import { jsonError } from '@/lib/http';
import { z } from 'zod';
const schema=z.object({currentPassword:z.string().min(1).max(128),newPassword:z.string().min(12).max(128)});
export async function POST(request:Request){const sessionUser=await getSessionUser();if(!sessionUser)return jsonError('Authentication required.',401);const parsed=schema.safeParse(await request.json());if(!parsed.success)return jsonError('Your new password must contain at least 12 characters.',422);const user=await prisma.user.findUnique({where:{id:sessionUser.id},select:{id:true,passwordHash:true}});if(!user||!(await argon2.verify(user.passwordHash,parsed.data.currentPassword)))return jsonError('Current password is incorrect.',401);const passwordHash=await argon2.hash(parsed.data.newPassword,{type:argon2.argon2id,memoryCost:19456,timeCost:2,parallelism:1});await prisma.$transaction([prisma.user.update({where:{id:user.id},data:{passwordHash}}),prisma.session.deleteMany({where:{userId:user.id}})]);await createSession(user.id);return NextResponse.json({ok:true,message:'Password updated. Other sessions have been signed out.'});}
