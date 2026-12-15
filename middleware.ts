import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, computeAdminToken, constantTimeEqual } from "@/lib/adminAuth";

const PUBLIC_ADMIN_PATHS = ["/admin/login", "/api/admin/login"];
const ALLOW_ADMIN_ONLINE = process.env.ALLOW_ADMIN_ONLINE === "1";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminRoute = pathname.startsWith("/admin") || pathname.startsWith("/api/admin");
  if (!isAdminRoute) return NextResponse.next();

  // Admin is a local maintenance tool. In production, disable it by default.
  // Set ALLOW_ADMIN_ONLINE=1 if you intentionally want it reachable online.
  if (process.env.NODE_ENV !== "development" && !ALLOW_ADMIN_ONLINE) {
    return new NextResponse("Not Found", { status: 404 });
  }

  // In development, skip auth entirely — admin is a local editing tool
  if (process.env.NODE_ENV === "development") return NextResponse.next();

  if (PUBLIC_ADMIN_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const secret = process.env.ADMIN_SECRET;
  const password = process.env.ADMIN_PASSWORD;
  if (!secret || !password) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Admin misconfigured" }, { status: 503 });
    }
    return new NextResponse("Service Unavailable", { status: 503 });
  }

  const expected = await computeAdminToken(secret, password);

  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  if (!constantTimeEqual(token, expected)) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
