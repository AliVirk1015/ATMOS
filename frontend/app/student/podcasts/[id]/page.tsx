"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import { Waveform, ArrowLeft } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PodcastAudioPlayer } from "@/components/podcast/audio-player";
import { TranscriptViewer } from "@/components/podcast/transcript-viewer";
import { getPodcastDetail, getPodcastDownloadUrl } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { PageLoader } from "@/components/lms/PageLoader";
import PodcastDetailSkeleton from "@/components/skeletons/PodcastDetailSkeleton";

export default function PodcastDetailPage() {
    const params = useParams();
    const podcastId = params.id as string;

    const { data: podcast, loading, error, refetch } = useApi(
        () => (podcastId ? getPodcastDetail(podcastId) : Promise.resolve(null)),
        [podcastId],
        { immediate: !!podcastId },
    );

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
        });
    };

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    return (
        <PageLoader
            loading={loading}
            error={error}
            onRetry={refetch}
            skeleton={<PodcastDetailSkeleton />}
            render={() => (
            <div className="space-y-6">
                <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <Link href="/student/podcasts">
                        <Button
                            variant="ghost"
                            className="mb-4 text-text-subtle hover:text-white hover:bg-surface-hover"
                        >
                            <ArrowLeft size={18} className="mr-2" />
                            Back to Podcasts
                        </Button>
                    </Link>

                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-emerald-500/10 p-2.5">
                            <Waveform size={24} className="text-emerald-400" weight="fill" />
                        </div>
                        <div>
                            <h1 className="font-heading text-2xl font-bold text-white">
                                {podcast?.topic}
                            </h1>
                            <p className="mt-1 text-sm text-text-subtle">
                                {podcast?.created_at ? formatDate(podcast.created_at) : ""}
                            </p>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="space-y-6"
                >
                    <Card className="border-default bg-surface-card p-5">
                        <div className="mb-4 grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-text-subtle">Duration</p>
                                <p className="text-white">{podcast?.duration_seconds ? formatDuration(podcast.duration_seconds) : "—"}</p>
                            </div>
                            <div>
                                <p className="text-text-subtle">Language</p>
                                <p className="text-white">{podcast?.language ?? "—"}</p>
                            </div>
                            <div>
                                <p className="text-text-subtle">Host A</p>
                                <p className="text-white">{podcast?.voice_host_a ?? "—"}</p>
                            </div>
                            <div>
                                <p className="text-text-subtle">Host B</p>
                                <p className="text-white">{podcast?.voice_host_b ?? "—"}</p>
                            </div>
                        </div>

                        <PodcastAudioPlayer
                            audioSrc={podcastId ? getPodcastDownloadUrl(podcastId) : ""}
                            podcastId={podcastId}
                            durationSeconds={podcast?.duration_seconds ?? 0}
                        />
                    </Card>

                    <TranscriptViewer transcript={podcast?.transcript ?? ""} />
                </motion.div>
            </div>
            )}
        />
    );
}