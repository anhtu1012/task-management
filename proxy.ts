/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtDecode } from "jwt-decode";

const PUBLIC_PATHS = ["/login", "/register", "/forgot-password", "/callback"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip auth check for public paths and static files
  if (
    pathname === "/" ||
    PUBLIC_PATHS.some((path) => pathname.startsWith(path)) ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get("accessToken")?.value;

  // No access token → redirect to login
  if (!accessToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    const decoded: any = jwtDecode(accessToken);
    const currentTime = Date.now() / 1000;
    const timeLeft = decoded.exp - currentTime;

    // Token expired or less than 10 minutes left → try refresh
    if (timeLeft < 10 * 60) {
      try {
        // IMPORTANT: Không gửi refreshToken trong body
        // RefreshToken tự động gửi qua HttpOnly cookie
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_SITE_URL}/v1/auth/refresh-token`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              // Forward cookies from original request
              Cookie: request.headers.get("cookie") || "",
            },
            credentials: "include", // Important: send cookies
          },
        );

        if (!res.ok) {
          throw new Error("Refresh failed");
        }

        const data = await res.json();

        // Validate response
        if (!data?.accessToken) {
          throw new Error("Invalid refresh response");
        }

        const newResponse = NextResponse.next();

        // Set new access token cookie (15 minutes)
        newResponse.cookies.set("accessToken", data.accessToken, {
          path: "/",
          maxAge: 15 * 60, // 15 minutes
          sameSite: "strict",
          secure: true,
        });

        // Note: Refresh token is set by backend via HttpOnly cookie
        // We don't need to set it here

        return newResponse;
      } catch (error) {
        console.error("Refresh token failed in middleware:", error);
        return NextResponse.redirect(new URL("/login", request.url));
      }
    }
  } catch (error) {
    console.error("Token validation failed:", error);
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
