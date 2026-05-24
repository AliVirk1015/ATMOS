"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "motion/react"
import { signUp, signIn } from "@/lib/auth-client"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { GithubLogo, GoogleLogo, EnvelopeSimple, Lock, User, ArrowRight, Spinner } from "@phosphor-icons/react"

export default function SignUpPage() {
    const router = useRouter()
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [socialLoading, setSocialLoading] = useState<string | null>(null)

    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!name || !email || !password) {
            toast.error("Please fill in all fields")
            return
        }
        if (password.length < 8) {
            toast.error("Password must be at least 8 characters")
            return
        }
        setIsLoading(true)
        try {
            const { error } = await signUp.email({ name, email, password })
            if (error) {
                toast.error(error.message || "Failed to create account")
            } else {
                toast.success("Account created successfully!")
                router.push("/register")
            }
        } catch {
            toast.error("Something went wrong. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    const handleSocialSignIn = async (provider: "github" | "google") => {
        setSocialLoading(provider)
        try {
            await signIn.social({ provider, callbackURL: "/register" })
        } catch {
            toast.error(`Failed to sign up with ${provider}`)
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
                    Create your account
                </h1>
                <p className="mt-2 text-sm text-text-subtle">
                    Get started building with AI agents
                </p>
            </motion.div>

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

            {/* Divider */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.4 }}
                className="my-6 flex items-center gap-4"
            >
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-xs text-text-faint">or sign up with email</span>
                <div className="h-px flex-1 bg-white/10" />
            </motion.div>

            {/* Sign Up Form */}
            <motion.form
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.4 }}
                onSubmit={handleSignUp}
                className="flex flex-col gap-4"
            >
                <div className="relative">
                    <User
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-ghost"
                    />
                    <Input
                        type="text"
                        id="signup-name"
                        placeholder="Full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="h-11 rounded-xl border-stronger bg-surface-mid pl-10 text-white placeholder:text-text-faint focus-visible:border-emerald-500/50 focus-visible:ring-emerald-500/20"
                    />
                </div>

                <div className="relative">
                    <EnvelopeSimple
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-ghost"
                    />
                    <Input
                        type="email"
                        id="signup-email"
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
                        id="signup-password"
                        placeholder="Min. 8 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="h-11 rounded-xl border-stronger bg-surface-mid pl-10 text-white placeholder:text-text-faint focus-visible:border-emerald-500/50 focus-visible:ring-emerald-500/20"
                    />
                </div>

                <Button
                    type="submit"
                    disabled={isLoading}
                    className="group mt-2 h-11 w-full rounded-xl bg-white text-sm font-medium text-black transition-all hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isLoading ? (
                        <Spinner size={16} className="animate-spin" />
                    ) : (
                        <>
                            Create Account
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
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.4 }}
                className="mt-8 text-center text-sm text-text-muted"
            >
                Already have an account?{" "}
                <Link
                    href="/sign-in"
                    className="text-text-secondary transition-colors hover:text-white"
                >
                    Sign in
                </Link>
            </motion.p>
        </motion.div>
    )
}