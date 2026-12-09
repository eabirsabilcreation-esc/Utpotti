import { NextResponse } from 'next/server';
import { db } from '../../../../lib/prisma';

const safeAmount = (value, fallback) => {
  const amount = Number.parseInt(value ?? '', 10);
  return Number.isSafeInteger(amount) && amount >= 0 && amount <= 5000 ? amount : fallback;
};

export async function GET() {
  try {
    const rows = await db.siteSetting.findMany({
      where: { key: { in: ['DELIVERY_INSIDE_RAJSHAHI_BDT', 'DELIVERY_OUTSIDE_RAJSHAHI_BDT'] } },
    });
    const settings = new Map(rows.map((row) => [row.key, row.value]));
    return NextResponse.json({
      insideRajshahi: safeAmount(settings.get('DELIVERY_INSIDE_RAJSHAHI_BDT'), safeAmount(process.env.DELIVERY_INSIDE_RAJSHAHI_BDT, 100)),
      outsideRajshahi: safeAmount(settings.get('DELIVERY_OUTSIDE_RAJSHAHI_BDT'), safeAmount(process.env.DELIVERY_OUTSIDE_RAJSHAHI_BDT, 150)),
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'ডেলিভারি চার্জ লোড করা যায়নি।' }, { status: 503 });
  }
}
