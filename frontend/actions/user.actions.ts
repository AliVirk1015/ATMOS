"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { headers } from "next/headers";

export async function getCurrentUserWithRole() {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        });

        if (!session?.user?.id) {
            return { error: "Not authenticated", user: null };
        }
        const user = await prisma.user.findUnique({
            where: {
                id: session.user.id,
            },
            include: {
                profile: {
                    select: {
                        role: true,
                        onboarded: true,
                    },
                },
            },
        });

        if (!user) {
            return { error: "User not found", user: null };
        }

        return {
            success: true,
            user: {
                ...user,
                role: user.profile?.role ?? "STUDENT",
            }
        };
    } catch (error) {
        console.error("Error fetching current user:", error);
        return { error: "Internal Server Error", user: null };
    }
}