import type { NextRequest } from "next/server";

/**
 * CSRF defence for JSON route handlers that use the session cookie: require the
 * Origin (or Referer) host to match the request host. Server Actions get the
 * same check built in from Next.js.
 */
export function isSameOrigin(request: NextRequest): boolean {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const origin = request.headers.get("origin") ?? request.headers.get("referer");
  if (!host || !origin) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
