"use client";

import { useState } from "react";
import Link from "next/link";
import {
    Spinner, Eye, Lightning, Trophy,
} from "@phosphor-icons/react";
import { detectTalent, getTalent } from "@/lib/api";
import type { TalentSpotResult } from "@/lib/types";

function getTalentColor(level: string) {
    switch (level) {
        case "HIGH": return "text-amber-400 bg-amber-500/10 border-amber-500/20";
        case "EMERGING": return "text-violet-400 bg-violet-500/10 border-violet-500/20";
        default: return "text-text-ghost bg-surface-mid border-stronger";
    }
}

interface TalentTabProps {
    courseId: string;
}

export default function TalentTab({ courseId }: TalentTabProps) {
    const [talents, setTalents] = useState<TalentSpotResult[] | null>(null);
    const [loading, setLoading] = useState(false);
    const [detecting, setDetecting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchTalents = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getTalent(courseId);
            setTalents(data.talents);
        } catch {
            setError("No talent data yet. Click \"Detect Talent\" to analyze.");
        } finally {
            setLoading(false);
        }
    };

    const handleDetect = async () => {
        setDetecting(true);
        setError(null);
        try {
            const data = await detectTalent(courseId);
            setTalents(data.talents);
        } catch {
            setError("Failed to detect talent. Please try again.");
        } finally {
            setDetecting(false);
        }
    };

    if (!talents && !loading && !error) {
        fetchTalents();
    }

    const talentCount = talents?.filter(t => t.talentLevel === "HIGH" || t.talentLevel === "EMERGING").length ?? 0;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Trophy size={20} className="text-amber-400" weight="fill" />
                    <h2 className="text-lg font-semibold text-white">Talent Spotlight</h2>
                    {talents && (
                        <span className="text-xs text-text-ghost">{talents.length} students</span>
                    )}
                </div>
                <div className="flex items-center gap-3">
                    {talentCount > 0 && (
                        <span className="text-xs text-text-subtle">
                            {talentCount} talented
                        </span>
                    )}
                    <button
                        onClick={handleDetect}
                        disabled={detecting}
                        className="flex items-center gap-1.5 rounded-lg bg-violet-500/10 px-3 py-2 text-xs font-medium text-violet-400 transition-colors hover:bg-violet-500/20 disabled:opacity-50"
                    >
                        {detecting ? <Spinner size={12} className="animate-spin" /> : <Lightning size={12} weight="fill" />}
                        {detecting ? "Analyzing…" : "Detect Talent"}
                    </button>
                </div>
            </div>

            {error && !loading && (
                <div className="rounded-xl border border-default bg-surface-card p-8 text-center">
                    <p className="text-sm text-text-subtle">{error}</p>
                </div>
            )}

            {loading && (
                <div className="flex items-center justify-center py-12">
                    <Spinner size={24} className="animate-spin text-text-muted" />
                </div>
            )}

            {talents && talents.length === 0 && !loading && (
                <div className="rounded-xl border border-default bg-surface-card p-8 text-center">
                    <p className="text-sm text-text-subtle">No students enrolled in this course.</p>
                </div>
            )}

            {talents && talents.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-default bg-surface-card">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-default">
                                <th className="px-4 pb-3 pt-4 text-left text-xs font-medium text-text-muted">Rank</th>
                                <th className="px-4 pb-3 pt-4 text-left text-xs font-medium text-text-muted">Student</th>
                                <th className="px-4 pb-3 pt-4 text-left text-xs font-medium text-text-muted">Talent Level</th>
                                <th className="px-4 pb-3 pt-4 text-left text-xs font-medium text-text-muted">Score</th>
                                <th className="px-4 pb-3 pt-4 text-left text-xs font-medium text-text-muted">Confidence</th>
                                <th className="px-4 pb-3 pt-4 text-left text-xs font-medium text-text-muted">Top Strengths</th>
                                <th className="px-4 pb-3 pt-4 text-left text-xs font-medium text-text-muted">Recommendation</th>
                                <th className="px-4 pb-3 pt-4" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.04]">
                            {talents.map((t, i) => {
                                const topFactors = [...t.factors]
                                    .sort((a, b) => (b.value * b.weight) - (a.value * a.weight))
                                    .slice(0, 2);
                                return (
                                    <tr key={t.userId} className="group transition-colors hover:bg-white/[0.02]">
                                        <td className="px-4 py-3">
                                            <span className="text-sm font-bold text-text-muted">#{i + 1}</span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/20 text-xs font-bold text-amber-400">
                                                    {t.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-text-secondary">{t.name}</p>
                                                    <p className="text-xs text-text-faint">{t.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold uppercase ${getTalentColor(t.talentLevel)}`}>
                                                {t.talentLevel}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-sm font-semibold text-white">
                                                {(t.compositeScore * 100).toFixed(0)}%
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-sm text-text-muted">
                                                {(t.confidence * 100).toFixed(0)}%
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-col gap-0.5">
                                                {topFactors.map(f => (
                                                    <span key={f.name} className="text-xs text-text-subtle">
                                                        {f.description.split(" (")[0]}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs text-text-subtle leading-relaxed">
                                                {t.recommendation || "—"}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Link
                                                href={`/instructor/students/${t.userId}`}
                                                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-text-ghost opacity-0 transition-all hover:bg-surface-subtle hover:text-text-secondary group-hover:opacity-100"
                                            >
                                                <Eye size={12} /> View
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
