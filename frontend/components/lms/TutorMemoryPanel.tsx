"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Brain, Heart, ChartBar, ChatCircle, CaretDown, CaretUp, Sparkle } from "@phosphor-icons/react";
import type { TutorMemory } from "@/lib/types";

interface MemorySectionProps {
    title: string;
    content: string;
    icon: React.ReactNode;
    defaultOpen?: boolean;
    colorClass: string;
    index: number;
}

function MemorySection({ title, content, icon, defaultOpen = false, colorClass, index }: MemorySectionProps) {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.07, duration: 0.35 }}
            className="rounded-lg border border-default bg-surface-card overflow-hidden"
        >
            <button
                onClick={() => setOpen(!open)}
                className="flex w-full items-center justify-between px-3 py-2.5 hover:bg-surface-hover transition-colors"
            >
                <div className={`flex items-center gap-2 ${colorClass}`}>
                    {icon}
                    <span className="text-xs font-semibold uppercase tracking-wide">{title}</span>
                </div>
                {open ? <CaretUp size={12} className="text-text-subtle" /> : <CaretDown size={12} className="text-text-subtle" />}
            </button>
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                    >
                        <div className="border-t border-default px-3 py-2.5">
                            <pre className="whitespace-pre-wrap text-xs leading-relaxed text-text-subtle font-mono">
                                {content}
                            </pre>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

interface TutorMemoryPanelProps {
    memory: TutorMemory | null;
    loading?: boolean;
}

export function TutorMemoryPanel({ memory, loading = false }: TutorMemoryPanelProps) {
    const [pulse, setPulse] = useState(false);

    if (loading) {
        return (
            <div className="rounded-xl border border-default bg-surface-card p-4 space-y-3">
                <div className="flex items-center gap-2">
                    <div className="h-5 w-5 rounded-full bg-violet-500/20 animate-pulse" />
                    <div className="h-4 w-32 rounded bg-surface-subtle animate-pulse" />
                </div>
                {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="h-8 rounded-lg bg-surface-subtle animate-pulse" />
                ))}
            </div>
        );
    }

    if (!memory) {
        return (
            <div className="rounded-xl border border-default bg-surface-card p-4 text-center">
                <Brain size={24} className="mx-auto mb-2 text-text-subtle" />
                <p className="text-xs text-text-subtle">Start chatting to build memory</p>
            </div>
        );
    }

    return (
        <div className="rounded-xl border border-violet-500/20 bg-gradient-to-b from-violet-500/5 to-transparent p-4 space-y-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <motion.div
                        animate={{ scale: pulse ? [1, 1.2, 1] : 1 }}
                        transition={{ duration: 0.4 }}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500/20 to-purple-500/20"
                    >
                        <Brain size={16} weight="fill" className="text-violet-400" />
                    </motion.div>
                    <div>
                        <p className="text-sm font-semibold text-white">Hermes Memory</p>
                        <p className="flex items-center gap-1 text-xs text-violet-400">
                            <Sparkle size={10} weight="fill" />
                            Learns alongside you
                        </p>
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                <MemorySection
                    title="Soul"
                    content={memory.soul}
                    icon={<Heart size={12} weight="fill" className="text-rose-400" />}
                    colorClass="text-rose-400"
                    index={0}
                />
                <MemorySection
                    title="Personality"
                    content={memory.personality}
                    icon={<Brain size={12} weight="fill" className="text-violet-400" />}
                    colorClass="text-violet-400"
                    defaultOpen
                    index={1}
                />
                <MemorySection
                    title="Progress"
                    content={memory.progress}
                    icon={<ChartBar size={12} weight="fill" className="text-emerald-400" />}
                    colorClass="text-emerald-400"
                    index={2}
                />
                <MemorySection
                    title="Context"
                    content={memory.context}
                    icon={<ChatCircle size={12} weight="fill" className="text-cyan-400" />}
                    colorClass="text-cyan-400"
                    index={3}
                />
            </div>
        </div>
    );
}