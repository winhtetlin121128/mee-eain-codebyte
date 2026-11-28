import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const guarded = ["/app", "/admin", "/volunteer"].some((path) => request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(`${path}/`));
  if (guarded && !request.cookies.has("me_session")) return NextResponse.redirect(new URL("/login", request.url));
  return NextResponse.next();
}
export const config = { matcher: ["/app/:path*", "/admin/:path*", "/volunteer/:path*"] };
