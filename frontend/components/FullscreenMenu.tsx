"use client"

import { motion, AnimatePresence } from "motion/react"
import { X, ArrowUpRight } from "@phosphor-icons/react"
import Link from "next/link"
import { useSession } from "@/lib/auth-client"

const publicLinks = [
    { label: "Home", href: "/" },
    { label: "Services", href: "/services" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
]

const studentLinks = [
    { label: "Home", href: "/" },
    { label: "Dashboard", href: "/student" },
    { label: "My Courses", href: "/student/courses" },
    { label: "Content Studio", href: "/student/content" },
    { label: "Voice Tutor", href: "/student/talk" },
    { label: "AI Personal Tutor", href: "/student/tutor" },
    { label: "Account Profile", href: "/student/profile" },
]

const instructorLinks = [
    { label: "Home", href: "/" },
    { label: "Dashboard", href: "/instructor" },
    { label: "Student Directory", href: "/instructor/students" },
    { label: "Study Groups", href: "/instructor/groups" },
]

const adminLinks = [
    { label: "Home", href: "/" },
    { label: "Admin Panel", href: "/admin" },
    { label: "Course Management", href: "/admin/courses" },
]


const linkVariants = {
    hidden: (index: number) => ({
        opacity: 0,
        y: 20,
    }),
    visible: (index: number) => ({
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.5,
            delay: 0.2 + index * 0.08,
            ease: [0.215, 0.61, 0.355, 1] as const,
        },
    }),
    exit: (index: number) => ({
        opacity: 0,
        y: -10,
        transition: {
            duration: 0.2,
            delay: index * 0.04,
        },
    }),
}

const overlayVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { duration: 0.4, ease: "easeOut" as const },
    },
    exit: {
        opacity: 0,
        transition: { duration: 0.3, ease: "easeIn" as const },
    },
}

const userInfoVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
        opacity: 1,
        x: 0,
        transition: { duration: 0.5, delay: 0.1, ease: "easeOut" as const },
    },
}

interface FullscreenMenuProps {
    isOpen: boolean
    onClose: () => void
}

const FullscreenMenu = ({ isOpen, onClose }: FullscreenMenuProps) => {

    const { data: session } = useSession()
    let menuLinks = publicLinks
    const role = (session?.user as any)?.role?.toUpperCase()

    console.log(role);

    if (role === "ADMIN") {
        menuLinks = adminLinks
    } else if (role === "INSTRUCTOR") {
        menuLinks = instructorLinks
    } else if (role === "STUDENT") {
        menuLinks = studentLinks
    }

    return (
        <AnimatePresence mode="wait">
            {isOpen && (
                <motion.div
                    className="fixed inset-0 z-50 overflow-hidden"
                    variants={overlayVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                >
                    {/* Backdrop */}
                    <div className="absolute inset-0 bg-[#0a0a0b]/98 backdrop-blur-3xl" />

                    {/* Decorative elements */}
                    <div className="absolute top-[-10%] left-[-10%] h-[40%] w-[40%] rounded-full bg-violet-500/5 blur-[120px]" />
                    <div className="absolute bottom-[-10%] right-[-10%] h-[40%] w-[40%] rounded-full bg-emerald-500/5 blur-[120px]" />

                    {/* Close Button */}
                    <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        onClick={onClose}
                        className="absolute top-6 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-stronger bg-surface-mid text-text-muted transition-all hover:bg-white/10 hover:text-white md:top-10 md:right-10"
                        aria-label="Close menu"
                    >
                        <X size={24} weight="light" />
                    </motion.button>

                    <div className="relative z-10 flex h-full flex-col px-8 py-20 sm:px-12 md:px-20 lg:px-32">
                        {/* User Info Section */}
                        {session && (
                            <motion.div
                                variants={userInfoVariants}
                                initial="hidden"
                                animate="visible"
                                className="mb-12 flex items-center gap-4"
                            >
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-white/10 to-white/5 text-xl font-bold text-white shadow-xl">
                                    {session.user.name?.charAt(0)}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold tracking-[0.2em] text-violet-400 uppercase bg-violet-400/10 px-2 py-0.5 rounded-md">
                                            {(session.user as any).role}
                                        </span>
                                    </div>
                                    <h2 className="mt-1 text-xl font-light text-text-primary">
                                        {session.user.name}
                                    </h2>
                                    <p className="text-xs text-text-faint">{session.user.email}</p>
                                </div>
                            </motion.div>
                        )}

                        {/* Navigation Links */}
                        <nav className="flex-1">
                            <div className="flex flex-col gap-2">
                                {menuLinks.map((link, index) => (
                                    <motion.div
                                        key={link.label}
                                        custom={index}
                                        variants={linkVariants}
                                        initial="hidden"
                                        animate="visible"
                                        exit="exit"
                                    >
                                        <Link
                                            href={link.href}
                                            onClick={onClose}
                                            className="group flex items-center justify-between border-b border-white/[0.03] py-4 transition-all hover:border-default sm:py-6 md:py-7"
                                        >
                                            <div className="flex items-baseline gap-5 sm:gap-8">
                                                <span className="font-mono text-xs tracking-widest text-text-fainter">
                                                    {String(index + 1).padStart(2, '0')}
                                                </span>
                                                <span className="text-4xl font-extralight tracking-tight text-text-muted transition-all duration-500 group-hover:translate-x-2 group-hover:text-white sm:text-5xl md:text-6xl lg:text-7xl">
                                                    {link.label}
                                                </span>
                                            </div>
                                            <ArrowUpRight
                                                size={32}
                                                weight="thin"
                                                className="opacity-0 -translate-y-4 translate-x-4 transition-all duration-500 group-hover:opacity-40 group-hover:translate-y-0 group-hover:translate-x-0"
                                            />
                                        </Link>
                                    </motion.div>
                                ))}
                            </div>
                        </nav>

                        {/* Footer info */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.8 }}
                            className="mt-auto pt-8 flex flex-col sm:flex-row justify-between items-end sm:items-center border-t border-light text-xs uppercase tracking-[0.2em] text-text-fainter"
                        >
                            <span>© 2024 atomcamp AI</span>
                            <div className="flex gap-6 mt-4 sm:mt-0">
                                <span className="hover:text-text-subtle cursor-pointer transition-colors">Privacy</span>
                                <span className="hover:text-text-subtle cursor-pointer transition-colors">Terms</span>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}

export default FullscreenMenu
