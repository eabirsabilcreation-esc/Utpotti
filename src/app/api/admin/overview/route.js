import { NextResponse } from 'next/server';
import { admin } from '../../../../lib/auth';
import { db } from '../../../../lib/prisma';

export async function GET() {
  if (!await admin()) return NextResponse.json({ error: 'অনুমতি নেই' }, { status: 401 });
  try {
    const [products, orders, settings, admins] = await Promise.all([
      db.product.findMany({ orderBy: { sortOrder: 'asc' } }),
      db.order.findMany({ orderBy: { createdAt: 'desc' }, take: 100, include: { items: true } }),
      db.siteSetting.findMany({ where: { key: { in: ['DELIVERY_INSIDE_RAJSHAHI_BDT', 'DELIVERY_OUTSIDE_RAJSHAHI_BDT'] } } }),
      db.user.findMany({ where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } }, select: { id: true, name: true, email: true, createdAt: true }, orderBy: { createdAt: 'asc' } }),
    ]);
    const values = new Map(settings.map((item) => [item.key, item.value]));
    const amount = (value, fallback) => {
      const n = Number.parseInt(value ?? '', 10);
      return Number.isSafeInteger(n) && n >= 0 ? n : fallback;
    };
    return NextResponse.json({
      products,
      orders,
      admins,
      deliverySettings: {
        insideRajshahi: amount(values.get('DELIVERY_INSIDE_RAJSHAHI_BDT'), 100),
        outsideRajshahi: amount(values.get('DELIVERY_OUTSIDE_RAJSHAHI_BDT'), 150),
      },
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'ড্যাশবোর্ডের তথ্য লোড করা যায়নি।' }, { status: 503 });
  }
}
