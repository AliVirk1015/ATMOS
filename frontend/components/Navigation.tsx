"use client"

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { SignIn, SignOut, Spinner, CaretDown } from "@phosphor-icons/react"
import { useSession, signOut } from "@/lib/auth-client"
import { Button } from "./ui/button"
import { toast } from "sonner"
import { signOutAdmin } from "@/actions/auth.actions"

const Navigation = () => {
    const [loggingOut, setLoggingOut] = useState(false)
    const [isFeaturesOpen, setIsFeaturesOpen] = useState(false)
    const { data: session, isPending } = useSession()
    const router = useRouter()
    const pathname = usePathname()
    const dropdownRef = useRef<HTMLDivElement>(null)

    const [dbRole, setDbRole] = useState<string | null>(null)

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsFeaturesOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    useEffect(() => {
        if (session?.user) {
            import("@/actions/user.actions").then(({ getCurrentUserWithRole }) => {
                getCurrentUserWithRole().then((res) => {
                    if (res?.user?.role) {
                        setDbRole(res.user.role)
                    }
                })
            })
        }
    }, [session?.user])

    const handleLogout = async () => {
        setLoggingOut(true)
        try {
            await signOut()
            await signOutAdmin()
            toast.success("Signed out successfully")
            router.push("/")
            router.refresh()
        } catch {
            toast.error("Failed to sign out")
        } finally {
            setLoggingOut(false)
        }
    }

    const role = dbRole?.toUpperCase() || null
    let dashboardPath = "/"
    if (role === "ADMIN") dashboardPath = "/admin"
    else if (role === "INSTRUCTOR") dashboardPath = "/instructor"
    else if (role === "STUDENT") dashboardPath = "/student"

    const isDashboardRoute = pathname.startsWith("/student") || pathname.startsWith("/instructor") || pathname.startsWith("/admin")

    if (isDashboardRoute) return null

    return (
        <>
            <nav className="sticky top-0 z-50 w-full bg-surface-page/80 backdrop-blur-md border-b border-light flex items-center justify-between md:px-10 px-5 py-5">
                <div className="flex items-center gap-10">
                    <Link href={dashboardPath}>
                        <Image src="/agentPic.avif" alt="Logo" width={200} height={50} className="hover:opacity-80 transition-opacity" />
                    </Link>

                    {!isDashboardRoute && !isPending && (
                        <div className="hidden lg:flex items-center gap-8">
                            {!session ? (
                                <>
                                    <Link href="/about" className="text-base font-medium text-text-muted hover:text-white transition-colors">About Us</Link>
                                    <Link href="/courses" className="text-base font-medium text-text-muted hover:text-white transition-colors">Courses</Link>
                                    <Link href="/features" className="text-base font-medium text-text-muted hover:text-white transition-colors">Features</Link>
                                </>
                            ) : (
                                <>
                                    {role === "STUDENT" && (
                                        <>
                                            <Link href="/student/courses" className="text-base font-medium text-text-muted hover:text-white transition-colors">My Courses</Link>
                                            <Link href="/student/content" className="text-base font-medium text-text-muted hover:text-white transition-colors">Content Studio</Link>
                                            <div className="relative" ref={dropdownRef}>
                                                <button
                                                    onClick={() => setIsFeaturesOpen(!isFeaturesOpen)}
                                                    className="flex items-center gap-1 text-base font-medium text-text-muted hover:text-white transition-colors focus:outline-none"
                                                >
                                                    Features
                                                    <CaretDown
                                                        size={14}
                                                        className={`transition-transform duration-200 ${isFeaturesOpen ? "rotate-180 text-white" : ""}`}
                                                    />
                                                </button>
                                                {isFeaturesOpen && (
                                                    <div className="absolute top-full left-0 mt-2 w-48 rounded-xl border border-light bg-[#141517] p-1.5 shadow-xl z-50 flex flex-col gap-0.5">
                                                        <Link
                                                            href="/student/talk"
                                                            onClick={() => setIsFeaturesOpen(false)}
                                                            className="px-3 py-2 text-sm rounded-lg text-text-muted hover:text-white hover:bg-surface-mid transition-colors"
                                                        >
                                                            Voice Tutor
                                                        </Link>
                                                        <Link
                                                            href="/student/podcasts"
                                                            onClick={() => setIsFeaturesOpen(false)}
                                                            className="px-3 py-2 text-sm rounded-lg text-text-muted hover:text-white hover:bg-surface-mid transition-colors"
                                                        >
                                                            Podcasts
                                                        </Link>
                                                    </div>
                                                )}
                                            </div>
                                        </>
                                    )}
                                    {role === "INSTRUCTOR" && (
                                        <>
                                            <Link href="/instructor" className="text-base font-medium text-text-muted hover:text-white transition-colors">Overview</Link>
                                            <Link href="/instructor/students" className="text-base font-medium text-text-muted hover:text-white transition-colors">Students</Link>
                                            <Link href="/instructor/groups" className="text-base font-medium text-text-muted hover:text-white transition-colors">Groups</Link>
                                        </>
                                    )}
                                    {role === "ADMIN" && (
                                        <>
                                            <Link href="/admin" className="text-base font-medium text-text-muted hover:text-white transition-colors">Dashboard</Link>
                                            <Link href="/admin/courses" className="text-base font-medium text-text-muted hover:text-white transition-colors">Courses</Link>
                                        </>
                                    )}
                                </>
                            )}
                        </div>
                    )}
                </div>
                <div className="flex items-center px-5 gap-3">
                    {isPending ? (
                        <div className="flex h-10 w-10 items-center justify-center">
                            <Spinner size={18} className="animate-spin text-text-subtle" />
                        </div>
                    ) : session ? (
                        <div className="flex items-center gap-3">
                            <Button
                                onClick={handleLogout}
                                disabled={loggingOut}
                                className="flex h-10 items-center gap-2 rounded-full border border-stronger bg-surface-mid px-4 text-sm text-text-secondary transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
                            >
                                {loggingOut ? (
                                    <Spinner size={16} className="animate-spin" />
                                ) : (
                                    <SignOut size={16} weight="bold" />
                                )}
                                <span className="hidden md:inline">Sign Out</span>
                            </Button>
                        </div>
                    ) : (
                        <Link href="/sign-in">
                            <Button className="flex h-10 items-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-black transition-all hover:bg-white/90">
                                <SignIn size={16} weight="bold" />
                                <span className="hidden sm:inline">Sign In</span>
                            </Button>
                        </Link>
                    )}
                </div>
            </nav>
        </>
    )
}

export default Navigation;
