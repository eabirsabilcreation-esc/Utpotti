import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { admin } from '../../../../lib/auth';
import { db } from '../../../../lib/prisma';

export async function GET(){
 const session=await admin();if(!session||session.role!=='SUPER_ADMIN')return NextResponse.json({error:'শুধু Supreme Admin এই কাজ করতে পারবেন।'},{status:403});
 try{return NextResponse.json({admins:await db.user.findMany({where:{role:{in:['ADMIN','SUPER_ADMIN']}},select:{id:true,name:true,email:true,role:true,createdAt:true},orderBy:{createdAt:'asc'}})})}catch{return NextResponse.json({error:'Admin list পাওয়া যায়নি।'},{status:503})}
}
export async function POST(req){
 const session=await admin();if(!session||session.role!=='SUPER_ADMIN')return NextResponse.json({error:'শুধু Supreme Admin এই কাজ করতে পারবেন।'},{status:403});
 try{
  const v=z.object({name:z.string().trim().min(2).max(100),email:z.string().email().max(160),password:z.string().min(12).max(100)}).parse(await req.json());
  const email=v.email.trim().toLowerCase();
  if(email===process.env.ADMIN_EMAIL?.trim().toLowerCase())return NextResponse.json({error:'Supreme Admin email আলাদা সংরক্ষিত।'},{status:409});
  const user=await db.user.create({data:{name:v.name,email,passwordHash:await bcrypt.hash(v.password,12),role:'ADMIN'},select:{id:true,name:true,email:true,role:true,createdAt:true}});
  return NextResponse.json({admin:user},{status:201});
 }catch(e){if(e?.code==='P2002')return NextResponse.json({error:'এই ইমেইল আগে থেকেই ব্যবহৃত।'},{status:409});return NextResponse.json({error:'Admin তৈরি করা যায়নি।'},{status:400})}
}
export async function DELETE(req){
 const session=await admin();if(!session||session.role!=='SUPER_ADMIN')return NextResponse.json({error:'শুধু Supreme Admin এই কাজ করতে পারবেন।'},{status:403});
 try{
  const {id}=z.object({id:z.string().min(1)}).parse(await req.json());
  if(id===session.adminId)return NextResponse.json({error:'নিজের Admin account মুছতে পারবেন না।'},{status:409});
  await db.user.delete({where:{id,role:'ADMIN'}});
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:'Admin মুছে ফেলা যায়নি।'},{status:409})}
}