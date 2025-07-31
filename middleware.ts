import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PATHS = ["/", "/login", "/register"];

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );
}

export async function middleware(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const isAuthenticated = !!token;
  const { pathname } = request.nextUrl;

  const isPublic = isPublicPath(pathname);

  // Check if token is expired
  if (token && token.exp && typeof token.exp === "number") {
    const currentTime = Math.floor(Date.now() / 1000);
    if (currentTime > token.exp) {
      // Token is expired, redirect to login
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // Redirect unauthenticated users trying to access protected routes
  if (!isAuthenticated && !isPublic) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Redirect authenticated users from root path to /home
  if (isAuthenticated && pathname === "/") {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  // Allow all other requests
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
