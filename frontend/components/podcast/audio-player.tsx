"use client";

import { useRef, useState, useEffect } from "react";
import { PlayIcon, PauseIcon, DownloadSimpleIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { getPodcastDownloadUrl } from "@/lib/api";

interface PodcastAudioPlayerProps {
    audioSrc: string | null;
    podcastId?: string;
    durationSeconds?: number;
    autoPlay?: boolean;
}

export function PodcastAudioPlayer({
    audioSrc,
    podcastId,
    durationSeconds = 0,
    autoPlay = false,
}: PodcastAudioPlayerProps) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);

    useEffect(() => {
        if (audioRef.current && audioSrc) {
            if (autoPlay) {
                audioRef.current.play().catch(() => {
                    // Autoplay was prevented
                });
                setIsPlaying(true);
            }
        }
    }, [audioSrc, autoPlay]);

    const togglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleTimeUpdate = () => {
        if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
        }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (audioRef.current) {
            const time = parseFloat(e.target.value);
            audioRef.current.currentTime = time;
            setCurrentTime(time);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    const handleDownload = () => {
        if (!podcastId) return;
        const url = getPodcastDownloadUrl(podcastId);
        const a = document.createElement("a");
        a.href = url;
        a.download = `podcast-${podcastId}.wav`;
        a.click();
    };

    const displayDuration = durationSeconds || (audioRef.current?.duration || 0);

    return (
        <div className="flex items-center gap-3 rounded-xl border border-default bg-surface-card p-3">
            <audio
                ref={audioRef}
                src={audioSrc || undefined}
                onTimeUpdate={handleTimeUpdate}
                onEnded={() => setIsPlaying(false)}
                onLoadedMetadata={() => {
                    if (audioRef.current && durationSeconds === 0) {
                        setCurrentTime(0);
                    }
                }}
            />
            <Button
                size="icon"
                variant="ghost"
                onClick={togglePlay}
                disabled={!audioSrc}
                className="size-10 shrink-0"
            >
                {isPlaying ? (
                    <PauseIcon size={20} weight="fill" />
                ) : (
                    <PlayIcon size={20} weight="fill" />
                )}
            </Button>
            <div className="flex flex-1 items-center gap-2">
                <span className="min-w-[40px] text-xs text-text-subtle">
                    {formatTime(currentTime)}
                </span>
                <input
                    type="range"
                    min={0}
                    max={displayDuration || 100}
                    value={currentTime}
                    onChange={handleSeek}
                    disabled={!audioSrc}
                    className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/10 accent-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                />
                <span className="min-w-[40px] text-xs text-text-subtle">
                    {formatTime(displayDuration)}
                </span>
            </div>
            {podcastId && (
                <Button
                    size="icon"
                    variant="ghost"
                    onClick={handleDownload}
                    className="shrink-0 text-text-secondary hover:text-white"
                >
                    <DownloadSimpleIcon size={18} />
                </Button>
            )}
        </div>
    );
}