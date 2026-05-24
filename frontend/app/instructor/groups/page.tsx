"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Users, ArrowsClockwise, Brain, Handshake, Spinner } from "@phosphor-icons/react";
import type { StudyGroup } from "@/lib/types";
import { getCourses, getStudyGroups, matchStudyGroups } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { PageLoader } from "@/components/lms/PageLoader";
import GroupListSkeleton from "@/components/skeletons/GroupListSkeleton";

const SKILL_COLORS = [
    "bg-violet-500/10 text-violet-400 border-violet-500/20",
    "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    "bg-blue-500/10 text-blue-400 border-blue-500/20",
    "bg-amber-500/10 text-amber-400 border-amber-500/20",
    "bg-pink-500/10 text-pink-400 border-pink-500/20",
];

export default function StudyGroupsPage() {
    const coursesApi = useApi(() => getCourses(), []);
    const courses = coursesApi.data?.courses ?? [];
    const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id ?? "");

    const groupsApi = useApi(
        () => (selectedCourseId ? getStudyGroups(selectedCourseId) : Promise.resolve({ groups: [] })),
        [selectedCourseId],
    );

    const [matching, setMatching] = useState(false);

    const handleMatch = async () => {
        if (!selectedCourseId) return;
        setMatching(true);
        try {
            const data = await matchStudyGroups(selectedCourseId);
            groupsApi.setData({ groups: data.groups ?? [] });
        } finally {
            setMatching(false);
        }
    };

    const groups = groupsApi.data?.groups ?? [];
    const loading = coursesApi.loading || groupsApi.loading;

    return (
        <div className="space-y-8">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
                className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Study Groups</h1>
                    <p className="mt-1 text-sm text-text-subtle">AI-powered peer matching</p>
                </div>
                <div className="flex items-center gap-3">
                    {courses.length > 1 && (
                        <select value={selectedCourseId} onChange={(e) => setSelectedCourseId(e.target.value)}
                            className="rounded-lg border border-default bg-surface-elevated px-3 py-2 text-sm text-text-secondary focus:outline-none">
                            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                        </select>
                    )}
                    <button onClick={handleMatch} disabled={matching || !selectedCourseId}
                        className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50">
                        {matching ? <Spinner size={16} className="animate-spin" /> : <ArrowsClockwise size={16} weight="bold" />}
                        {groups.length > 0 ? "Re-Match Groups" : "Create Groups"}
                    </button>
                </div>
            </motion.div>

            <PageLoader
                loading={loading}
                error={groupsApi.error}
                onRetry={() => groupsApi.refetch()}
                skeleton={<GroupListSkeleton />}
                empty={
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-default py-16">
                        <Handshake size={48} className="mb-4 text-text-fainter" />
                        <p className="mb-2 text-lg font-medium text-text-ghost">No study groups yet</p>
                        <p className="mb-6 text-sm text-text-fainter">Click "Create Groups" to let AI match students</p>
                    </div>
                }
                render={() => (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {groups.map((group, i) => (
                            <motion.div key={group.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1, duration: 0.4 }}
                                className="rounded-2xl border border-default bg-surface-card p-6 hover:border-white/[0.1]">
                                <div className="mb-4 flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20">
                                        <Users size={20} weight="fill" className="text-violet-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-white">{group.name}</h3>
                                        <p className="text-xs text-text-faint">{group.studentIds.length} members</p>
                                    </div>
                                </div>

                                <div className="mb-4 space-y-1.5">
                                    {group.studentIds.map((id, si) => (
                                        <div key={id} className="flex items-center gap-2 rounded-lg border border-white/[0.04] bg-white/[0.01] px-3 py-2">
                                            <div className="h-5 w-5 rounded-full bg-white/10 text-xs font-bold text-text-ghost flex items-center justify-center">
                                                {si + 1}
                                            </div>
                                            <span className="text-xs font-mono text-text-subtle truncate">{id}</span>
                                        </div>
                                    ))}
                                </div>

                                {group.matchReason && (
                                    <div className="rounded-xl border border-violet-500/10 bg-violet-500/5 p-3">
                                        <div className="mb-1.5 flex items-center gap-1.5">
                                            <Brain size={12} weight="fill" className="text-violet-400" />
                                            <span className="text-xs font-semibold uppercase text-violet-400">
                                                {group.matchReason.strategy}
                                            </span>
                                        </div>
                                        <p className="mb-2 text-xs leading-relaxed text-text-subtle">
                                            {group.matchReason.description}
                                        </p>
                                        <div className="flex flex-wrap gap-1">
                                            {group.matchReason.complementarySkills.map((skill, si) => (
                                                <span key={skill} className={`rounded-full border px-2 py-0.5 text-xs font-medium ${SKILL_COLORS[si % SKILL_COLORS.length]}`}>
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        ))}
                    </div>
                )}
            />
        </div>
    );
}