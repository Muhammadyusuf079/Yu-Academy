import type { NextRequest } from 'next/server';

export function requestOrigin(request: NextRequest): string {
  const host = request.headers.get('host');
  if (!host || !/^[a-z0-9.:[\]-]+$/i.test(host)) return request.nextUrl.origin;

  try {
    return new URL(`${request.nextUrl.protocol}//${host}`).origin;
  } catch {
    return request.nextUrl.origin;
  }
}

export function isSameOrigin(request: NextRequest): boolean {
  return request.headers.get('origin') === requestOrigin(request);
}
