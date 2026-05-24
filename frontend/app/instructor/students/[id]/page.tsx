"use client";

import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, Warning, ChartBar, Brain, Clock } from "@phosphor-icons/react";
import type { RiskDetail, RiskFactor } from "@/lib/types";
import { getRiskDetails } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { PageLoader } from "@/components/lms/PageLoader";
import StudentDetailSkeleton from "@/components/skeletons/StudentDetailSkeleton";

export default function StudentDetailPage() {
    const params = useParams();
    const router = useRouter();
    const studentId = params.id as string;

    const { data: risk, loading, error, refetch } = useApi(
        () => (studentId ? getRiskDetails(studentId) : Promise.resolve(null)),
        [studentId],
        { immediate: !!studentId },
    );

    function getRiskColor(level: string) {
        switch (level) {
            case "HIGH": return "text-red-400 bg-red-500/10 border-red-500/20";
            case "MEDIUM": return "text-amber-400 bg-amber-500/10 border-amber-500/20";
            default: return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
        }
    }

    return (
        <PageLoader
            loading={loading}
            error={error}
            onRetry={() => refetch()}
            skeleton={<StudentDetailSkeleton />}
            render={() => {
                if (!risk) return null;
                return (
                <div className="space-y-8">
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                        <button onClick={() => router.back()} className="mb-4 flex items-center gap-1.5 text-sm text-text-muted hover:text-text-secondary">
                            <ArrowLeft size={14} /> Back to Overview
                        </button>
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 text-xl font-bold text-violet-400">
                                    {risk.user?.name?.charAt(0) ?? "?"}
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold text-white">{risk.user?.name ?? studentId}</h1>
                                    <p className="text-sm text-text-muted">{risk.user?.email ?? "—"}</p>
                                </div>
                            </div>
                            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold uppercase ${getRiskColor(risk.riskLevel)}`}>
                                <Warning size={12} weight="fill" /> Risk: {risk.riskLevel}
                            </span>
                        </div>
                    </motion.div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {[
                            { label: "Confidence", value: `${(risk.confidence * 100).toFixed(0)}%`, icon: ChartBar, color: "text-violet-400" },
                            { label: "Methodology", value: risk.methodology, icon: Brain, color: "text-blue-400" },
                            { label: "Assessed", value: new Date(risk.assessedAt).toLocaleDateString(), icon: Clock, color: "text-text-subtle" },
                        ].map((stat, i) => {
                            const Icon = stat.icon;
                            return (
                                <motion.div key={stat.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 + i * 0.06, duration: 0.4 }}
                                    className="rounded-xl border border-default bg-surface-card p-4">
                                    <Icon size={16} weight="fill" className={stat.color} />
                                    <p className="mt-2 text-lg font-bold text-white">{stat.value}</p>
                                    <p className="text-xs text-text-faint">{stat.label}</p>
                                </motion.div>
                            );
                        })}
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3, duration: 0.4 }}
                            className="rounded-2xl border border-default bg-surface-card p-6">
                            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
                                <Warning size={18} className="text-amber-400" /> Risk Factor Breakdown
                            </h2>
                            {risk.factors.length === 0 ? (
                                <p className="text-sm text-text-subtle">No risk factors available.</p>
                            ) : (
                                <div className="space-y-4">
                                    {risk.factors.map((factor: RiskFactor) => (
                                        <div key={factor.name}>
                                            <div className="mb-1 flex items-center justify-between">
                                                <span className="text-sm text-text-secondary">{factor.name}</span>
                                                <span className="text-xs text-text-ghost">{(factor.value * 100).toFixed(0)}%</span>
                                            </div>
                                            <div className="h-2 rounded-full bg-surface-subtle">
                                                <div className={`h-2 rounded-full transition-all ${
                                                    factor.value >= 0.7 ? "bg-emerald-400" :
                                                    factor.value >= 0.4 ? "bg-amber-400" : "bg-red-400"}`}
                                                    style={{ width: `${factor.value * 100}%` }} />
                                            </div>
                                            <p className="mt-1 text-xs text-text-faint">{factor.description}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </motion.div>

                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.35, duration: 0.4 }}
                            className="rounded-2xl border border-default bg-surface-card p-6">
                            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
                                <Brain size={18} className="text-violet-400" /> AI Recommendation
                            </h2>
                            {risk.recommendation ? (
                                <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">
                                    <p className="text-sm leading-relaxed text-violet-300/80">{risk.recommendation}</p>
                                </div>
                            ) : (
                                <p className="text-sm text-text-subtle">No recommendation available.</p>
                            )}

                            {risk.classAverage && Object.keys(risk.classAverage).length > 0 && (
                                <div className="mt-6">
                                    <p className="mb-3 text-xs font-semibold uppercase text-text-faint">vs. Class Average</p>
                                    <div className="space-y-2">
                                        {Object.entries(risk.classAverage).map(([key, val]) => (
                                            <div key={key} className="flex items-center justify-between rounded-lg border border-white/[0.04] bg-white/[0.01] px-3 py-2">
                                                <span className="text-xs text-text-subtle capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                                                <span className="text-xs font-medium text-text-secondary">{(Number(val) * 100).toFixed(0)}%</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </div>

                    {risk.history && risk.history.length > 0 && (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4, duration: 0.4 }}
                            className="rounded-2xl border border-default bg-surface-card p-6">
                            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
                                <Clock size={18} className="text-emerald-400" /> Risk History
                            </h2>
                            <div className="space-y-3">
                                {risk.history.map((h, i) => (
                                    <div key={i} className="flex items-center justify-between rounded-lg border border-white/[0.04] bg-white/[0.01] px-3 py-2.5">
                                        <div className="flex items-center gap-3">
                                            <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold uppercase ${
                                                h.riskLevel === "HIGH" ? "border-red-500/20 text-red-400" :
                                                h.riskLevel === "MEDIUM" ? "border-amber-500/20 text-amber-400" :
                                                "border-emerald-500/20 text-emerald-400"}`}>
                                                {h.riskLevel}
                                            </span>
                                            <span className="text-xs text-text-ghost">{h.methodology}</span>
                                        </div>
                                        <span className="text-xs text-text-faint">{new Date(h.assessedAt).toLocaleDateString()}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </div>
                );
            }}
        />
    );
}