"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
    BookOpen, MagnifyingGlass, CheckCircle,
    Clock, Tag, Pencil, XCircle, CurrencyDollar,
} from "@phosphor-icons/react";
import { getCourses, CourseListResponse } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { PageLoader } from "@/components/lms/PageLoader";
import AdminCoursesSkeleton from "@/components/skeletons/AdminCoursesSkeleton";

function getStatusBadge(status: string) {
    switch (status) {
        case "PUBLISHED": return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
        case "DRAFT": return "bg-amber-500/10 text-amber-400 border-amber-500/20";
        default: return "bg-surface-mid text-text-ghost border-stronger";
    }
}

function getTypeBadge(type: string) {
    switch (type) {
        case "BOOTCAMP": return "bg-violet-500/10 text-violet-400 border-violet-500/20";
        case "RECORDED_COURSE": return "bg-blue-500/10 text-blue-400 border-blue-500/20";
        default: return "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
    }
}

function formatType(type: string) {
    return type.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatPKR(value: number) {
    return `PKR ${value.toLocaleString()}`;
}

export default function AdminCoursesPage() {
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editTitle, setEditTitle] = useState("");
    const [editDescription, setEditDescription] = useState("");

    const { data, loading, error, refetch, setData } = useApi(
        () => getCourses({ status: statusFilter !== "ALL" ? statusFilter : undefined }),
        [statusFilter],
    );

    const handleStartEdit = (course: CourseListResponse["courses"][0]) => {
        setEditingId(course.id);
        setEditTitle(course.title);
        setEditDescription(course.description);
    };

    const handleSaveEdit = (courseId: string) => {
        setData((prev) => {
            if (!prev) return prev;
            return { ...prev, courses: prev.courses.map((c) =>
                c.id === courseId ? { ...c, title: editTitle, description: editDescription } : c,
            )};
        });
        setEditingId(null);
    };

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
                className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Course Management</h1>
                    <p className="mt-1 text-sm text-text-subtle">{(data?.courses ?? []).length} courses in the platform</p>
                </div>
            </motion.div>

            <PageLoader
                loading={loading}
                error={error}
                onRetry={() => refetch()}
                skeleton={<AdminCoursesSkeleton />}
                empty={
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-16">
                        <BookOpen size={48} className="mb-4 text-text-fainter" />
                        <p className="text-lg font-medium text-text-ghost">No courses found</p>
                        <p className="text-sm text-text-fainter">Try adjusting your search or filters</p>
                    </div>
                }
                render={() => {
                    const courses = data?.courses ?? [];
                    const filtered = courses.filter((c) => {
                        const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
                            c.description.toLowerCase().includes(search.toLowerCase());
                        const matchType = typeFilter === "ALL" || c.type === typeFilter;
                        const matchStatus = statusFilter === "ALL" || c.status === statusFilter;
                        return matchSearch && matchType && matchStatus;
                    });

                    return (
                        <>
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.4 }}
                                className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                <div className="relative flex-1">
                                    <MagnifyingGlass size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-faint" />
                                    <input type="text" placeholder="Search courses…" value={search} onChange={(e) => setSearch(e.target.value)}
                                        className="h-9 w-full rounded-lg border border-default bg-surface-elevated pl-9 pr-3 text-sm text-white placeholder:text-text-fainter focus:border-emerald-500/30 focus:outline-none" />
                                </div>
                                <div className="flex gap-2">
                                    <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
                                        className="h-9 rounded-lg border border-default bg-surface-elevated px-3 text-xs text-text-secondary focus:outline-none">
                                        <option value="ALL">All Types</option>
                                        <option value="BOOTCAMP">Bootcamp</option>
                                        <option value="RECORDED_COURSE">Recorded</option>
                                        <option value="SELF_PACED">Self-Paced</option>
                                    </select>
                                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                                        className="h-9 rounded-lg border border-default bg-surface-elevated px-3 text-xs text-text-secondary focus:outline-none">
                                        <option value="ALL">All Status</option>
                                        <option value="PUBLISHED">Published</option>
                                        <option value="DRAFT">Draft</option>
                                        <option value="ARCHIVED">Archived</option>
                                    </select>
                                </div>
                            </motion.div>

                            <div className="grid gap-4 md:grid-cols-2">
                                {filtered.map((course, i) => {
                                    const isEditing = editingId === course.id;
                                    return (
                                        <motion.div key={course.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.15 + i * 0.04, duration: 0.4 }}
                                            className="rounded-2xl border border-default bg-surface-card p-5 hover:border-white/[0.1]">
                                            <div className="mb-3 flex items-start justify-between">
                                                <div className="flex-1">
                                                    {isEditing ? (
                                                        <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)}
                                                            className="mb-1 w-full rounded border border-white/[0.1] bg-white/[0.05] px-2 py-1 text-sm font-semibold text-white focus:outline-none" />
                                                    ) : (
                                                        <h3 className="text-base font-semibold text-white">{course.title}</h3>
                                                    )}
                                                    <div className="mt-1 flex flex-wrap gap-1.5">
                                                        <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold uppercase ${getStatusBadge(course.status)}`}>
                                                            {course.status}
                                                        </span>
                                                        <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs ${getTypeBadge(course.type)}`}>
                                                            {formatType(course.type)}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="ml-3 flex gap-1">
                                                    {isEditing ? (
                                                        <>
                                                            <button onClick={() => handleSaveEdit(course.id)}
                                                                className="flex h-7 w-7 items-center justify-center rounded-lg text-emerald-400 hover:bg-emerald-500/10">
                                                                <CheckCircle size={14} weight="fill" />
                                                            </button>
                                                            <button onClick={() => setEditingId(null)}
                                                                className="flex h-7 w-7 items-center justify-center rounded-lg text-red-400 hover:bg-red-500/10">
                                                                <XCircle size={14} weight="fill" />
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <button onClick={() => handleStartEdit(course)}
                                                            className="flex h-7 w-7 items-center justify-center rounded-lg text-text-faint hover:bg-surface-subtle hover:text-text-muted">
                                                            <Pencil size={13} />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            {isEditing ? (
                                                <textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)}
                                                    rows={2} className="mb-3 w-full rounded border border-white/[0.1] bg-white/[0.05] px-2 py-1 text-xs text-text-secondary focus:outline-none" />
                                            ) : (
                                                <p className="mb-3 line-clamp-2 text-sm leading-relaxed text-text-muted">{course.description}</p>
                                            )}

                                            {course.tags?.length > 0 && (
                                                <div className="mb-4 flex flex-wrap gap-1">
                                                    {course.tags.map((tag) => (
                                                        <span key={tag} className="rounded-full border border-default bg-surface-card px-2 py-0.5 text-xs text-text-faint">
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}

                                            <div className="grid grid-cols-3 gap-3 rounded-xl border border-white/[0.04] bg-white/[0.01] p-3">
                                                <div className="text-center">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <BookOpen size={12} className="text-blue-400" />
                                                        <span className="text-sm font-bold text-white">{course.moduleCount}</span>
                                                    </div>
                                                    <p className="mt-0.5 text-xs text-text-faint">Modules</p>
                                                </div>
                                                <div className="text-center">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <Tag size={12} className="text-text-ghost" />
                                                        <span className="text-sm font-bold text-white uppercase">{course.language}</span>
                                                    </div>
                                                    <p className="mt-0.5 text-xs text-text-faint">Language</p>
                                                </div>
                                                <div className="text-center">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <CurrencyDollar size={12} className="text-amber-400" />
                                                        <span className="text-sm font-bold text-white">{(course.price / 1000).toFixed(0)}K</span>
                                                    </div>
                                                    <p className="mt-0.5 text-xs text-text-faint">Price</p>
                                                </div>
                                            </div>

                                            <div className="mt-3 flex items-center justify-between">
                                                <div className="flex items-center gap-2 text-xs text-text-faint">
                                                    <Clock size={11} />
                                                    {course.duration ?? "Self-paced"}
                                                </div>
                                                <span className="text-xs font-semibold text-emerald-400">{formatPKR(course.price)}</span>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>

                            {filtered.length === 0 && (
                                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-16">
                                    <BookOpen size={48} className="mb-4 text-text-fainter" />
                                    <p className="text-lg font-medium text-text-ghost">No courses found</p>
                                    <p className="text-sm text-text-fainter">Try adjusting your search or filters</p>
                                </div>
                            )}
                        </>
                    );
                }}
            />
        </div>
    );
}