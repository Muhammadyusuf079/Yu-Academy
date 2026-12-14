import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';

const learningPages = new Set(['/tests', '/dictionary', '/sat', '/ielts', '/questions']);
const learningApi = /^\/api\/(?:tests|dictionary|tts|ai-tutor)(?:\/|$)/;

function isLearningResource(pathname: string) {
  return learningApi.test(pathname) || pathname.startsWith('/audio/');
}

function restrictLearning(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (isLearningResource(pathname)) {
    return NextResponse.json({ success: false, error: 'Mashqlarni ochish uchun akkauntingizga kiring.' }, {
      status: 401,
      headers: { 'Cache-Control': 'private, no-store' },
    });
  }
  if (pathname === '/' || learningPages.has(pathname)) {
    const target = request.nextUrl.clone();
    target.pathname = '/welcome';
    target.search = '';
    const response = pathname === '/' ? NextResponse.rewrite(target) : NextResponse.redirect(target);
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  }
  return NextResponse.next();
}

const authenticate = clerkMiddleware(async (auth, request) => {
  const pathname = request.nextUrl.pathname;
  if (process.env.REQUIRE_ACCOUNT === 'true' &&
      (pathname === '/' || learningPages.has(pathname) || isLearningResource(pathname))) {
    const session = await auth();
    if (!session.userId) return restrictLearning(request);
  }
  return NextResponse.next();
});

export function proxy(request: NextRequest, event: NextFetchEvent) {
  if (process.env.CLERK_AUTH_PAUSED !== 'true' &&
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY) {
    return authenticate(request, event);
  }
  return process.env.REQUIRE_ACCOUNT === 'true' ? restrictLearning(request) : NextResponse.next();
}

export const config = {
  matcher: ['/', '/tests', '/dictionary', '/sat', '/ielts', '/questions', '/api/:path*', '/audio/:path*', '/sign-in', '/sign-in/:path*'],
};
