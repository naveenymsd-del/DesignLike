import { NextResponse, type NextRequest } from "next/server";
import { signInHref } from "@/features/auth/config";

/**
 * Sign-up and sign-in are the same step: the first emailed code (or the first
 * Google/Apple/Facebook sign-in) creates the account. Old links to /sign-up go
 * to /sign-in and keep `next`.
 */
export function GET(request: NextRequest) {
  return NextResponse.redirect(new URL(signInHref(request.nextUrl.searchParams.get("next") ?? ""), request.url));
}
