"use client";

import Link from "next/link"
import { Card } from "@/components/ui/card";
import { PodcastListItem } from "@/lib/api";

interface PodcastCardProps {
    podcast: PodcastListItem;
}

export function PodcastCard({ podcast }: PodcastCardProps) {
    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    };

    return (
        <Link href={`/student/podcasts/${podcast.id}`}>
            <Card className="group cursor-pointer border-default bg-surface-card p-4 transition-all hover:border-hover hover:bg-surface-hover">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                        <h4 className="truncate font-heading text-sm font-semibold text-white">
                            {podcast.topic}
                        </h4>
                        <p className="mt-1 text-xs text-text-subtle">
                            {formatDuration(podcast.duration_seconds)} •{" "}
                            {formatDate(podcast.created_at)}
                        </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1 text-xs text-text-ghost">
                        <span className="truncate max-w-[80px]">
                            {podcast.voice_host_a}
                        </span>
                        <span>+</span>
                        <span className="truncate max-w-[80px]">
                            {podcast.voice_host_b}
                        </span>
                    </div>
                </div>
            </Card>
        </Link>
    );
}