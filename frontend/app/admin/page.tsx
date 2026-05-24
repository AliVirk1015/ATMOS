"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChartBar, Users, CheckCircle, GraduationCap, Brain, Lightning, Spinner } from "@phosphor-icons/react";
import type { PlatformMetric } from "@/lib/types";
import { getAdminMetrics, generateOutcomeNarrative, ApiError } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { PageLoader } from "@/components/lms/PageLoader";
import AdminDashboardSkeleton from "@/components/skeletons/AdminDashboardSkeleton";

export default function AdminDashboardPage() {
    const { data, loading, error, refetch } = useApi(() => getAdminMetrics(), []);

    const [narrative, setNarrative] = useState<string>("");
    const [narrativeLoading, setNarrativeLoading] = useState(false);

    const handleGenerateNarrative = async () => {
        setNarrativeLoading(true);
        try {
            const result = await generateOutcomeNarrative();
            setNarrative(result.narrative ?? "");
        } catch (e: unknown) {
            const msg = e instanceof ApiError ? e.detail : "Failed to generate narrative";
            setNarrative(`Error: ${msg}`);
        } finally {
            setNarrativeLoading(false);
        }
    };

    const metrics = data?.metrics ?? [];
    const enrollments = metrics.find((m) => m.metric === "total_enrollments")?.value ?? 0;
    const completions = metrics.find((m) => m.metric === "total_completions")?.value ?? 0;
    const courses = metrics.find((m) => m.metric === "total_courses")?.value ?? 0;
    const activeUsers = metrics.find((m) => m.metric === "active_users_30d")?.value ?? 0;
    const completionRate = enrollments > 0 ? ((completions / enrollments) * 100).toFixed(1) : "0";

    const statCards = [
        { label: "Total Enrollments", value: enrollments.toLocaleString(), icon: Users, color: "from-violet-500/20 to-purple-500/20", textColor: "text-violet-400" },
        { label: "Active Students (30d)", value: activeUsers.toLocaleString(), icon: GraduationCap, color: "from-emerald-500/20 to-green-500/20", textColor: "text-emerald-400" },
        { label: "Completion Rate", value: `${completionRate}%`, icon: CheckCircle, color: "from-blue-500/20 to-cyan-500/20", textColor: "text-blue-400" },
        { label: "Published Courses", value: courses.toLocaleString(), icon: ChartBar, color: "from-amber-500/20 to-orange-500/20", textColor: "text-amber-400" },
    ];

    const storedMetrics = metrics.filter((m) => !["total_enrollments", "total_completions", "total_courses", "active_users_30d"].includes(m.metric));

    return (
        <PageLoader
            loading={loading}
            error={error}
            onRetry={() => refetch()}
            skeleton={<AdminDashboardSkeleton />}
            render={() => (
                <div className="space-y-8">
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                        <h1 className="text-2xl font-bold text-white">Platform Analytics</h1>
                        <p className="mt-1 text-sm text-text-subtle">Live platform data from your database</p>
                    </motion.div>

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

                    {storedMetrics.length > 0 && (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3, duration: 0.4 }}
                            className="rounded-2xl border border-default bg-surface-card p-6">
                            <h2 className="mb-4 text-lg font-semibold text-white">Platform Metrics</h2>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-default">
                                            <th className="pb-3 text-left text-xs font-medium text-text-muted">Metric</th>
                                            <th className="pb-3 text-left text-xs font-medium text-text-muted">Value</th>
                                            <th className="pb-3 text-left text-xs font-medium text-text-muted">Period</th>
                                            <th className="pb-3 text-left text-xs font-medium text-text-muted">Recorded At</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/[0.04]">
                                        {storedMetrics.map((m) => (
                                            <tr key={m.id} className="hover:bg-surface-card">
                                                <td className="py-3 text-sm font-medium text-text-secondary capitalize">{m.metric.replace(/_/g, " ")}</td>
                                                <td className="py-3 text-sm text-text-muted">{m.value.toLocaleString()}</td>
                                                <td className="py-3">
                                                    <span className="rounded-full border border-default bg-surface-card px-2 py-0.5 text-xs text-text-ghost">{m.period}</span>
                                                </td>
                                                <td className="py-3 text-xs text-text-faint">
                                                    {m.recordedAt ? new Date(m.recordedAt).toLocaleDateString() : "—"}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </motion.div>
                    )}

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.4 }}
                        className="rounded-2xl border border-default bg-surface-card p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Brain size={18} className="text-violet-400" />
                                <h2 className="text-lg font-semibold text-white">AI Outcome Narrative</h2>
                            </div>
                            <button onClick={handleGenerateNarrative} disabled={narrativeLoading}
                                className="flex items-center gap-1.5 rounded-lg bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-400 hover:bg-violet-500/20 disabled:opacity-50">
                                {narrativeLoading ? <Spinner size={12} className="animate-spin" /> : <Lightning size={12} weight="fill" />}
                                Generate Report
                            </button>
                        </div>
                        {narrative ? (
                            <div className="rounded-xl border border-violet-500/10 bg-violet-500/5 p-4">
                                <div className="whitespace-pre-wrap text-xs leading-relaxed text-text-secondary">{narrative}</div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-default py-12">
                                <Brain size={36} className="mb-3 text-text-fainter" />
                                <p className="mb-1 text-sm text-text-subtle">No report generated yet</p>
                                <p className="text-xs text-text-fainter">Click "Generate Report" for an AI-powered outcome analysis</p>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}
        />
    );
}