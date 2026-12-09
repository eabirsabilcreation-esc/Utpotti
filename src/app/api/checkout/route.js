import {NextResponse} from 'next/server';
import {randomBytes} from 'node:crypto';
import {z} from 'zod';
import {db} from '../../../lib/prisma';
export const runtime='nodejs';
const schema=z.object({customerName:z.string().trim().min(2).max(100),phone:z.string().trim().min(10).max(20),email:z.union([z.string().email().max(160),z.literal('')]).optional(),address:z.string().trim().min(8).max(500),area:z.string().trim().min(2).max(100),notes:z.string().max(500).optional().default(''),paymentMethod:z.literal('COD'),items:z.array(z.object({productId:z.string().min(1),quantity:z.number().int().min(1).max(50)})).min(1).max(20)});
const envInt=(key,fallback)=>{const n=Number.parseInt(process.env[key]||'',10);return Number.isSafeInteger(n)&&n>=0?n:fallback};
export async function POST(req){
 try{
  const input=schema.parse(await req.json()),merged=new Map();
  for(const x of input.items)merged.set(x.productId,(merged.get(x.productId)||0)+x.quantity);
  const requested=[...merged].map(([productId,quantity])=>({productId,quantity}));
  if(requested.some(x=>x.quantity>50))return NextResponse.json({error:'একটি পণ্যের সর্বোচ্চ পরিমাণ ৫০ কেজি।'},{status:400});
  const order=await db.$transaction(async tx=>{
   const products=await tx.product.findMany({where:{id:{in:requested.map(x=>x.productId)},active:true}});
   if(products.length!==requested.length)throw Error('এক বা একাধিক পণ্য আর পাওয়া যাচ্ছে না।');
   const map=new Map(products.map(p=>[p.id,p]));
   const lines=requested.map(x=>{const p=map.get(x.productId);if(!p||p.stock<x.quantity)throw Error('দুঃখিত, '+(p?.name||'একটি পণ্যের')+' পর্যাপ্ত স্টক নেই।');return {product:p,quantity:x.quantity,lineTotalBdt:p.priceBdt*x.quantity}});
   const subtotalBdt=lines.reduce((s,x)=>s+x.lineTotalBdt,0),discountBdt=lines.length>=4?200:0,isRajshahi=input.area.trim().toLowerCase()==='rajshahi';
   const deliveryBdt=isRajshahi?envInt('DELIVERY_INSIDE_RAJSHAHI_BDT',100):envInt('DELIVERY_OUTSIDE_RAJSHAHI_BDT',150);
   for(const x of lines){const changed=await tx.product.updateMany({where:{id:x.product.id,active:true,stock:{gte:x.quantity}},data:{stock:{decrement:x.quantity}}});if(changed.count!==1)throw Error('স্টক পরিবর্তিত হয়েছে। আবার অর্ডার করুন।')}
   const orderNo='UTP-'+Date.now().toString(36).toUpperCase()+randomBytes(3).toString('hex').toUpperCase();
   return tx.order.create({data:{orderNo,customerName:input.customerName,phone:input.phone,email:input.email||null,address:input.address,area:input.area,subtotalBdt,discountBdt,deliveryBdt,totalBdt:subtotalBdt-discountBdt+deliveryBdt,status:'PENDING',paymentMethod:'COD',paymentStatus:'UNPAID',offerApplied:discountBdt>0,notes:input.notes||null,items:{create:lines.map(x=>({productId:x.product.id,productName:x.product.name,quantity:x.quantity,weightGrams:1000,unitPriceBdt:x.product.priceBdt,lineTotalBdt:x.lineTotalBdt}))}},select:{orderNo:true,totalBdt:true,status:true}});
  },{isolationLevel:'Serializable',maxWait:10000,timeout:20000});
  return NextResponse.json({order},{status:201});
 }catch(error){const invalid=!!error?.issues;return NextResponse.json({error:invalid?'অর্ডারের তথ্য সঠিক নয়.':(error?.message||'অর্ডার সম্পন্ন করা যায়নি।')},{status:invalid?400:409})}
}
