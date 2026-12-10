import { requestOrigin } from '@/lib/request-origin';
import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import { isAccountSignInConfigured } from '@/lib/account-server';

export async function GET(request: NextRequest) {
  const home = new URL('/', requestOrigin(request));
  if (!isAccountSignInConfigured()) {
    home.searchParams.set('account', 'unavailable');
    return NextResponse.redirect(home);
  }

  const session = await auth();
  return session.userId
    ? NextResponse.redirect(home)
    : session.redirectToSignIn({ returnBackUrl: home.toString() });
}
