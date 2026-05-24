"use client";

import { useState } from "react";
import { SparkleIcon, Spinner, Warning } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { VALID_VOICES, type PodcastGenerateRequest, type PodcastGenerateResponse, getPodcasts } from "@/lib/api";
import { PodcastAudioPlayer } from "./audio-player";
import { TranscriptViewer } from "./transcript-viewer";
import { toast } from "sonner";

interface GenerateFormProps {
    onSuccess?: (podcast: PodcastGenerateResponse) => void;
    refreshPodcasts?: () => void;
}

export function GenerateForm({ onSuccess, refreshPodcasts }: GenerateFormProps) {
    const [topic, setTopic] = useState("");
    const [duration, setDuration] = useState(3);
    const [voiceHostA, setVoiceHostA] = useState("Kore");
    const [voiceHostB, setVoiceHostB] = useState("Puck");
    const [language, setLanguage] = useState("English");
    const [isGenerating, setIsGenerating] = useState(false);
    const [progress, setProgress] = useState(0);
    const [generatedPodcast, setGeneratedPodcast] = useState<PodcastGenerateResponse | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (!topic.trim()) {
            setError("Please enter a topic");
            return;
        }

        setIsGenerating(true);
        setError(null);
        setGeneratedPodcast(null);
        setProgress(0);

        const estimatedTime = duration * 15;
        const startTime = Date.now();

        const progressInterval = setInterval(() => {
            const elapsed = (Date.now() - startTime) / 1000;
            const progressPercent = Math.min((elapsed / estimatedTime) * 100, 90);
            setProgress(progressPercent);
        }, 500);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api"}/podcast/generate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    topic,
                    duration_minutes: duration,
                    voice_host_a: voiceHostA,
                    voice_host_b: voiceHostB,
                    language,
                } as PodcastGenerateRequest),
                credentials: "include",
            });

            clearInterval(progressInterval);
            setProgress(100);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || "Failed to generate podcast");
            }

            const data: PodcastGenerateResponse = await response.json();
            setGeneratedPodcast(data);
            toast.success("Podcast generated successfully!");
            onSuccess?.(data);
            if (refreshPodcasts) {
                refreshPodcasts();
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to generate podcast. Please try again.");
            toast.error(err instanceof Error ? err.message : "Failed to generate podcast");
        } finally {
            clearInterval(progressInterval);
            setIsGenerating(false);
        }
    };

    return (
        <Card className="border-default bg-surface-card p-5">
            <h2 className="mb-5 font-heading text-lg font-bold text-white">
                Generate Podcast
            </h2>

            <div className="space-y-4">
                <div>
                    <label className="mb-1.5 block text-sm text-text-secondary">Topic</label>
                    <Textarea
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="What is Quantum Computing?"
                        className="min-h-[80px] resize-none bg-surface-elevated text-white placeholder:text-text-faint"
                        disabled={isGenerating}
                    />
                </div>

                <div>
                    <label className="mb-1.5 block text-sm text-text-secondary">
                        Duration: {duration} min
                    </label>
                    <Slider
                        value={[duration]}
                        onValueChange={(val) => setDuration(val[0])}
                        min={1}
                        max={5}
                        step={1}
                        disabled={isGenerating}
                        className="py-2"
                    />
                    <div className="flex justify-between text-xs text-text-ghost">
                        <span>1</span>
                        <span>2</span>
                        <span>3</span>
                        <span>4</span>
                        <span>5</span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="mb-1.5 block text-sm text-text-secondary">Host A Voice</label>
                        <Select
                            value={voiceHostA}
                            onValueChange={setVoiceHostA}
                            disabled={isGenerating}
                        >
                            <SelectTrigger className="bg-surface-elevated text-white">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {VALID_VOICES.map((voice) => (
                                    <SelectItem key={voice} value={voice}>
                                        {voice}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm text-text-secondary">Host B Voice</label>
                        <Select
                            value={voiceHostB}
                            onValueChange={setVoiceHostB}
                            disabled={isGenerating}
                        >
                            <SelectTrigger className="bg-surface-elevated text-white">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {VALID_VOICES.map((voice) => (
                                    <SelectItem key={voice} value={voice}>
                                        {voice}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div>
                    <label className="mb-1.5 block text-sm text-text-secondary">Language</label>
                    <Select
                        value={language}
                        onValueChange={setLanguage}
                        disabled={isGenerating}
                    >
                        <SelectTrigger className="bg-surface-elevated text-white">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="English">English</SelectItem>
                            <SelectItem value="Spanish">Spanish</SelectItem>
                            <SelectItem value="French">French</SelectItem>
                            <SelectItem value="German">German</SelectItem>
                            <SelectItem value="Chinese">Chinese</SelectItem>
                            <SelectItem value="Japanese">Japanese</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {isGenerating && (
                    <div className="space-y-2">
                        <Progress value={progress} className="h-2" />
                        <p className="text-center text-xs text-text-subtle">
                            Generating... {Math.round(progress)}%
                        </p>
                    </div>
                )}

                {error && (
                    <div className="flex items-center gap-2 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">
                        <Warning size={18} />
                        {error}
                    </div>
                )}

                <Button
                    onClick={handleGenerate}
                    disabled={isGenerating || !topic.trim()}
                    className="w-full bg-white text-black hover:bg-white/90 disabled:opacity-50"
                >
                    {isGenerating ? (
                        <>
                            <Spinner size={18} className="animate-spin mr-2" />
                            Generating...
                        </>
                    ) : (
                        <>
                            <SparkleIcon size={18} weight="fill" className="mr-2" />
                            Generate Podcast
                        </>
                    )}
                </Button>

                {generatedPodcast && (
                    <div className="mt-6 space-y-4 border-t border-default pt-5">
                        <PodcastAudioPlayer
                            audioSrc={`data:audio/wav;base64,${generatedPodcast.audio_base64}`}
                            durationSeconds={generatedPodcast.duration_seconds}
                        />
                        <TranscriptViewer transcript={generatedPodcast.transcript} />
                    </div>
                )}
            </div>
        </Card>
    );
}