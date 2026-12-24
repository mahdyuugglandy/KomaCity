import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser, isAdmin } from '@/lib/session';
import { jsonError } from '@/lib/http';
import { z } from 'zod';
const schema=z.object({slug:z.string().min(3).max(100).regex(/^[a-z0-9-]+$/),title:z.string().min(4).max(160),excerpt:z.string().min(10).max(300),body:z.string().min(20).max(30000),category:z.string().min(2).max(40),coverImage:z.url().optional().or(z.literal('')),status:z.enum(['DRAFT','PUBLISHED','ARCHIVED']).default('DRAFT')});
export async function GET(){const user=await getSessionUser();if(!user||!isAdmin(user.role))return jsonError('Forbidden.',403);const articles=await prisma.newsArticle.findMany({orderBy:{createdAt:'desc'},take:100});return NextResponse.json({ok:true,articles});}
export async function POST(request:Request){const user=await getSessionUser();if(!user||!isAdmin(user.role))return jsonError('Forbidden.',403);const parsed=schema.safeParse(await request.json());if(!parsed.success)return jsonError('Invalid article.',422,parsed.error.flatten().fieldErrors);try{const article=await prisma.newsArticle.create({data:{...parsed.data,coverImage:parsed.data.coverImage||null,authorId:user.id,publishedAt:parsed.data.status==='PUBLISHED'?new Date():null}});return NextResponse.json({ok:true,article},{status:201});}catch{return jsonError('Could not create article. Check that the slug is unique.',409);}}
