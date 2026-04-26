import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, ADMIN_COOKIE_PATH } from '@/lib/auth/cookie';

export async function POST() {
  const store = await cookies();
  store.set(ADMIN_COOKIE_NAME, '', {
    path: ADMIN_COOKIE_PATH,
    maxAge: 0,
  });
  return NextResponse.redirect(
    new URL('/admin/login', process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  );
}
