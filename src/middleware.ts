import { NextResponse } from "next/server";

import { authMiddleware } from "~/server/auth";

const AUTH_ROUTES = ["/login", "/register"];

export default authMiddleware((request) => {
  const isAuthRoute = AUTH_ROUTES.includes(request.nextUrl.pathname);
  const isSignedIn = Boolean(request.auth?.user);

  if (isAuthRoute && isSignedIn) {
    return NextResponse.redirect(new URL("/", request.nextUrl));
  }

  if (!isAuthRoute && !isSignedIn) {
    return NextResponse.redirect(new URL("/login", request.nextUrl));
  }
});

export const config = {
  runtime: "nodejs",
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
