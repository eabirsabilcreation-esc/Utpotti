import { NextResponse } from 'next/server';
import { admin } from '../../../../../lib/auth';
import { db } from '../../../../../lib/prisma';
import { z } from 'zod';

const schema = z.object({ status: z.enum(['PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED','CANCELLED']).optional(), paymentStatus: z.enum(['UNPAID','PENDING','PAID','FAILED','REFUNDED']).optional() }).refine(v=>v.status||v.paymentStatus);
export async function PATCH(req,{params}) {
  if (!await admin()) return NextResponse.json({error:'অনুমতি নেই'},{status:401});
  try {
    const {id}=await params, changes=schema.parse(await req.json()), status=changes.status;
    const order=await db.$transaction(async tx=>{
      const current=await tx.order.findUnique({where:{id},select:{id:true,affiliateId:true,subtotalBdt:true,discountBdt:true,status:true}});
      if(!current)throw new Error('ORDER_NOT_FOUND');
      const updated=await tx.order.update({where:{id},data:changes});
      if(current.affiliateId && status==='DELIVERED'){
        const amountBdt=Math.floor(Math.max(0,current.subtotalBdt-current.discountBdt)*0.10);
        if(amountBdt>0){
          const prior=await tx.affiliateCommission.findUnique({where:{orderId:id}});
          if(prior?.status==='REVERSED')throw new Error('COMMISSION_ALREADY_REVERSED');
          await tx.affiliateCommission.upsert({
            where:{orderId:id},
            create:{affiliateId:current.affiliateId,orderId:id,amountBdt,status:'APPROVED'},
            update:{amountBdt,status:'APPROVED'},
          });
        }
      }
      if(status==='CANCELLED' || changes.paymentStatus==='REFUNDED'){
        const commission=await tx.affiliateCommission.findUnique({where:{orderId:id}});
        if(commission && commission.status!=='REVERSED'){
          if(commission.status==='PAID'){
            await tx.affiliateAdjustment.upsert({
              where:{orderId:id},
              create:{affiliateId:commission.affiliateId,orderId:id,amountBdt:-commission.amountBdt,reason:'Delivered order cancelled or refunded'},
              update:{amountBdt:-commission.amountBdt,status:'PENDING',payoutId:null},
            });
          }
          if(commission.status==='PAYOUT_PENDING'){
            const links=await tx.affiliatePayoutCommission.findMany({where:{commissionId:commission.id},select:{payoutId:true}});
            for(const link of links){
              const payout=await tx.affiliatePayout.findUnique({where:{id:link.payoutId}});
              if(payout?.status==='REQUESTED'){
                await tx.affiliatePayout.update({where:{id:payout.id},data:{status:'REJECTED',note:'Order cancelled; commission reversed.'}});
                const related=await tx.affiliatePayoutCommission.findMany({where:{payoutId:payout.id},select:{commissionId:true}});
                await tx.affiliateCommission.updateMany({where:{id:{in:related.map(x=>x.commissionId)},status:'PAYOUT_PENDING'},data:{status:'APPROVED'}});\n                await tx.affiliateAdjustment.updateMany({where:{payoutId:payout.id,status:'APPLIED'},data:{status:'PENDING',payoutId:null}});
              }
            }
          }
          await tx.affiliateCommission.update({where:{id:commission.id},data:{status:'REVERSED'}});
        }
      }
      return updated;
    });
    return NextResponse.json({order});
  } catch(error) {
    return NextResponse.json({error:error?.issues?'অর্ডারের অবস্থা সঠিক নয়।':'অর্ডার আপডেট করা যায়নি।'},{status:error?.issues?400:409});
  }
}