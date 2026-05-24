"use client";

import { motion } from "motion/react";
import { Waveform } from "@phosphor-icons/react";
import { GenerateForm } from "@/components/podcast/generate-form";
import { PodcastCard } from "@/components/podcast/podcast-card";
import { getPodcasts } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { PageLoader } from "@/components/lms/PageLoader";
import PodcastListSkeleton from "@/components/skeletons/PodcastListSkeleton";

export default function PodcastsPage() {
    const { data, loading, error, refetch } = useApi(() => getPodcasts(), []);

    return (
        <div className="space-y-6">
            <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3"
            >
                <div className="rounded-xl bg-emerald-500/10 p-2.5">
                    <Waveform size={24} className="text-emerald-400" weight="fill" />
                </div>
                <div>
                    <h1 className="font-heading text-2xl font-bold text-white">
                        Podcasts
                    </h1>
                    <p className="mt-1 text-sm text-text-subtle">
                        Generate AI-powered audio podcasts from course content
                    </p>
                </div>
            </motion.div>

            <div className="grid gap-6 lg:grid-cols-2">
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <GenerateForm refreshPodcasts={refetch} />
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-4"
                >
                    <h2 className="font-heading text-lg font-semibold text-white">
                        My Podcasts
                    </h2>

                    <PageLoader
                        loading={loading}
                        error={error}
                        onRetry={() => refetch()}
                        skeleton={<PodcastListSkeleton />}
                        empty={
                            <div className="flex min-h-[200px] items-center justify-center rounded-xl border border-default bg-surface-card p-5">
                                <p className="text-text-subtle">
                                    No podcasts yet. Generate your first one!
                                </p>
                            </div>
                        }
                        render={() => (
                            <div className="space-y-3">
                                {(data?.podcasts ?? []).map((podcast) => (
                                    <PodcastCard key={podcast.id} podcast={podcast} />
                                ))}
                            </div>
                        )}
                    />
                </motion.div>
            </div>
        </div>
    );
}