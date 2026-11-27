import { NextResponse } from 'next/server';
import { createSessionToken, SESSION_COOKIE_NAME, SESSION_DURATION } from '@/lib/auth-session';

export async function establecerCookieSesion(
  response: NextResponse,
  userId: string,
  accessToken: string,
  expiresIn: number,
  secret: string,
): Promise<void> {
  if (!Number.isFinite(expiresIn) || expiresIn <= 0) {
    throw new Error('Supabase Auth returned an invalid session duration.');
  }

  const maxAge = Math.min(SESSION_DURATION, Math.floor(expiresIn));
  const token = await createSessionToken(userId, accessToken, secret, maxAge);
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge,
  });
}
