import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { db } from '../../../lib/prisma';

export const runtime = 'nodejs';
class CheckoutError extends Error {}
const schema = z.object({
  customerName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(10).max(20),
  email: z.union([z.string().email().max(160), z.literal('')]).optional(),
  address: z.string().trim().min(8).max(500),
  area: z.string().trim().min(2).max(100),
  notes: z.string().max(500).optional().default(''),
  paymentMethod: z.literal('COD'),
  affiliateCode: z.string().trim().max(32).optional(),
  items: z.array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(50) })).min(1).max(20),
});
const envInt = (key, fallback) => {
  const n = Number.parseInt(process.env[key] || '', 10);
  return Number.isSafeInteger(n) && n >= 0 ? n : fallback;
};
const parseSetting = (value, fallback) => {
  const n = Number.parseInt(value || '', 10);
  return Number.isSafeInteger(n) && n >= 0 ? n : fallback;
};
const isRajshahiDistrict = (area) => {
  const normalized = area.trim().toLocaleLowerCase('bn-BD').replace(/[\s-]+/g, '');
  return ['rajshahi', 'rajshahidistrict', 'রাজশাহী', 'রাজশাহিজেলা'].includes(normalized);
};

export async function POST(req) {
  try {
    const input = schema.parse(await req.json());
    const merged = new Map();
    for (const item of input.items) merged.set(item.productId, (merged.get(item.productId) || 0) + item.quantity);
    const requested = [...merged].map(([productId, quantity]) => ({ productId, quantity }));
    if (requested.some((x) => x.quantity > 50)) throw new CheckoutError('একটি পণ্যের সর্বোচ্চ পরিমাণ ৫০ কেজি।');

    const order = await db.$transaction(async (tx) => {
      const products = await tx.product.findMany({ where: { id: { in: requested.map((x) => x.productId) }, active: true } });
      if (products.length !== requested.length) throw new CheckoutError('এক বা একাধিক পণ্য আর পাওয়া যাচ্ছে না।');
      const byId = new Map(products.map((p) => [p.id, p]));
      const lines = requested.map((x) => {
        const product = byId.get(x.productId);
        if (!product || product.stock < x.quantity) throw new CheckoutError('দুঃখিত, ' + (product?.name || 'একটি পণ্যের') + ' পর্যাপ্ত স্টক নেই।');
        return { product, quantity: x.quantity, lineTotalBdt: product.priceBdt * x.quantity };
      });
      const subtotalBdt = lines.reduce((sum, x) => sum + x.lineTotalBdt, 0);
      const affiliateCandidate = input.affiliateCode ? await tx.affiliate.findFirst({ where: { code: input.affiliateCode.toUpperCase(), status: 'ACTIVE' }, select: { id: true, email: true, phone: true } }) : null;
      const affiliate = affiliateCandidate && affiliateCandidate.email !== input.email?.trim().toLowerCase() && affiliateCandidate.phone !== input.phone ? affiliateCandidate : null;
      const discountBdt = lines.length >= 4 ? 200 : 0;
      const settingRows = await tx.siteSetting.findMany({
        where: { key: { in: ['DELIVERY_INSIDE_RAJSHAHI_BDT', 'DELIVERY_OUTSIDE_RAJSHAHI_BDT'] } },
      });
      const settings = new Map(settingRows.map((x) => [x.key, x.value]));
      const inside = isRajshahiDistrict(input.area);
      const deliveryBdt = inside
        ? parseSetting(settings.get('DELIVERY_INSIDE_RAJSHAHI_BDT'), envInt('DELIVERY_INSIDE_RAJSHAHI_BDT', 100))
        : parseSetting(settings.get('DELIVERY_OUTSIDE_RAJSHAHI_BDT'), envInt('DELIVERY_OUTSIDE_RAJSHAHI_BDT', 150));
      for (const line of lines) {
        const changed = await tx.product.updateMany({
          where: { id: line.product.id, active: true, stock: { gte: line.quantity } },
          data: { stock: { decrement: line.quantity } },
        });
        if (changed.count !== 1) throw new CheckoutError('স্টক পরিবর্তিত হয়েছে। অনুগ্রহ করে আবার অর্ডার করুন।');
      }
      const orderNo = 'UTP-' + Date.now().toString(36).toUpperCase() + randomBytes(3).toString('hex').toUpperCase();
      return tx.order.create({
        data: {
          orderNo, customerName: input.customerName, phone: input.phone, email: input.email || null,
          address: input.address, area: inside ? 'Rajshahi' : input.area, subtotalBdt, discountBdt, deliveryBdt,
          totalBdt: subtotalBdt - discountBdt + deliveryBdt, status: 'PENDING',
          paymentMethod: 'COD', paymentStatus: 'UNPAID', offerApplied: discountBdt > 0, notes: input.notes || null,
          affiliateId: affiliate?.id || null,
          items: { create: lines.map((x) => ({
            productId: x.product.id, productName: x.product.name, quantity: x.quantity,
            weightGrams: 1000, unitPriceBdt: x.product.priceBdt, lineTotalBdt: x.lineTotalBdt,
          })) },
        },
        select: { orderNo: true, totalBdt: true, status: true },
      });
    }, { isolationLevel: 'Serializable', maxWait: 10000, timeout: 20000 });
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    if (error?.issues) return NextResponse.json({ error: 'অর্ডারের তথ্য সঠিক নয়।' }, { status: 400 });
    if (error instanceof CheckoutError) return NextResponse.json({ error: error.message }, { status: 409 });
    return NextResponse.json({ error: 'সাময়িকভাবে অর্ডার নেওয়া যাচ্ছে না। অনুগ্রহ করে পরে চেষ্টা করুন।' }, { status: 503 });
  }
}
