"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion } from "motion/react"
import { useSession } from "@/lib/auth-client"
import { registerUserProfile, getUserProfileByUserId } from "@/actions/auth.actions"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import {
    GraduationCap,
    ChalkboardTeacher,
    ShieldCheck,
    ArrowRight,
    Spinner,
    User,
    EnvelopeSimple,
    CheckCircle,
} from "@phosphor-icons/react"

const roles = [
    {
        id: "STUDENT" as const,
        label: "Student",
        description: "Enroll in courses and learn with AI",
        icon: GraduationCap,
        color: "from-emerald-500/20 to-cyan-500/20 text-emerald-400",
        borderActive: "border-emerald-500/40 bg-emerald-500/[0.08]",
    },
    {
        id: "INSTRUCTOR" as const,
        label: "Instructor",
        description: "Manage courses and monitor students",
        icon: ChalkboardTeacher,
        color: "from-violet-500/20 to-purple-500/20 text-violet-400",
        borderActive: "border-violet-500/40 bg-violet-500/[0.08]",
    },
]

export default function RegisterPage() {
    const router = useRouter()
    const { data: session, isPending } = useSession()

    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [image, setImage] = useState<string | null>(null)
    const [role, setRole] = useState<"STUDENT" | "INSTRUCTOR" | null>(null)
    const [background, setBackground] = useState("")
    const [goals, setGoals] = useState("")
    const [preferredLanguage, setPreferredLanguage] = useState("en")
    const [learningStyle, setLearningStyle] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [isSkipping, setIsSkipping] = useState(false)
    const [prefilled, setPrefilled] = useState(false)

    // Pre-fill from OAuth session
    useEffect(() => {
        if (session?.user && !prefilled) {
            setName(session.user.name || "")
            setEmail(session.user.email || "")
            setImage(session.user.image || null)
            setPrefilled(true)
        }
    }, [session, prefilled])

    // If user already has a profile, redirect them
    useEffect(() => {
        if (session?.user?.id) {
            getUserProfileByUserId(session.user.id).then((profile) => {
                if (profile) {
                    const dest =
                        profile.role === "ADMIN"
                            ? "/admin"
                            : profile.role === "INSTRUCTOR"
                              ? "/instructor"
                              : "/student"
                    router.push(dest)
                }
            })
        }
    }, [session, router])

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!session?.user?.id) {
            toast.error("Please sign in first")
            router.push("/sign-up")
            return
        }
        if (!role) {
            toast.error("Please select a role")
            return
        }

        setIsLoading(true)
        try {
            const result = await registerUserProfile({
                userId: session.user.id,
                role,
                background,
                goals: goals.split(",").map(g => g.trim()).filter(Boolean),
                preferredLanguage,
                learningStyle,
            })

            if (result.success) {
                toast.success("Registration complete!")
                const dest =
                    role === "INSTRUCTOR"
                        ? "/instructor"
                        : "/onboarding"
                router.push(dest)
                router.refresh()
            } else {
                toast.error(result.error || "Registration failed")
            }
        } catch {
            toast.error("Something went wrong")
        } finally {
            setIsLoading(false)
        }
    }

    const handleSkipPersonalization = async () => {
        if (!session?.user?.id) return
        if (!role) {
            toast.error("Please select a role first")
            return
        }
        setIsSkipping(true)
        try {
            const result = await registerUserProfile({
                userId: session.user.id,
                role,
                onboarded: true,
            })
            if (result.success) {
                toast.success("Profile created!")
                const dest = role === "INSTRUCTOR" ? "/instructor" : "/student"
                router.push(dest)
                router.refresh()
            } else {
                toast.error(result.error || "Failed to create profile")
            }
        } catch {
            toast.error("Something went wrong")
        } finally {
            setIsSkipping(false)
        }
    }

    if (isPending) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Spinner size={24} className="animate-spin text-text-ghost" />
            </div>
        )
    }

    if (!session) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center text-center"
            >
                <h1 className="font-heading text-2xl font-semibold text-white">
                    Sign in to continue
                </h1>
                <p className="mt-2 text-sm text-text-subtle">
                    You need to sign in before completing registration
                </p>
                <Button
                    onClick={() => router.push("/sign-up")}
                    className="mt-6 rounded-xl bg-white px-6 py-3 text-sm font-medium text-black hover:bg-white/90"
                >
                    Go to Sign Up <ArrowRight size={14} className="ml-2" />
                </Button>
            </motion.div>
        )
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col"
        >
            {/* Header */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
            >
                <h1 className="font-heading text-3xl font-semibold tracking-tight text-white">
                    Complete your profile
                </h1>
                <p className="mt-2 text-sm text-text-subtle">
                    Choose your role to personalize your experience
                </p>
            </motion.div>

            {/* User info (pre-filled from OAuth) */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="mt-8 flex items-center gap-4 rounded-xl border border-default bg-surface-card p-4"
            >
                {image ? (
                    <img
                        src={image}
                        alt={name}
                        className="h-12 w-12 rounded-full object-cover"
                    />
                ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 text-lg font-bold text-emerald-400">
                        {name?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                )}
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                        <User size={14} className="text-text-ghost" />
                        <p className="truncate text-sm font-medium text-text-secondary">
                            {name || "Your name"}
                        </p>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2">
                        <EnvelopeSimple size={14} className="text-text-ghost" />
                        <p className="truncate text-xs text-text-subtle">
                            {email || "your@email.com"}
                        </p>
                    </div>
                </div>
                <CheckCircle size={20} weight="fill" className="text-emerald-400" />
            </motion.div>

            {/* Role selection */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="mt-6"
            >
                <p className="mb-3 text-xs font-semibold tracking-wider text-text-ghost uppercase">
                    Select your role
                </p>
                <div className="space-y-3">
                    {roles.map((r) => {
                        const Icon = r.icon
                        const isSelected = role === r.id
                        return (
                            <button
                                key={r.id}
                                onClick={() => setRole(r.id)}
                                className={`flex w-full items-center gap-4 rounded-xl border px-5 py-4 text-left transition-all ${
                                    isSelected
                                        ? r.borderActive
                                        : "border-default bg-surface-card hover:border-hover hover:bg-surface-hover"
                                }`}
                            >
                                <div
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${r.color}`}
                                >
                                    <Icon size={22} weight="fill" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-white">
                                        {r.label}
                                    </p>
<p className="text-xs text-text-subtle">
    {r.description}
</p>
                                </div>
                                {isSelected && (
                                    <CheckCircle
                                        size={22}
                                        weight="fill"
                                        className="text-emerald-400"
                                    />
                                )}
                            </button>
                        )
                    })}
                </div>
            </motion.div>

            {/* Additional details */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-6 space-y-4"
            >
                <p className="mb-1 text-xs font-semibold tracking-wider text-text-ghost uppercase">
                    Personalize your experience
                </p>
                <div>
                    <Input
                        type="text"
                        placeholder="Your background (e.g. STEM degree, self-taught)"
                        value={background}
                        onChange={(e) => setBackground(e.target.value)}
                        className="h-11 rounded-xl border-stronger bg-surface-mid text-white placeholder:text-text-faint focus-visible:border-emerald-500/50"
                    />
                </div>
                <div>
                    <Input
                        type="text"
                        placeholder="Your goals (comma separated)"
                        value={goals}
                        onChange={(e) => setGoals(e.target.value)}
                        className="h-11 rounded-xl border-stronger bg-surface-mid text-white placeholder:text-text-faint focus-visible:border-emerald-500/50"
                    />
                </div>
                <div className="flex gap-4">
                    <select
                        value={preferredLanguage}
                        onChange={(e) => setPreferredLanguage(e.target.value)}
                        className="h-11 w-1/2 rounded-xl border border-stronger bg-surface-mid px-3 text-sm text-white focus:border-emerald-500/50 focus:outline-none"
                    >
                        <option value="en" className="bg-surface-sidebar">English (en)</option>
                        <option value="ur" className="bg-surface-sidebar">Urdu (ur)</option>
                        <option value="ar" className="bg-surface-sidebar">Arabic (ar)</option>
                    </select>

                    <select
                        value={learningStyle}
                        onChange={(e) => setLearningStyle(e.target.value)}
                        className="h-11 w-1/2 rounded-xl border border-stronger bg-surface-mid px-3 text-sm text-white focus:border-emerald-500/50 focus:outline-none"
                    >
                        <option value="" className="bg-surface-sidebar">Learning Style</option>
                        <option value="visual" className="bg-surface-sidebar">Visual</option>
                        <option value="reading" className="bg-surface-sidebar">Reading</option>
                        <option value="hands-on" className="bg-surface-sidebar">Hands-on</option>
                        <option value="auditory" className="bg-surface-sidebar">Auditory</option>
                    </select>
                </div>
            </motion.div>

            {/* Submit */}
            <motion.form
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                onSubmit={handleRegister}
                className="mt-8"
            >
                <Button
                    type="submit"
                    disabled={isLoading || !role}
                    className="group h-11 w-full rounded-xl bg-white text-sm font-medium text-black transition-all hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isLoading ? (
                        <Spinner size={16} className="animate-spin" />
                    ) : (
                        <>
                            Continue as {role ? roles.find((r) => r.id === role)?.label : "..."}
                            <ArrowRight
                                size={14}
                                weight="bold"
                                className="ml-2 transition-transform group-hover:translate-x-0.5"
                            />
                        </>
                    )}
                </Button>
            </motion.form>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45 }}
                className="mt-4 flex flex-col items-center gap-3"
            >
                <button
                    onClick={handleSkipPersonalization}
                    disabled={isSkipping || !role}
                    className="text-xs text-text-ghost hover:text-text-subtle transition-colors disabled:opacity-50"
                >
                    {isSkipping ? "Setting up…" : "Set up later →"}
                </button>
                <p className="text-xs text-text-subtle">
                    Students are directed to onboarding. Instructors and Admins go straight to their dashboards.
                </p>
            </motion.div>
        </motion.div>
    )
}