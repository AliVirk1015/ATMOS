"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "motion/react"
import { signIn, signOut } from "@/lib/auth-client"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { GithubLogo, GoogleLogo, EnvelopeSimple, Lock, ArrowRight, Spinner } from "@phosphor-icons/react"
import { syncRoleCookie, getUserProfileByUserId } from "@/actions/auth.actions"

export default function SignInPage() {
    const router = useRouter()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [socialLoading, setSocialLoading] = useState<string | null>(null)
    const [activeTab, setActiveTab] = useState<"user" | "admin">("user")

    const handleEmailSignIn = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!email || !password) {
            toast.error("Please fill in all fields")
            return
        }
        setIsLoading(true)
        let dest = ""
        try {
            const result = await signIn.email({ email, password })

            if (result.error) {
                toast.error(result.error.message || "Invalid credentials")
                setIsLoading(false)
                return
            }

            const userId = result.data?.user?.id
            if (!userId) {
                toast.error("Account found but user ID is missing. Please contact support.")
                setIsLoading(false)
                return
            }

            const role = await syncRoleCookie(userId).catch(err => {
                console.error("SyncRoleCookie failed on client:", err)
                return activeTab === "admin" ? "ADMIN" : null
            })

            if (!role && activeTab !== "admin") {
                // Check if profile exists in DB before assuming /register
                const profile = await getUserProfileByUserId(userId)
                if (profile?.role) {
                    toast.success(`Logged in successfully as ${(profile.role as string).toLowerCase()}`)
                    const r = (profile.role as string).toUpperCase()
                    dest = r === "ADMIN" ? "/admin" : r === "INSTRUCTOR" ? "/instructor" : "/student"
                    // Re-attempt cookie sync
                    await syncRoleCookie(userId).catch(() => { })
                } else {
                    toast.success("Login successful! Let's set up your profile.")
                    dest = "/register"
                }
            } else {
                // Determine destination
                const finalRole = role || (activeTab === "admin" ? "ADMIN" : "STUDENT")

                if (activeTab === "admin" && finalRole !== "ADMIN") {
                    toast.error("Access denied. This portal is for administrators only.")
                    await signOut()
                    setIsLoading(false)
                    return
                }

                toast.success(`Logged in successfully as ${finalRole.toLowerCase()}`)
                dest = finalRole === "ADMIN" ? "/admin" : finalRole === "INSTRUCTOR" ? "/instructor" : "/student"
            }
        } catch (error: any) {
            if (error?.message?.includes("NEXT_REDIRECT")) {
                return
            }
            console.error("Critical Sign-in error:", error)
            setIsLoading(false)
            return
        }

        if (dest) {
            router.push(dest)
            router.refresh()
        }
    }

    const handleSocialSignIn = async (provider: "github" | "google") => {
        setSocialLoading(provider)
        try {
            await signIn.social({ provider, callbackURL: "/" })
        } catch (error) {
            console.error("Sign-in error:", error)
            toast.error(`Failed to sign in with ${provider}`)
            setSocialLoading(null)
        }
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="flex flex-col"
        >
            {/* Header */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.4 }}
            >
                <h1 className="font-heading text-3xl font-semibold tracking-tight text-white">
                    Welcome back
                </h1>
                <p className="mt-2 text-sm text-text-subtle">
                    Sign in to your account to continue
                </p>
            </motion.div>

            {/* Tabs */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.4 }}
                className="mt-6 flex rounded-xl border border-stronger bg-surface-mid p-1"
            >
                <button
                    onClick={() => setActiveTab("user")}
                    className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${activeTab === "user"
                        ? "bg-white/10 text-white shadow-sm"
                        : "text-text-subtle hover:text-text-secondary"
                        }`}
                >
                    Student / Instructor
                </button>
                <button
                    onClick={() => setActiveTab("admin")}
                    className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${activeTab === "admin"
                        ? "bg-amber-500/20 text-amber-400 shadow-sm"
                        : "text-text-subtle hover:text-text-secondary"
                        }`}
                >
                    Admin Portal
                </button>
            </motion.div>

            {/* Social Buttons — only for user tab */}
            {activeTab === "user" && (
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.4 }}
                    className="mt-8 flex flex-col gap-3 sm:flex-row"
                >
                    <Button
                        type="button"
                        variant="outline"
                        disabled={socialLoading !== null}
                        onClick={() => handleSocialSignIn("github")}
                        className="flex h-11 flex-1 items-center justify-center gap-2.5 rounded-xl border-stronger bg-surface-mid text-sm text-text-secondary transition-all hover:bg-white/10 hover:text-white"
                    >
                        {socialLoading === "github" ? (
                            <Spinner size={18} className="animate-spin" />
                        ) : (
                            <GithubLogo size={18} weight="fill" />
                        )}
                        GitHub
                    </Button>

                    <Button
                        type="button"
                        variant="outline"
                        disabled={socialLoading !== null}
                        onClick={() => handleSocialSignIn("google")}
                        className="flex h-11 flex-1 items-center justify-center gap-2.5 rounded-xl border-stronger bg-surface-mid text-sm text-text-secondary transition-all hover:bg-white/10 hover:text-white"
                    >
                        {socialLoading === "google" ? (
                            <Spinner size={18} className="animate-spin" />
                        ) : (
                            <GoogleLogo size={18} weight="bold" />
                        )}
                        Google
                    </Button>
                </motion.div>
            )}

            {/* Divider */}
            {activeTab === "user" && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.4 }}
                    className="my-6 flex items-center gap-4"
                >
                    <div className="h-px flex-1 bg-white/10" />
                    <span className="text-xs text-text-faint">or continue with email</span>
                    <div className="h-px flex-1 bg-white/10" />
                </motion.div>
            )}

            {activeTab === "admin" && <div className="mt-6" />}

            {/* Email Form */}
            <motion.form
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.4 }}
                onSubmit={handleEmailSignIn}
                className="flex flex-col gap-4"
            >
                <div className="relative">
                    <EnvelopeSimple
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-ghost"
                    />
                    <Input
                        type="email"
                        id="signin-email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="h-11 rounded-xl border-stronger bg-surface-mid pl-10 text-white placeholder:text-text-faint focus-visible:border-emerald-500/50 focus-visible:ring-emerald-500/20"
                    />
                </div>

                <div className="relative">
                    <Lock
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-ghost"
                    />
                    <Input
                        type="password"
                        id="signin-password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="h-11 rounded-xl border-stronger bg-surface-mid pl-10 text-white placeholder:text-text-faint focus-visible:border-emerald-500/50 focus-visible:ring-emerald-500/20"
                    />
                </div>

                <Button
                    type="submit"
                    disabled={isLoading}
                    className={`group mt-2 h-11 w-full rounded-xl text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${activeTab === "admin"
                        ? "bg-amber-500 text-black hover:bg-amber-400"
                        : "bg-white text-black hover:bg-white/90"
                        }`}
                >
                    {isLoading ? (
                        <Spinner size={16} className="animate-spin" />
                    ) : (
                        <>
                            Sign In
                            <ArrowRight
                                size={14}
                                weight="bold"
                                className="ml-2 transition-transform group-hover:translate-x-0.5"
                            />
                        </>
                    )}
                </Button>
            </motion.form>

            {/* Footer link */}
            {activeTab === "user" && (
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5, duration: 0.4 }}
                    className="mt-8 text-center text-sm text-text-muted"
                >
                    Don&apos;t have an account?{" "}
                    <Link
                        href="/sign-up"
                        className="text-text-secondary transition-colors hover:text-white"
                    >
                        Create one
                    </Link>
                </motion.p>
            )}
        </motion.div>
    )
}