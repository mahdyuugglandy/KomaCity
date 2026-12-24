import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
const schema=z.object({jobId:z.string().min(1),status:z.enum(['DELIVERED','FAILED']),message:z.string().max(500).optional()});
export async function POST(request:Request){
 const secret=process.env.BRIDGE_SHARED_SECRET;if(!secret||secret.length<32)return NextResponse.json({ok:false,error:'Bridge is not configured.'},{status:503});
 const timestamp=request.headers.get('x-koma-timestamp')||'';const signature=request.headers.get('x-koma-signature')||'';const epoch=Number(timestamp);if(!Number.isFinite(epoch)||Math.abs(Date.now()-epoch)>60_000)return NextResponse.json({ok:false,error:'Expired request.'},{status:401});
 const raw=await request.text();const expected=createHmac('sha256',secret).update(`${timestamp}.${raw}`).digest('hex');if(!/^[a-f0-9]{64}$/i.test(signature)||!timingSafeEqual(Buffer.from(signature,'hex'),Buffer.from(expected,'hex')))return NextResponse.json({ok:false,error:'Invalid signature.'},{status:401});
 let input:unknown;try{input=JSON.parse(raw)}catch{return NextResponse.json({ok:false,error:'Invalid JSON.'},{status:400})}const parsed=schema.safeParse(input);if(!parsed.success)return NextResponse.json({ok:false,error:'Invalid acknowledgement.'},{status:422});
 const job=await prisma.deliveryJob.findFirst({where:{id:parsed.data.jobId,status:'PROCESSING'}});if(!job)return NextResponse.json({ok:false,error:'Delivery job is not in progress.'},{status:409});
 await prisma.deliveryJob.update({where:{id:job.id},data:{status:parsed.data.status==='DELIVERED'?'DELIVERED':'FAILED',deliveredAt:parsed.data.status==='DELIVERED'?new Date():null,lastError:parsed.data.status==='FAILED'?(parsed.data.message||'Delivery command failed.') : null}});
 return NextResponse.json({ok:true});
}
