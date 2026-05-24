"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { MagnifyingGlass, Clock, ArrowRight, BookOpen } from "@phosphor-icons/react";
import Link from "next/link";
import { getCourses } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { PageLoader } from "@/components/lms/PageLoader";
import CourseGridSkeleton from "@/components/skeletons/CourseGridSkeleton";

const typeLabels: Record<string, string> = {
    BOOTCAMP: "Bootcamp",
    RECORDED_COURSE: "Recorded",
    SELF_PACED: "Self-Paced",
};
const typeColors: Record<string, string> = {
    BOOTCAMP: "bg-emerald-500/10 text-emerald-400",
    RECORDED_COURSE: "bg-blue-500/10 text-blue-400",
    SELF_PACED: "bg-amber-500/10 text-amber-400",
};
const gradients = [
    "from-emerald-500/20 to-cyan-500/20",
    "from-violet-500/20 to-purple-500/20",
    "from-amber-500/20 to-orange-500/20",
    "from-rose-500/20 to-pink-500/20",
    "from-blue-500/20 to-indigo-500/20",
    "from-teal-500/20 to-green-500/20",
];

export default function CoursesPage() {
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState<string | null>(null);

    const { data, loading, error, refetch } = useApi(() => getCourses(), []);

    return (
        <PageLoader
            loading={loading}
            error={error}
            onRetry={() => refetch()}
            skeleton={<CourseGridSkeleton />}
            render={() => {
                const courses = data?.courses ?? [];
                const filtered = courses.filter((c) => {
                    if (search && !c.title.toLowerCase().includes(search.toLowerCase())) return false;
                    if (typeFilter && c.type !== typeFilter) return false;
                    return true;
                });

                return (
                    <div className="space-y-6">
                        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
                            <h1 className="font-heading text-2xl font-bold text-white">Courses</h1>
                            <p className="mt-1 text-sm text-text-subtle">{courses.length} programs available — start learning today</p>
                        </motion.div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <div className="relative flex-1">
                                <MagnifyingGlass size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-faint" />
                                <input value={search} onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search courses..."
                                    className="w-full rounded-xl border border-default bg-surface-elevated py-2.5 pl-9 pr-4 text-sm text-white placeholder:text-text-faint focus:border-white/[0.15] focus:outline-none" />
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => setTypeFilter(null)}
                                    className={`rounded-lg px-3 py-2 text-xs font-medium transition-all ${!typeFilter ? "bg-white/[0.1] text-white" : "text-text-ghost hover:text-text-muted"}`}>
                                    All
                                </button>
                                {["BOOTCAMP", "RECORDED_COURSE", "SELF_PACED"].map((t) => (
                                    <button key={t} onClick={() => setTypeFilter(typeFilter === t ? null : t)}
                                        className={`rounded-lg px-3 py-2 text-xs font-medium transition-all ${typeFilter === t ? "bg-white/[0.1] text-white" : "text-text-ghost hover:text-text-muted"}`}>
                                        {typeLabels[t]}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {filtered.map((course, i) => (
                                <motion.div key={course.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                                    <Link href={`/student/courses/${course.id}`}
                                        className="group block h-full rounded-xl border border-default bg-surface-card p-5 transition-all hover:border-hover hover:bg-surface-hover">
                                        <div className={`mb-4 h-2 w-16 rounded-full bg-gradient-to-r ${gradients[i % gradients.length]}`} />
                                        <span className={`inline-block rounded-md px-2 py-0.5 text-sm font-semibold uppercase ${typeColors[course.type] ?? "bg-surface-mid text-text-ghost"}`}>
                                            {typeLabels[course.type] ?? course.type}
                                        </span>
                                        <h3 className="font-heading mt-2 text-lg font-semibold text-white group-hover:text-text-primary">{course.title}</h3>
                                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-text-muted">{course.description}</p>
                                        <div className="mt-4 flex items-center gap-3 text-sm text-text-subtle">
                                            <span className="flex items-center gap-1"><Clock size={12} />{course.duration ?? "Self-paced"}</span>
                                            <span className="flex items-center gap-1"><BookOpen size={12} />{course.moduleCount} modules</span>
                                            <span className="uppercase">{course.language}</span>
                                        </div>
                                        <div className="mt-3 flex items-center justify-between">
                                            <span className="text-sm font-semibold text-white">PKR {course.price.toLocaleString()}</span>
                                            <ArrowRight size={14} className="text-text-faint transition-transform group-hover:translate-x-1" />
                                        </div>
                                        {course.enrollmentStatus && (
                                            <div className="mt-2">
                                                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-400">
                                                    {course.enrollmentStatus}
                                                </span>
                                            </div>
                                        )}
                                    </Link>
                                </motion.div>
                            ))}
                        </div>

                        {filtered.length === 0 && (
                            <div className="py-20 text-center text-sm text-text-subtle">No courses match your search.</div>
                        )}
                    </div>
                );
            }}
        />
    );
}