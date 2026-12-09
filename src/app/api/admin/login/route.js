import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { setSession } from '../../../../lib/auth';
import { db } from '../../../../lib/prisma';

const schema = z.object({ email: z.string().email().max(160), password: z.string().min(8).max(200) });

export async function POST(req) {
  try {
    const { email, password } = schema.parse(await req.json());
    const normalizedEmail = email.trim().toLowerCase();
    if (!process.env.AUTH_SECRET) {
      return NextResponse.json({ error: 'অ্যাডমিন নিরাপত্তা সেটআপ অসম্পূর্ণ।' }, { status: 503 });
    }

    let passwordHash = null;
    let role = 'ADMIN';
    if (process.env.ADMIN_CREDENTIALS_JSON) {
      let credentials;
      try { credentials = JSON.parse(process.env.ADMIN_CREDENTIALS_JSON); }
      catch { return NextResponse.json({ error: 'অ্যাডমিন নিরাপত্তা কনফিগারেশন সঠিক নয়।' }, { status: 503 }); }
      passwordHash = credentials?.[normalizedEmail]?.passwordHash || null;
      role = normalizedEmail === process.env.ADMIN_EMAIL?.trim().toLowerCase() ? 'SUPER_ADMIN' : 'ADMIN';
    } else if (normalizedEmail === process.env.ADMIN_EMAIL?.trim().toLowerCase()) {
      passwordHash = process.env.ADMIN_PASSWORD_HASH || null;
      role = 'SUPER_ADMIN';
    }

    if (passwordHash && await bcrypt.compare(password, passwordHash)) {
      await setSession({ role, email: normalizedEmail });
      return NextResponse.json({ ok: true, role });
    }
    const databaseAdmin = await db.user.findUnique({ where: { email: normalizedEmail } });
    if (!databaseAdmin || !['ADMIN','SUPER_ADMIN'].includes(databaseAdmin.role) || !await bcrypt.compare(password, databaseAdmin.passwordHash)) {
      return NextResponse.json({ error: 'ইমেইল অথবা পাসওয়ার্ড ভুল।' }, { status: 401 });
    }
    await setSession({ role: databaseAdmin.role, email: normalizedEmail, adminId: databaseAdmin.id });
    return NextResponse.json({ ok: true, role: databaseAdmin.role });
  } catch (error) {
    if (error?.issues) return NextResponse.json({ error: 'ইমেইল অথবা পাসওয়ার্ডের ফরম্যাট সঠিক নয়।' }, { status: 400 });
    return NextResponse.json({ error: 'লগইন করা যায়নি।' }, { status: 500 });
  }
}
