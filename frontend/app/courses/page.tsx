"use client"

import { useState } from "react"
import { motion } from "motion/react"
import {
    MagnifyingGlass,
    Clock,
    BookOpen,
    ArrowRight,
    CurrencyCircleDollar,
} from "@phosphor-icons/react"
import Link from "next/link"
import { getCourses } from "@/lib/api"
import { useApi } from "@/hooks/useApi"
import { PageLoader } from "@/components/lms/PageLoader"

const typeLabels: Record<string, string> = {
    BOOTCAMP: "Bootcamp",
    RECORDED_COURSE: "Recorded",
    SELF_PACED: "Self-Paced",
}

const typeColors: Record<string, string> = {
    BOOTCAMP: "bg-emerald-500/10 text-emerald-400",
    RECORDED_COURSE: "bg-blue-500/10 text-blue-400",
    SELF_PACED: "bg-amber-500/10 text-amber-400",
}

const gradients = [
    "from-emerald-500/20 to-cyan-500/20",
    "from-violet-500/20 to-purple-500/20",
    "from-amber-500/20 to-orange-500/20",
    "from-rose-500/20 to-pink-500/20",
    "from-blue-500/20 to-indigo-500/20",
    "from-teal-500/20 to-green-500/20",
]

function CourseGridSkeleton() {
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-default bg-surface-card p-5 animate-pulse">
                    <div className="mb-4 h-2 w-16 rounded-full bg-surface-mid" />
                    <div className="mb-2 h-4 w-24 rounded bg-surface-mid" />
                    <div className="mb-2 h-5 w-3/4 rounded bg-surface-mid" />
                    <div className="mb-1 h-3 w-full rounded bg-surface-mid" />
                    <div className="mb-4 h-3 w-2/3 rounded bg-surface-mid" />
                    <div className="flex gap-3">
                        <div className="h-3 w-16 rounded bg-surface-mid" />
                        <div className="h-3 w-16 rounded bg-surface-mid" />
                    </div>
                </div>
            ))}
        </div>
    )
}

export default function CoursesPage() {
    const [search, setSearch] = useState("")

    const { data, loading, error, refetch } = useApi(() => getCourses(), [])

    return (
        <main>
            {/* Hero */}
            <section className="relative w-full overflow-hidden px-6 py-20 md:py-28">
                <div className="pointer-events-none absolute inset-0 opacity-[0.025]"
                    style={{
                        backgroundImage:
                            "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
                        backgroundSize: "80px 80px",
                    }}
                />
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="mx-auto max-w-4xl text-center"
                >
                    <p className="mb-4 text-xs tracking-[0.2em] text-text-faint uppercase">
                        Start Learning
                    </p>
                    <h1 className="font-heading text-4xl font-light tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
                        AI Courses to
                        <br />
                        <span className="text-text-ghost">Launch Your Career</span>
                    </h1>
                    <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-text-muted sm:text-base">
                        Practical AI training programs that help you develop real-world skills in artificial intelligence,
                        data analytics, automation, and emerging technologies.
                    </p>
                </motion.div>
            </section>

            {/* Course Grid */}
            <section className="w-full px-6 pb-24">
                <div className="mx-auto max-w-6xl">
                    <div className="mb-8 flex flex-col gap-3 sm:flex-row">
                        <div className="relative flex-1">
                            <MagnifyingGlass size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-faint" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search courses..."
                                className="w-full rounded-xl border border-default bg-surface-elevated py-2.5 pl-9 pr-4 text-sm text-white placeholder:text-text-faint focus:border-white/[0.15] focus:outline-none"
                            />
                        </div>
                    </div>

                    <PageLoader
                        loading={loading}
                        error={error}
                        onRetry={() => refetch()}
                        skeleton={<CourseGridSkeleton />}
                        render={() => {
                            const courses = data?.courses ?? []
                            const filtered = courses.filter((c) => {
                                if (search && !c.title.toLowerCase().includes(search.toLowerCase())) return false
                                return true
                            })

                            return (
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    {filtered.map((course, i) => (
                                        <motion.div
                                            key={course.id}
                                            initial={{ opacity: 0, y: 16 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: i * 0.06 }}
                                        >
                                            <Link
                                                href="/sign-up"
                                                className="group block h-full rounded-xl border border-default bg-surface-card p-5 transition-all hover:border-hover hover:bg-surface-hover"
                                            >
                                                <div className={`mb-4 h-2 w-16 rounded-full bg-gradient-to-r ${gradients[i % gradients.length]}`} />
                                                <span
                                                    className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold uppercase ${typeColors[course.type] ?? "bg-surface-mid text-text-ghost"}`}
                                                >
                                                    {typeLabels[course.type] ?? course.type}
                                                </span>
                                                <h3 className="font-heading mt-2 text-lg font-semibold text-white group-hover:text-text-primary">
                                                    {course.title}
                                                </h3>
                                                <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-text-muted">
                                                    {course.description}
                                                </p>
                                                <div className="mt-4 flex items-center gap-3 text-sm text-text-subtle">
                                                    {course.duration && (
                                                        <span className="flex items-center gap-1">
                                                            <Clock size={12} />
                                                            {course.duration}
                                                        </span>
                                                    )}
                                                    {course.moduleCount !== undefined && (
                                                        <span className="flex items-center gap-1">
                                                            <BookOpen size={12} />
                                                            {course.moduleCount} modules
                                                        </span>
                                                    )}
                                                    <span className="uppercase">{course.language}</span>
                                                </div>
                                                <div className="mt-3 flex items-center justify-between">
                                                    <span className="flex items-center gap-1 text-sm font-semibold text-white">
                                                        <CurrencyCircleDollar size={14} />
                                                        PKR {course.price.toLocaleString()}
                                                    </span>
                                                    <span className="flex items-center gap-1 text-xs font-medium text-emerald-400 transition-all group-hover:gap-2">
                                                        Enroll Now
                                                        <ArrowRight size={12} />
                                                    </span>
                                                </div>
                                            </Link>
                                        </motion.div>
                                    ))}
                                </div>
                            )
                        }}
                    />
                </div>
            </section>
        </main>
    )
}
