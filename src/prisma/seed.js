import { db } from '../lib/prisma';

const products = [
  ['patali', 'পাটালি গুড়', 'ঐতিহ্যবাহী ঘন ও সুস্বাদু পাটালি গুড়।'],
  ['danadar', 'দানাদার গুড়', 'দানাদার গঠন ও পরিচিত মিষ্টি স্বাদের গুড়।'],
  ['jhola', 'ঝোলা গুড়', 'ঘন তরল ঝোলা গুড়।'],
  ['chocolate', 'চকলেট গুড়', 'চকলেট স্বাদের বিশেষ গুড়।'],
  ['narikel', 'নারিকেল গুড়', 'নারিকেলের স্বাদের বিশেষ গুড়।'],
  ['cadbury', 'ক্যাডবেরি গুড়', 'ক্যাডবেরি নামে বিক্রিত পণ্য। ব্র্যান্ড-নাম ব্যবহারের অনুমোদন যাচাই করুন।'],
];

async function main() {
  for (const [sortOrder, [slug, name, description]] of products.entries()) {
    await db.product.upsert({
      where: { slug },
      update: { name, description, priceBdt: 450, sortOrder },
      create: { slug, name, description, priceBdt: 450, stock: 0, active: true, sortOrder },
    });
  }

  for (const [key, value] of [
    ['DELIVERY_INSIDE_RAJSHAHI_BDT', '100'],
    ['DELIVERY_OUTSIDE_RAJSHAHI_BDT', '150'],
  ]) {
    await db.siteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
}

main()
  .then(() => console.log('Utpotti seed completed.'))
  .catch((error) => {
    console.error('Utpotti seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => db.$disconnect());
