import {NextResponse} from 'next/server';
import {admin} from '../../../../lib/auth';
import {db} from '../../../../lib/prisma';
import {z} from 'zod';

export async function POST(req) {
  if (!await admin()) return NextResponse.json({error:'অনুমতি নেই'},{status:401});
  try {
    const values = z.object({
      insideRajshahi: z.number().int().min(0).max(5000),
      outsideRajshahi: z.number().int().min(0).max(5000),
    }).parse(await req.json());
    await db.$transaction([
      db.siteSetting.upsert({
        where:{key:'DELIVERY_INSIDE_RAJSHAHI_BDT'},
        create:{key:'DELIVERY_INSIDE_RAJSHAHI_BDT',value:String(values.insideRajshahi)},
        update:{value:String(values.insideRajshahi)},
      }),
      db.siteSetting.upsert({
        where:{key:'DELIVERY_OUTSIDE_RAJSHAHI_BDT'},
        create:{key:'DELIVERY_OUTSIDE_RAJSHAHI_BDT',value:String(values.outsideRajshahi)},
        update:{value:String(values.outsideRajshahi)},
      }),
    ]);
    return NextResponse.json({ok:true});
  } catch {
    return NextResponse.json({error:'ডেলিভারি চার্জ সংরক্ষণ করা যায়নি।'},{status:400});
  }
}
