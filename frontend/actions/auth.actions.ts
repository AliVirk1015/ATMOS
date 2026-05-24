"use server"

import prisma from "@/lib/prisma"
import { cookies } from "next/headers"
import type { Role } from "@/generated/prisma/client"


interface RegisterInput {
    userId: string
    role: "STUDENT" | "INSTRUCTOR"
    background?: string
    goals?: string[]
    preferredLanguage?: string
    learningStyle?: string
    onboarded?: boolean
}

interface RegisterResult {
    success: boolean
    error?: string
    role?: string
}


export async function registerUserProfile(input: RegisterInput): Promise<RegisterResult> {
    try {
        const { userId, role, background, goals, preferredLanguage, learningStyle, onboarded } = input

        if (role === "ADMIN" as any) {
            return { success: false, error: "Cannot register as Admin" }
        }

        const existing = await prisma.userProfile.findUnique({
            where: { userId },
        })

        if (existing) {
            await prisma.userProfile.update({
                where: { userId },
                data: {
                    role: role as Role,
                    background: background ?? existing.background,
                    goals: goals ?? existing.goals,
                    preferredLanguage: preferredLanguage ?? existing.preferredLanguage,
                    learningStyle: learningStyle ?? existing.learningStyle,
                    ...(onboarded !== undefined && { onboarded }),
                },
            })
        } else {
            await prisma.userProfile.create({
                data: {
                    userId,
                    role: role as Role,
                    background,
                    goals: goals ?? [],
                    preferredLanguage: preferredLanguage ?? "en",
                    learningStyle,
                    ...(onboarded !== undefined && { onboarded }),
                },
            })
        }

        const cookieStore = await cookies()
        cookieStore.set("user_role", role, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 24 * 30, // 30 days
        })

        return { success: true, role }
    } catch (error) {
        console.error("registerUserProfile error:", error)
        return { success: false, error: "Failed to create profile. Please try again." }
    }
}

export async function getUserProfileByUserId(userId: string) {
    try {
        const profile = await prisma.userProfile.findUnique({
            where: { userId },
        })
        return profile
    } catch (error) {
        console.error("getUserProfileByUserId error:", error)
        return null
    }
}

export async function syncRoleCookie(userId: string) {
    console.log("Syncing role cookie for user:", userId)
    try {
        const profile = await prisma.userProfile.findUnique({
            where: { userId },
            select: { role: true },
        })

        if (!profile) {
            console.log("No profile found for user during sync:", userId)
            return null
        }

        console.log("Found role:", profile.role, "for user:", userId)

        const cookieStore = await cookies()
        cookieStore.set("user_role", profile.role, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 24 * 30, // 30 days
        })

        console.log(`\u2705 Cookie set: user_role=${profile.role} for user: ${userId}`)
        return profile.role as string
    } catch (error: any) {
        console.error("syncRoleCookie server-side error:", error?.message || error)
        return null
    }
}


export async function clearRoleCookie() {
    const cookieStore = await cookies()
    cookieStore.delete("user_role")
}

export async function createStudentProfile(userId: string, data?: Partial<RegisterInput>) {
    return registerUserProfile({
        userId,
        role: "STUDENT",
        ...data,
    })
}

export async function createInstructorProfile(userId: string, data?: Partial<RegisterInput>) {
    return registerUserProfile({
        userId,
        role: "INSTRUCTOR",
        ...data,
    })
}

export const signOutAdmin = async () => {
    await clearRoleCookie()
    return { success: true }
}
