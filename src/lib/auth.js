import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import { db } from './prisma';

const key = () => {
  if (!process.env.AUTH_SECRET) throw new Error('AUTH_SECRET missing');
  return new TextEncoder().encode(process.env.AUTH_SECRET);
};

export async function setSession(payload) {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(key());
  (await cookies()).set('utpotti_session', token, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax', path: '/', maxAge: 604800,
  });
}

export async function admin() {
  try {
    const token = (await cookies()).get('utpotti_session')?.value;
    if (!token) return null;
    const payload = (await jwtVerify(token, key())).payload;
    if (!['ADMIN', 'SUPER_ADMIN'].includes(payload.role)) return null;
    if (payload.adminId) {
      const account = await db.user.findUnique({ where: { id: payload.adminId }, select: { id: true, role: true, email: true } });
      if (!account || account.role !== payload.role || account.email !== payload.email) return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function affiliateSession() {
  try {
    const token = (await cookies()).get('utpotti_affiliate')?.value;
    if (!token) return null;
    const payload = (await jwtVerify(token, key())).payload;
    return payload.role === 'AFFILIATE' && typeof payload.affiliateId === 'string' ? payload : null;
  } catch {
    return null;
  }
}

export async function setAffiliateSession(payload) {
  const token = await new SignJWT({ ...payload, role: 'AFFILIATE' })
    .setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('30d').sign(key());
  (await cookies()).set('utpotti_affiliate', token, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax', path: '/', maxAge: 2592000,
  });
}
