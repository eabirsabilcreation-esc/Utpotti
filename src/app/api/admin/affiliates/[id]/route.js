import { NextResponse } from 'next/server';
import { z } from 'zod';
import { admin } from '../../../../../lib/auth';
import { db } from '../../../../../lib/prisma';
export async function PATCH(req,{params}){if(!await admin())return NextResponse.json({error:'অনুমতি নেই'},{status:401});try{const {id}=await params,{status}=z.object({status:z.enum(['ACTIVE','SUSPENDED'])}).parse(await req.json());const affiliate=await db.affiliate.update({where:{id},data:{status},select:{id:true,status:true}});return NextResponse.json({affiliate})}catch{return NextResponse.json({error:'Affiliate status update হয়নি।'},{status:400})}}