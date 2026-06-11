import { NextResponse } from "next/server";

// Routes that require authentication
const PROTECTED_ROUTES = ["/dashboard", "/articles"];

// Routes only accessible when NOT logged in
const AUTH_ROUTES = ["/login", "/signup"];

export function middleware() {
  // IMPORTANT:
  // Auth token is stored in localStorage (see AuthProvider/AuthStore + axios interceptor).
  // Next.js middleware runs on the server/edge and cannot reliably read localStorage.
  // Cookie sync also can be timing-dependent.
  //
  // To prevent redirect loops that trigger repeated backend 401s ("flicker"),
  // we disable middleware-based redirects for now.
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - api routes
     */
    "/((?!_next/static|_next/image|favicon.ico|api).*)",
  ],
};
