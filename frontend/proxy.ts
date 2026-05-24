import { betterFetch } from "@better-fetch/fetch";
import { NextRequest, NextResponse } from "next/server";
import type { Session } from "better-auth/types";

export async function proxy(request: NextRequest) {
    const { data: session } = await betterFetch<Session>(
        "/api/auth/get-session",
        {
            baseURL: request.nextUrl.origin,
            headers: {
                cookie: request.headers.get("cookie") || "",
            },
        },
    );

    const pathname = request.nextUrl.pathname;
    const userRole = request.cookies.get("user_role")?.value;

    // ── Protected routes — redirect to sign-in if not authenticated ──────
    const protectedPaths = [
        "/student",
        "/instructor",
        "/admin",
        "/onboarding",
    ];
    const isProtected = protectedPaths.some((path) =>
        pathname.startsWith(path),
    );

    if (isProtected && !session) {
        return NextResponse.redirect(new URL("/sign-in", request.url));
    }

    if (session && !userRole && isProtected) {
        return NextResponse.redirect(new URL("/register", request.url));
    }

    // ── Role-based access control ────────────────────────────────────────
    if (session && userRole) {
        // Students cannot access instructor or admin dashboards
        if (userRole === "STUDENT" && pathname.startsWith("/instructor")) {
            return NextResponse.redirect(new URL("/student", request.url));
        }
        if (userRole === "STUDENT" && pathname.startsWith("/admin")) {
            return NextResponse.redirect(new URL("/student", request.url));
        }

        // Instructors cannot access admin dashboard
        if (userRole === "INSTRUCTOR" && pathname.startsWith("/admin")) {
            return NextResponse.redirect(new URL("/instructor", request.url));
        }
    }


    const authPaths = ["/sign-in", "/sign-up"];
    const isAuthPage = authPaths.some((path) =>
        pathname.startsWith(path),
    );

    if (isAuthPage && session) {
        if (!userRole) {
            return NextResponse.redirect(new URL("/register", request.url));
        }
        const dest =
            userRole === "ADMIN"
                ? "/admin"
                : userRole === "INSTRUCTOR"
                    ? "/instructor"
                    : "/student";
        return NextResponse.redirect(new URL(dest, request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/student/:path*",
        "/instructor/:path*",
        "/admin/:path*",
        "/onboarding/:path*",
        "/sign-in",
        "/sign-up",
    ],
};
