"use client";

import { useState } from "react";
import { motion } from "motion/react";
import dynamic from "next/dynamic";
import { useSession } from "@/lib/auth-client";
import { useApi } from "@/hooks/useApi";
import { getKnowledgeMap, getCourses } from "@/lib/api";
import { PageLoader } from "@/components/lms/PageLoader";

const KnowledgeGraph = dynamic(() => import('@/components/lms/KnowledgeGraph').then(m => m.KnowledgeGraph), { 
    ssr: false,
    loading: () => <div className="flex items-center justify-center h-full text-text-subtle">Loading map rendering engine...</div>
});

export default function KnowledgeMapPage() {
    const { data: session } = useSession();
    const userId = session?.user?.id;

    // For demo, we just grab the first published course (or AI Bootcamp if available)
    const { data: coursesData } = useApi(getCourses, []);
    const courseId = coursesData?.courses.find(c => c.slug === 'ai-bootcamp')?.id || coursesData?.courses[0]?.id;

    const { data, loading, error, refetch } = useApi(
        () => (userId && courseId ? getKnowledgeMap(userId, courseId) : Promise.resolve(null)),
        [userId, courseId],
        { immediate: !!(userId && courseId) }
    );

    return (
        <PageLoader
            loading={loading || !coursesData}
            error={error}
            onRetry={() => refetch()}
            skeleton={<div className="flex h-[calc(100vh-theme(spacing.20))] items-center justify-center text-text-subtle">Loading your knowledge map...</div>}
            render={() => (
                <div className="flex h-[calc(100vh-theme(spacing.20))] flex-col space-y-4">
                    <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
                        <h1 className="font-heading text-2xl font-bold text-white">Knowledge Map</h1>
                        <p className="mt-1 text-sm text-text-subtle">Your personal constellation of mastery</p>
                    </motion.div>

                    <div className="relative flex-1 overflow-hidden rounded-2xl border border-default bg-[#0c0d0f] shadow-inner">
                        {data && courseId && userId && (
                            <KnowledgeGraph
                                userId={userId}
                                courseId={courseId}
                                initialData={data}
                                showStats={true}
                            />
                        )}
                    </div>
                </div>
            )}
        />
    );
}
