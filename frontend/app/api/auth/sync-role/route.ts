import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

/**
 * Internal API route used by the middleware to look up a user's role
 * from the database when the role cookie is missing.
 * This avoids importing Prisma directly in middleware (which runs on Edge).
 */
export async function GET(request: NextRequest) {
    const userId = request.nextUrl.searchParams.get("userId")

    if (!userId) {
        return NextResponse.json(null, { status: 400 })
    }

    try {
        const profile = await prisma.userProfile.findUnique({
            where: { userId },
            select: { role: true },
        })

        if (!profile) {
            return NextResponse.json(null)
        }

        return NextResponse.json({ role: profile.role })
    } catch (error) {
        console.error("sync-role lookup error:", error)
        return NextResponse.json(null, { status: 500 })
    }
}
