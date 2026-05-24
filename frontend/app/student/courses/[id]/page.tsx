"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useParams, useRouter } from "next/navigation";
import { BookOpen, Clock, Play, ArrowRight, Spinner, CheckCircle } from "@phosphor-icons/react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { getCourses, getCourseModules, getModuleLessons, enrollInCourse } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { PageLoader } from "@/components/lms/PageLoader";
import CourseDetailSkeleton from "@/components/skeletons/CourseDetailSkeleton";
import { toast } from "sonner";

const typeColors: Record<string, string> = {
    BOOTCAMP: "bg-emerald-500/10 text-emerald-400",
    RECORDED_COURSE: "bg-blue-500/10 text-blue-400",
    SELF_PACED: "bg-amber-500/10 text-amber-400",
};

const contentTypeIcon: Record<string, string> = {
    VIDEO: "▶",
    TEXT: "📄",
    INTERACTIVE: "⚡",
    QUIZ: "📝",
};

export default function CourseDetailPage() {
    const { data: session } = useSession();
    const userId = session?.user?.id ?? "";
    const params = useParams();
    const router = useRouter();
    const courseId = params.id as string;

    const coursesApi = useApi(() => getCourses(), []);
    const course = coursesApi.data?.courses.find((c) => c.id === courseId) ?? null;

    const modulesApi = useApi(() => getCourseModules(courseId), [courseId]);

    const [lessonMap, setLessonMap] = useState<Record<string, any[]>>({});
    const [expandedModule, setExpandedModule] = useState<string | null>(null);
    const [enrolling, setEnrolling] = useState(false);

    const loadLessons = async (moduleId: string) => {
        if (lessonMap[moduleId]) return;
        try {
            const data = await getModuleLessons(courseId, moduleId);
            setLessonMap((prev) => ({ ...prev, [moduleId]: data.lessons }));
        } catch {}
    };

    const handleToggleModule = (moduleId: string) => {
        if (expandedModule === moduleId) {
            setExpandedModule(null);
        } else {
            setExpandedModule(moduleId);
            loadLessons(moduleId);
        }
    };

    const handleEnroll = async () => {
        setEnrolling(true);
        try {
            await enrollInCourse(courseId, userId);
            coursesApi.setData((prev) => {
                if (!prev) return prev;
                return { ...prev, courses: prev.courses.map((c) =>
                    c.id === courseId ? { ...c, enrollmentStatus: "ACTIVE" as any } : c) };
            });
            toast.success("Successfully enrolled in course!");
        } catch (error: any) {
            const msg = error.detail || error.message || "";
            if (error.status === 400 && msg.includes("User profile not found")) {
                toast.error("Please complete your profile to enroll");
                router.push("/register");
            } else {
                toast.error(msg || "Failed to enroll. Please try again.");
            }
        }
        setEnrolling(false);
    };

    const loading = coursesApi.loading || modulesApi.loading;

    return (
        <PageLoader
                loading={loading}
                error={modulesApi.error}
                onRetry={() => modulesApi.refetch()}
                skeleton={<CourseDetailSkeleton />}
                render={() => {
                    const modules = modulesApi.data?.modules ?? [];
                    const isEnrolled = !!course?.enrollmentStatus;

                return (
                    <div className="space-y-6">
                        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
                            className="rounded-xl border border-default bg-surface-card p-6">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                <div>
                                    {course && (
                                        <span className={`rounded-md px-2 py-0.5 text-xs font-semibold uppercase ${typeColors[course.type] ?? "bg-surface-mid text-text-ghost"}`}>
                                            {course.type.replace(/_/g, " ")}
                                        </span>
                                    )}
                                    <h1 className="font-heading mt-2 text-2xl font-bold text-white">
                                        {course?.title ?? "Loading…"}
                                    </h1>
                                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-subtle">
                                        {course?.description}
                                    </p>
                                    <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-text-ghost">
                                        {course?.duration && <span className="flex items-center gap-1"><Clock size={14} />{course.duration}</span>}
                                        <span className="flex items-center gap-1"><BookOpen size={14} />{modules.length} modules</span>
                                        {course?.instructor && <span>by {course.instructor.name}</span>}
                                        {course?.language && <span className="uppercase">{course.language}</span>}
                                    </div>
                                </div>
                                {!isEnrolled ? (
                                    <button onClick={handleEnroll} disabled={enrolling}
                                        className="shrink-0 rounded-xl bg-white px-6 py-3 text-sm font-medium text-black hover:bg-white/90 disabled:opacity-50 flex items-center gap-2">
                                        {enrolling ? <Spinner size={14} className="animate-spin" /> : null}
                                        Enroll Now <ArrowRight size={16} />
                                    </button>
                                ) : (
                                    <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400">
                                        <CheckCircle size={14} weight="fill" /> Enrolled
                                    </span>
                                )}
                            </div>
                            {course?.tags && course.tags.length > 0 && (
                                <div className="mt-4 flex flex-wrap gap-2">
                                    {course.tags.map((tag) => (
                                        <span key={tag} className="rounded-md bg-surface-hover px-2 py-0.5 text-xs text-text-ghost">#{tag}</span>
                                    ))}
                                </div>
                            )}
                        </motion.div>

                        <div className="space-y-3">
                            <h2 className="text-sm font-medium text-text-muted">Course Modules</h2>
                            {modules.length === 0 && (
                                <p className="text-sm text-text-subtle">No modules available yet.</p>
                            )}
                            {modules.map((mod, i) => {
                                const isExpanded = expandedModule === mod.id;
                                const lessons = lessonMap[mod.id] ?? [];
                                return (
                                    <motion.div key={mod.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                                        <button onClick={() => handleToggleModule(mod.id)} className="w-full text-left">
                                            <div className="rounded-xl border border-default bg-surface-card p-4 hover:border-white/[0.1] transition-colors">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-hover text-xs font-semibold text-text-subtle">
                                                        {i + 1}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center justify-between">
                                                            <p className="font-medium text-text-secondary truncate">{mod.title}</p>
                                                            <div className="flex items-center gap-2 ml-3 shrink-0">
                                                                <span className="text-xs text-text-faint">{mod.lessonCount} lessons</span>
                                                                <span className="text-xs text-text-faint">{mod.estimatedMinutes}min</span>
                                                                {mod.isAdapted && (
                                                                    <span className="rounded-full bg-violet-500/10 px-1.5 py-0.5 text-xs text-violet-400">AI</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        {mod.description && (
                                                            <p className="mt-0.5 text-xs text-text-subtle truncate">{mod.description}</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </button>

                                        {isExpanded && (
                                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                                                className="ml-11 mt-1 space-y-0.5 border-l border-default pl-4">
                                                {lessons.length === 0 && (
                                                    <p className="py-3 text-xs text-text-faint">Loading lessons…</p>
                                                )}
                                                {lessons.map((lesson) => (
                                                    <Link key={lesson.id}
                                                        href={`/student/courses/${courseId}/lessons/${lesson.id}`}>
                                                        <div className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-surface-hover ${
                                                            lesson.progressStatus === "COMPLETED" ? "text-emerald-400" :
                                                            lesson.progressStatus === "IN_PROGRESS" ? "text-amber-400" : "text-text-subtle"
                                                        }`}>
                                                            <span className="text-[12px]">{contentTypeIcon[lesson.contentType] ?? "📄"}</span>
                                                            <span className="flex-1 text-xs">{lesson.title}</span>
                                                            <span className="text-xs text-text-faint">{lesson.duration}min</span>
                                                        </div>
                                                    </Link>
                                                ))}
                                                {lessons.length > 0 && (
                                                    <Link href={`/student/courses/${courseId}/assessment?moduleId=${mod.id}`}>
                                                        <div className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-violet-400 hover:bg-violet-500/[0.06]">
                                                            <Play size={14} weight="fill" /> Take Module Quiz
                                                        </div>
                                                    </Link>
                                                )}
                                            </motion.div>
                                        )}
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                );
            }}
        />
    );
}