import {NextResponse} from 'next/server';
import {cookies} from 'next/headers';
export async function POST(){(await cookies()).delete('utpotti_affiliate');return NextResponse.json({ok:true})}