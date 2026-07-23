import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const BLOCKED_STARTER_KIT =
  /^\/agent-starter-kit\/(\.env|node_modules(?:\/|$))/;

export function middleware(request: NextRequest) {
  if (BLOCKED_STARTER_KIT.test(request.nextUrl.pathname)) {
    return new NextResponse("Not Found", { status: 404 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/agent-starter-kit/:path*",
};
