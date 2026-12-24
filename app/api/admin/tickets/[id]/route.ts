import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser,isStaff } from '@/lib/session';
import { jsonError } from '@/lib/http';
import { z } from 'zod';
const schema=z.object({status:z.enum(['OPEN','IN_PROGRESS','WAITING','RESOLVED','CLOSED']).optional(),priority:z.enum(['LOW','NORMAL','HIGH','URGENT']).optional(),assigneeId:z.string().nullable().optional()});
export async function PATCH(request:Request,context:{params:Promise<{id:string}>}){const user=await getSessionUser();if(!user||!isStaff(user.role))return jsonError('Forbidden.',403);const {id}=await context.params;const parsed=schema.safeParse(await request.json());if(!parsed.success)return jsonError('Invalid ticket update.',422);try{const ticket=await prisma.supportTicket.update({where:{id},data:{...parsed.data,...(parsed.data.status==='CLOSED'||parsed.data.status==='RESOLVED'?{closedAt:new Date()}:parsed.data.status?{closedAt:null}:{})}});return NextResponse.json({ok:true,ticket});}catch{return jsonError('Ticket not found.',404);}}
