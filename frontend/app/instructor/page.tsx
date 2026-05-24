"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
    ChartBar, Users, Warning, TrendUp, Trophy,
    Spinner, Eye, Brain, Lightning,
} from "@phosphor-icons/react";
import { useSession } from "@/lib/auth-client";
import { useRiskPredictions } from "@/hooks/useRiskPredictions";
import InstructorDashboardSkeleton from "@/components/skeletons/InstructorDashboardSkeleton";
import { getCourses, getInstructorAnalytics, generateInsights } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { PageLoader } from "@/components/lms/PageLoader";
import TalentTab from "@/components/lms/TalentTab";

function getRiskColor(level: string | null) {
    switch (level) {
        case "HIGH": return "text-red-400 bg-red-500/10 border-red-500/20";
        case "MEDIUM": return "text-amber-400 bg-amber-500/10 border-amber-500/20";
        case "LOW": return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
        default: return "text-text-ghost bg-surface-mid border-stronger";
    }
}

function timeAgo(dateStr: string | null) {
    if (!dateStr) return "—";
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    return `${days}d ago`;
}

export default function InstructorDashboardPage() {
    const { data: session } = useSession();

    const coursesApi = useApi(() => getCourses(), []);
    const courses = coursesApi.data?.courses ?? [];
    const initialCourseId = courses[0]?.id ?? "";
    const [selectedCourseId, setSelectedCourseId] = useState(initialCourseId);

    const analyticsApi = useApi(
        () => (selectedCourseId ? getInstructorAnalytics(selectedCourseId) : Promise.resolve(null)),
        [selectedCourseId],
    );

    const [insightsLoading, setInsightsLoading] = useState(false);

    const { predictions, loading: riskLoading, refresh: refreshRisk } = useRiskPredictions(selectedCourseId || undefined);

    const atRiskCount = predictions.filter((a) => a.riskLevel === "HIGH").length;

    const handleGenerateInsights = async () => {
        if (!selectedCourseId) return;
        setInsightsLoading(true);
        try {
            await generateInsights(selectedCourseId);
            await analyticsApi.refetch();
        } finally {
            setInsightsLoading(false);
        }
    };

    const [activeTab, setActiveTab] = useState<"overview" | "talent">("overview");

    const loading = coursesApi.loading || analyticsApi.loading;

    return (
        <PageLoader
            loading={loading}
            error={analyticsApi.error}
            onRetry={() => analyticsApi.refetch()}
            skeleton={<InstructorDashboardSkeleton />}
            render={() => {
                const analytics = analyticsApi.data;
                if (!analytics) return null;

                const statCards = [
                    { label: "Total Students", value: analytics.totalStudents, icon: Users, color: "from-violet-500/20 to-purple-500/20", textColor: "text-violet-400" },
                    { label: "Avg. Progress", value: `${analytics.avgProgress.toFixed(1)}%`, icon: TrendUp, color: "from-emerald-500/20 to-green-500/20", textColor: "text-emerald-400" },
                    { label: "Completion Rate", value: `${analytics.completionRate.toFixed(1)}%`, icon: ChartBar, color: "from-blue-500/20 to-cyan-500/20", textColor: "text-blue-400" },
                    { label: "At-Risk Students", value: atRiskCount || analytics.atRiskCount, icon: Warning, color: "from-red-500/20 to-orange-500/20", textColor: "text-red-400" },
                ];

                const tabs = [
                    { id: "overview" as const, label: "Overview", icon: ChartBar },
                    { id: "talent" as const, label: "Talent", icon: Trophy },
                ];

                return (
                    <div className="space-y-8">
                        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
                            className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-white">Instructor Dashboard</h1>
                                <p className="mt-1 text-sm text-text-subtle">Live data from your courses</p>
                            </div>
                            {courses.length > 1 && (
                                <select
                                    value={selectedCourseId}
                                    onChange={(e) => setSelectedCourseId(e.target.value)}
                                    className="rounded-lg border border-default bg-surface-elevated px-3 py-2 text-sm text-text-secondary focus:border-emerald-500/30 focus:outline-none"
                                >
                                    {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                                </select>
                            )}
                        </motion.div>

                        <div className="flex gap-1 rounded-xl border border-default bg-surface-card p-1">
                            {tabs.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                                        activeTab === tab.id
                                            ? "bg-violet-500/10 text-violet-400"
                                            : "text-text-muted hover:text-text-secondary"
                                    }`}
                                >
                                    <tab.icon size={16} weight={activeTab === tab.id ? "fill" : "regular"} />
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        {activeTab === "overview" && (
                            <>
                                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                                    {statCards.map((card, i) => {
                                        const Icon = card.icon;
                                        return (
                                            <motion.div key={card.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.08, duration: 0.4 }}
                                                className="rounded-2xl border border-default bg-surface-card p-5">
                                                <div className={`inline-flex rounded-xl bg-gradient-to-br ${card.color} p-2.5`}>
                                                    <Icon size={20} weight="fill" className={card.textColor} />
                                                </div>
                                                <p className="mt-3 text-2xl font-bold text-white">{card.value}</p>
                                                <p className="mt-0.5 text-xs text-text-ghost">{card.label}</p>
                                            </motion.div>
                                        );
                                    })}
                                </div>

                                <div className="grid gap-6 lg:grid-cols-3">
                                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.3, duration: 0.4 }}
                                        className="lg:col-span-2 rounded-2xl border border-default bg-surface-card p-6">
                                        <div className="mb-4 flex items-center justify-between">
                                            <h2 className="text-lg font-semibold text-white">Student Progress</h2>
                                            <span className="text-xs text-text-ghost">{analytics.students.length} students</span>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full">
                                                <thead>
                                                    <tr className="border-b border-default">
                                                        <th className="pb-3 text-left text-xs font-medium text-text-muted">Student</th>
                                                        <th className="pb-3 text-left text-xs font-medium text-text-muted">Progress</th>
                                                        <th className="pb-3 text-left text-xs font-medium text-text-muted">Mastery</th>
                                                        <th className="pb-3 text-left text-xs font-medium text-text-muted">Risk</th>
                                                        <th className="pb-3 text-left text-xs font-medium text-text-muted">Module</th>
                                                        <th className="pb-3 text-left text-xs font-medium text-text-muted">Last Active</th>
                                                        <th className="pb-3" />
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-white/[0.04]">
                                                    {analytics.students.map((student) => (
                                                        <tr key={student.userId} className="group transition-colors hover:bg-surface-card">
                                                            <td className="py-3">
                                                                <div className="flex items-center gap-3">
                                                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500/20 to-purple-500/20 text-xs font-bold text-violet-400">
                                                                        {student.name.charAt(0)}
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-sm font-medium text-text-secondary">{student.name}</p>
                                                                        <p className="text-xs text-text-faint">{student.email}</p>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="py-3">
                                                                <div className="flex items-center gap-2">
                                                                    <div className="h-1.5 w-20 rounded-full bg-surface-subtle">
                                                                        <div className={`h-1.5 rounded-full transition-all ${student.progressPercent >= 70 ? "bg-emerald-400" :
                                                                                student.progressPercent >= 40 ? "bg-amber-400" : "bg-red-400"}`}
                                                                            style={{ width: `${Math.min(student.progressPercent, 100)}%` }} />
                                                                    </div>
                                                                    <span className="text-xs text-text-muted">{student.progressPercent.toFixed(0)}%</span>
                                                                </div>
                                                            </td>
                                                            <td className="py-3">
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-xs font-semibold text-emerald-400">
                                                                        {student.heuristicScore !== undefined ? `${(student.heuristicScore * 100).toFixed(0)}%` : "N/A"}
                                                                    </span>
                                                                </div>
                                                            </td>
                                                            <td className="py-3">
                                                                <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold uppercase ${getRiskColor(student.riskLevel)}`}>
                                                                    {student.riskLevel ?? "N/A"}
                                                                </span>
                                                            </td>
                                                            <td className="py-3">
                                                                <span className="text-xs text-text-subtle">{student.currentModule ?? "—"}</span>
                                                            </td>
                                                            <td className="py-3">
                                                                <span className="text-xs text-text-ghost">{timeAgo(student.lastActiveAt)}</span>
                                                            </td>
                                                            <td className="py-3 text-right">
                                                                <Link href={`/instructor/students/${student.userId}`}
                                                                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-text-ghost opacity-0 transition-all hover:bg-surface-subtle hover:text-text-secondary group-hover:opacity-100">
                                                                    <Eye size={12} /> View
                                                                </Link>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    {analytics.students.length === 0 && (
                                                        <tr><td colSpan={6} className="py-10 text-center text-sm text-text-subtle">No students enrolled yet.</td></tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </motion.div>

                                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.4, duration: 0.4 }}
                                        className="rounded-2xl border border-default bg-surface-card p-6">
                                        <div className="mb-4 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Brain size={18} className="text-violet-400" />
                                                <h2 className="text-lg font-semibold text-white">AI Insights</h2>
                                            </div>
                                            <button onClick={handleGenerateInsights} disabled={insightsLoading}
                                                className="flex items-center gap-1 rounded-lg bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-400 transition-colors hover:bg-violet-500/20 disabled:opacity-50">
                                                {insightsLoading ? <Spinner size={12} className="animate-spin" /> : <Lightning size={12} weight="fill" />}
                                                Generate
                                            </button>
                                        </div>
                                        <div className="space-y-3">
                                            {(analytics.insights ?? []).length === 0 ? (
                                                <p className="py-8 text-center text-sm text-text-subtle">Click Generate to analyze class data.</p>
                                            ) : (
                                                analytics.insights.map((insight) => (
                                                    <div key={insight.id} className={`rounded-xl border p-3 ${insight.severity === "critical" ? "border-red-500/20 bg-red-500/5" :
                                                            insight.severity === "warning" ? "border-amber-500/20 bg-amber-500/5" :
                                                                "border-default bg-surface-card"}`}>
                                                        <span className={`text-xs font-semibold uppercase ${insight.severity === "critical" ? "text-red-400" :
                                                                insight.severity === "warning" ? "text-amber-400" : "text-blue-400"}`}>
                                                            {insight.category}
                                                        </span>
                                                        <p className="mt-1 text-xs leading-relaxed text-text-secondary">{insight.insight}</p>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </motion.div>
                                </div>
                            </>
                        )}

                        {activeTab === "talent" && selectedCourseId && (
                            <TalentTab courseId={selectedCourseId} />
                        )}
                    </div>
                );
            }}
        />
    );
}