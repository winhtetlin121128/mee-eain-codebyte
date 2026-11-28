import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth/server";

const neonAuthMiddleware = auth.middleware({ loginUrl: "/login", publicRoutes: ["/login/callback"] });

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/login/callback" && request.nextUrl.searchParams.has("neon_auth_session_verifier")) {
    return neonAuthMiddleware(request);
  }
  const guarded = ["/app", "/admin", "/volunteer"].some((path) => request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(`${path}/`));
  if (guarded && !request.cookies.has("me_session")) return NextResponse.redirect(new URL("/login", request.url));
  return NextResponse.next();
}
export const config = { matcher: ["/login/callback", "/app/:path*", "/admin/:path*", "/volunteer/:path*"] };
