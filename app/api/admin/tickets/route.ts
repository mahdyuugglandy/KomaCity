import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser,isAdmin,isStaff } from '@/lib/session';
import { jsonError } from '@/lib/http';
export async function GET(){const user=await getSessionUser();if(!user||(!isAdmin(user.role)&&!isStaff(user.role)))return jsonError('Forbidden.',403);const tickets=await prisma.supportTicket.findMany({include:{user:{select:{username:true,email:true}},assignee:{select:{username:true}},_count:{select:{messages:true}}},orderBy:[{priority:'desc'},{updatedAt:'desc'}],take:200});return NextResponse.json({ok:true,tickets});}
