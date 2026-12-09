import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { db } from '../../../../lib/prisma';
import { setAffiliateSession } from '../../../../lib/auth';
const inputSchema=z.object({name:z.string().trim().min(2).max(100),email:z.string().email().max(160),phone:z.string().trim().min(10).max(20).optional(),password:z.string().min(10).max(100)});
export async function POST(req){try{const v=inputSchema.parse(await req.json()),email=v.email.trim().toLowerCase();const code='UTP'+randomBytes(5).toString('hex').toUpperCase();const affiliate=await db.affiliate.create({data:{name:v.name,email,phone:v.phone||null,passwordHash:await bcrypt.hash(v.password,12),code}});await setAffiliateSession({affiliateId:affiliate.id,email:affiliate.email});return NextResponse.json({ok:true,affiliate:{name:affiliate.name,code:affiliate.code}},{status:201})}catch(e){if(e?.issues)return NextResponse.json({error:'তথ্যগুলো সঠিকভাবে পূরণ করুন।'},{status:400});if(e?.code==='P2002')return NextResponse.json({error:'এই ইমেইল দিয়ে ইতিমধ্যে অ্যাকাউন্ট আছে।'},{status:409});return NextResponse.json({error:'অ্যাকাউন্ট তৈরি করা যায়নি।'},{status:503})}}