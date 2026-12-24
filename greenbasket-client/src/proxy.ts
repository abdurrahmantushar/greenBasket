
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const roleRoutes = [
  {
    path: "/customer",
    role: "customer",
    redirect: "/",
  },
  {
    path: "/manager",
    role: "manager",
    redirect: "/",
  },
  {
    path: "/admin",
    role: "admin",
    redirect: "/",
  },
] as const;

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const matchedRoute = roleRoutes.find(
    (route) =>
      pathname === route.path ||
      pathname.startsWith(`${route.path}/`),
  );

  if (!matchedRoute) {
    return NextResponse.next();
  }

  try {
    const session = await auth.api.getSession({
      headers: request.headers,
      query: {
        disableCookieCache: true,
      },
    });

    if (!session?.user) {
      return NextResponse.next();
    }

    const role = session.user.role;

    if (role !== matchedRoute.role) {
      const correctRoute = roleRoutes.find(
        (route) => route.role === role,
      );

      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = correctRoute?.redirect ?? "/";

      return NextResponse.redirect(redirectUrl);
    }

    return NextResponse.next();
  } catch {
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    "/customer/:path*",
    "/manager/:path*",
    "/admin/:path*",
  ],
};
