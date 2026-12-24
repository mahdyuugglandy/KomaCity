import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
const schema=z.object({limit:z.number().int().min(1).max(25).default(10)});
export async function POST(request:Request){
 const secret=process.env.BRIDGE_SHARED_SECRET;if(!secret||secret.length<32)return NextResponse.json({ok:false,error:'Bridge is not configured.'},{status:503});
 const timestamp=request.headers.get('x-koma-timestamp')||'';const signature=request.headers.get('x-koma-signature')||'';const epoch=Number(timestamp);if(!Number.isFinite(epoch)||Math.abs(Date.now()-epoch)>60_000)return NextResponse.json({ok:false,error:'Expired request.'},{status:401});
 const raw=await request.text();const expected=createHmac('sha256',secret).update(`${timestamp}.${raw}`).digest('hex');if(!/^[a-f0-9]{64}$/i.test(signature)||!timingSafeEqual(Buffer.from(signature,'hex'),Buffer.from(expected,'hex')))return NextResponse.json({ok:false,error:'Invalid signature.'},{status:401});
 let input:unknown;try{input=JSON.parse(raw)}catch{return NextResponse.json({ok:false,error:'Invalid JSON.'},{status:400})}const parsed=schema.safeParse(input);if(!parsed.success)return NextResponse.json({ok:false,error:'Invalid request.'},{status:422});
 try{const jobs=await prisma.deliveryJob.findMany({where:{status:{in:['PENDING','FAILED']},attempts:{lt:5}},orderBy:{createdAt:'asc'},take:parsed.data.limit});if(jobs.length){await prisma.deliveryJob.updateMany({where:{id:{in:jobs.map(j=>j.id)}},data:{status:'PROCESSING',attempts:{increment:1},claimedAt:new Date(),lastError:null}})}return NextResponse.json({ok:true,jobs:jobs.map(j=>({id:j.id,username:j.username,productSlug:j.productSlug,quantity:j.quantity,attempt:j.attempts+1}))})}catch(error){console.error('delivery pull failed',error);return NextResponse.json({ok:false,error:'Delivery queue unavailable.'},{status:503})}
}
