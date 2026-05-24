"use client";

interface TranscriptViewerProps {
    transcript: string;
}

export function TranscriptViewer({ transcript }: TranscriptViewerProps) {
    const lines = transcript.split("\n").filter((line) => line.trim());

    return (
        <div className="rounded-xl border border-default bg-surface-card p-4">
            <h3 className="mb-3 font-heading text-sm font-semibold text-text-secondary">
                Transcript
            </h3>
            <div className="h-[200px] overflow-y-auto pr-2">
                <div className="space-y-2">
                    {lines.map((line, index) => {
                        const isHostA = line.startsWith("Host A:");
                        const isHostB = line.startsWith("Host B:");
                        const content = line.replace(/^(Host A:|Host B:)\s*/, "");

                        return (
                            <div
                                key={index}
                                className={`text-sm leading-relaxed ${
                                    isHostA
                                        ? "text-emerald-300"
                                        : isHostB
                                          ? "text-amber-300"
                                          : "text-text-secondary"
                                }`}
                            >
                                {isHostA && (
                                    <span className="mr-2 font-semibold text-emerald-400">
                                        Host A:
                                    </span>
                                )}
                                {isHostB && (
                                    <span className="mr-2 font-semibold text-amber-400">
                                        Host B:
                                    </span>
                                )}
                                {content}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}