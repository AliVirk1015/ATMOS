"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Fire, BookOpen, Trophy, ArrowRight, Clock, Sparkle } from "@phosphor-icons/react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ProgressRing, XPBar, BadgeCard, StatCard, DataCard, AvailableBadges } from "@/components/lms";
import DashboardSkeleton from "@/components/skeletons/DashboardSkeleton";

const KnowledgeGraph = dynamic(() => import('@/components/lms/KnowledgeGraph').then(m => m.KnowledgeGraph), { ssr: false });
import type { Badge, Lesson, GeneratedPathNode } from "@/lib/types";
import { useSession } from "@/lib/auth-client";
import { useGamificationProfile } from "@/hooks/useGamificationProfile";
import { getStudentDashboard, getKnowledgeMap, getCourses, ApiError } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { PageLoader } from "@/components/lms/PageLoader";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
    COMPLETED: "bg-emerald-500",
    IN_PROGRESS: "bg-cyan-500",
    NOT_STARTED: "bg-white/10",
};
const statusText: Record<string, string> = {
    COMPLETED: "text-emerald-400",
    IN_PROGRESS: "text-cyan-400",
    NOT_STARTED: "text-text-subtle",
};

export default function DashboardPage() {
    const router = useRouter();
    const { data: session } = useSession();
    const userId = session?.user?.id;

    const { profile: gamProfile, claimBadge, refetch: refetchGam } = useGamificationProfile(userId);
    const { data, loading, error, refetch } = useApi(
        () => (userId ? getStudentDashboard(userId) : Promise.resolve(null)),
        [userId],
        {
            immediate: !!userId,
            onError: (e) => {
                // Profile not found → redirect to registration
                if (e instanceof ApiError && e.status === 404) {
                    router.replace("/register");
                }
            },
        },
    );

    const { data: coursesData } = useApi(getCourses, []);
    const courseId = coursesData?.courses.find(c => c.slug === 'ai-bootcamp')?.id || coursesData?.courses[0]?.id;
    
    const { data: knowledgeMap } = useApi(
        () => (userId && courseId ? getKnowledgeMap(userId, courseId) : Promise.resolve(null)),
        [userId, courseId],
        { immediate: !!(userId && courseId) }
    );

    const [claiming, setClaiming] = useState<string | null>(null);

    const handleClaimBadge = async (badgeType: string) => {
        if (!userId) return;
        setClaiming(badgeType);
        try {
            const badge = await claimBadge(badgeType);
            if (badge) toast.success(`Badge claimed: ${badge.name}`);
            await refetchGam();
        } catch (e: any) {
            toast.error(`Failed to claim badge: ${e.message ?? e.detail ?? "Unknown error"}`);
        } finally {
            setClaiming(null);
        }
    };

    return (
        <PageLoader
            loading={loading}
            error={error}
            onRetry={() => refetch()}
            skeleton={<DashboardSkeleton />}
            render={() => {
                const dashboard = data;
                if (!dashboard) return null;

                const { profile, badges, overallProgressPercent, currentModule, recommendedLessons, learningPath } = dashboard;
                const pathSteps: GeneratedPathNode[] = learningPath?.generatedPath ?? [];

                const earnedBadgeTypes = badges.map((b) => b.type);
                const nextLevelXp = gamProfile?.nextLevelXp ?? [0, 100, 300, 600, 1000][Math.min(profile.level, 4)];

                return (
                    <div className="space-y-6">
                        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
                            <h1 className="font-heading text-2xl font-bold text-white">Dashboard</h1>
                            <p className="mt-1 text-sm text-text-subtle">Welcome back! Keep up the great work</p>
                        </motion.div>

                        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                            <StatCard label="Overall Progress" value={`${overallProgressPercent.toFixed(0)}%`} icon={<BookOpen size={18} />} index={0} />
                            <StatCard label="Concept Mastery" value={dashboard.heuristicScore !== undefined ? `${(dashboard.heuristicScore * 100).toFixed(0)}%` : "N/A"} icon={<Sparkle size={18} className="text-violet-400" />} index={1} />
                            <StatCard label="XP Earned" value={profile.xp} icon={<Sparkle size={18} />} index={2} />
                            <StatCard label="Streak" value={`${profile.streakDays} days`} icon={<Fire size={18} weight="fill" className="text-orange-400" />} index={3} />
                            <StatCard label="Badges" value={badges.length} icon={<Trophy size={18} />} index={4} />
                        </div>

                        <div className="grid gap-6 lg:grid-cols-3">
                            <div className="space-y-6 lg:col-span-2">
                                <DataCard title="Your Progress" icon={<BookOpen size={16} />} index={0}>
                                    <div className="flex flex-col items-center gap-6 sm:flex-row">
                                        <ProgressRing percent={overallProgressPercent} size={140} label="Complete" />
                                        <div className="flex-1 space-y-4">
                                            <XPBar currentXp={profile.xp} nextLevelXp={nextLevelXp} level={profile.level} />
                                            {currentModule ? (
                                                <div className="rounded-xl border border-default bg-surface-card p-4">
                                                    <p className="text-sm font-semibold tracking-widest text-text-ghost uppercase">Current Module</p>
                                                    <p className="mt-1 font-heading text-lg font-semibold text-white">{currentModule.title}</p>
                                                    <div className="mt-2 flex items-center gap-3 text-xs text-text-ghost">
                                                        <span className="flex items-center gap-1"><Clock size={12} />{currentModule.estimatedMinutes} min</span>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="rounded-xl border border-default bg-surface-card p-4">
                                                    <p className="text-sm text-text-subtle">No active module. Browse courses to get started!</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </DataCard>

                                {pathSteps.length > 0 && (
                                    <DataCard title="Learning Path" icon={<Sparkle size={16} />} index={1}>
                                        <div className="space-y-0">
                                            {pathSteps.map((step: GeneratedPathNode, i: number) => (
                                                <div key={step.moduleId} className="flex items-start gap-3">
                                                    <div className="flex flex-col items-center">
                                                        <div className={`h-4 w-4 rounded-full ${statusColors[step.status] ?? "bg-white/10"} ${step.status === "IN_PROGRESS" ? "ring-2 ring-cyan-500/30 ring-offset-2 ring-offset-[#101113]" : ""}`} />
                                                        {i < pathSteps.length - 1 && <div className={`w-0.5 min-h-[32px] flex-1 ${i < pathSteps.findIndex((s) => s.status !== "COMPLETED") ? "bg-emerald-500/30" : "bg-surface-subtle"}`} />}
                                                    </div>
                                                    <div className="pb-6">
                                                        <p className={`text-sm font-medium ${statusText[step.status] ?? "text-text-subtle"}`}>{step.title}</p>
                                                        <p className="text-sm text-text-subtle">
                                                            {step.status === "COMPLETED" ? "✓ Completed" : step.status === "IN_PROGRESS" ? "In Progress" : "Upcoming"} · {step.estimatedMinutes}min
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </DataCard>
                                )}

                                {knowledgeMap && courseId && userId && (
                                    <DataCard title="Knowledge Map" icon={<Sparkle size={16} />} index={2}>
                                        <div className="space-y-4">
                                            <div className="relative h-48 w-full overflow-hidden rounded-xl border border-default bg-[#0c0d0f] shadow-inner pointer-events-none">
                                                <KnowledgeGraph
                                                    userId={userId}
                                                    courseId={courseId}
                                                    initialData={knowledgeMap}
                                                    showStats={false}
                                                />
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <p className="text-sm text-text-subtle">
                                                    <span className="text-emerald-400 font-semibold">{knowledgeMap.stats?.mastered || 0}</span> / {knowledgeMap.stats?.totalConcepts || 0} concepts mastered
                                                </p>
                                                <Link href="/student/knowledge-map">
                                                    <span className="text-sm font-medium text-text-secondary hover:text-white transition-colors flex items-center gap-1">
                                                        Explore Full Map <ArrowRight size={14} />
                                                    </span>
                                                </Link>
                                            </div>
                                        </div>
                                    </DataCard>
                                )}

                                {recommendedLessons.length > 0 && (
                                    <DataCard title="Recommended Next" icon={<ArrowRight size={16} />} index={3}>
                                        <div className="space-y-2">
                                            {recommendedLessons.map((lesson: Lesson, i: number) => (
                                                <Link key={lesson.id} href={`/student/courses/${lesson.moduleId}/lessons/${lesson.id}`}>
                                                    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                                                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-surface-hover">
                                                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${i === 0 ? "bg-emerald-500/15 text-emerald-400" : "bg-surface-subtle text-text-ghost"}`}>
                                                            {i + 1}
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <p className="truncate text-sm font-medium text-text-secondary">{lesson.title}</p>
                                                            <p className="text-sm text-text-subtle">{lesson.contentType} · {lesson.duration}min</p>
                                                        </div>
                                                        <ArrowRight size={14} className="text-text-faint" />
                                                    </motion.div>
                                                </Link>
                                            ))}
                                        </div>
                                    </DataCard>
                                )}
                            </div>

                            <div className="space-y-6">
                                <DataCard title="Badges Earned" icon={<Trophy size={16} />} index={3}>
                                    {badges.length === 0 ? (
                                        <p className="text-sm text-text-subtle">No badges yet — keep learning to earn your first!</p>
                                    ) : (
                                        <div className="space-y-3">
                                            {badges.map((badge: Badge, i: number) => (
                                                <BadgeCard key={badge.id} badge={badge} index={i} />
                                            ))}
                                        </div>
                                    )}
                                </DataCard>

                                {userId && (
                                    <DataCard title="Available Badges" icon={<Trophy size={16} />} index={4}>
                                        <AvailableBadges
                                            earnedBadgeTypes={earnedBadgeTypes}
                                            onClaim={handleClaimBadge}
                                            claiming={claiming}
                                            index={4}
                                        />
                                    </DataCard>
                                )}
                            </div>
                        </div>
                    </div>
                );
            }}
        />
    );
}