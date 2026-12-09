import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '../../../../lib/prisma';
import { setAffiliateSession } from '../../../../lib/auth';
export async function POST(req){try{const {email,password}=z.object({email:z.string().email(),password:z.string().min(1)}).parse(await req.json());const affiliate=await db.affiliate.findUnique({where:{email:email.trim().toLowerCase()}});if(!affiliate||affiliate.status!=='ACTIVE'||!await bcrypt.compare(password,affiliate.passwordHash))return NextResponse.json({error:'ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।'},{status:401});await setAffiliateSession({affiliateId:affiliate.id,email:affiliate.email});return NextResponse.json({ok:true})}catch{return NextResponse.json({error:'লগইন করা যায়নি।'},{status:400})}}