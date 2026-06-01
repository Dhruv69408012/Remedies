import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken, getTokenFromCookies } from '@/lib/auth';

export async function GET() {
  const cookieStore = await cookies();
  const token = getTokenFromCookies(cookieStore);

  if (!token) {
    return NextResponse.json({ valid: false }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({ valid: false }, { status: 401 });
  }

  return NextResponse.json({
    valid: true,
    user: { id: payload.id, username: payload.username, name: payload.name },
  });
}
