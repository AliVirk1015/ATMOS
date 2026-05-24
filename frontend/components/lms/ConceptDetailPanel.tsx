"use client";

import { motion, AnimatePresence } from "motion/react";
import { X, CheckCircle, Crosshair, Target, Clock, ArrowRight } from "@phosphor-icons/react";
import Link from "next/link";
import type { ConceptDetail } from "@/lib/types";

interface ConceptDetailPanelProps {
    concept: ConceptDetail | null;
    onClose: () => void;
}

export function ConceptDetailPanel({ concept, onClose }: ConceptDetailPanelProps) {
    if (!concept) return null;

    const colors = {
        mastered: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
        proficient: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
        learning: "text-amber-400 bg-amber-500/10 border-amber-500/20",
        not_started: "text-text-subtle bg-white/5 border-white/10"
    };

    const colorClass = colors[concept.masteryLevel];

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="absolute right-4 top-4 bottom-4 w-80 rounded-2xl border border-default bg-surface-sidebar p-5 shadow-2xl overflow-y-auto z-10"
            >
                <button
                    onClick={onClose}
                    className="absolute right-4 top-4 text-text-subtle hover:text-white"
                >
                    <X size={20} />
                </button>

                <div className="mb-6 mt-2">
                    <div className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${colorClass}`}>
                        {concept.masteryLevel.replace("_", " ")}
                    </div>
                    <h2 className="mt-3 font-heading text-xl font-bold text-white">{concept.name}</h2>
                    {concept.moduleName && (
                        <p className="text-sm text-text-subtle mt-1">{concept.moduleName}</p>
                    )}
                    {concept.description && (
                        <p className="text-sm text-text-secondary mt-3">{concept.description}</p>
                    )}
                </div>

                <div className="space-y-6">
                    <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-ghost mb-3">Mastery</h3>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-active">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${concept.mastery * 100}%` }}
                                className={`h-full ${concept.masteryLevel === 'mastered' ? 'bg-emerald-500' : concept.masteryLevel === 'proficient' ? 'bg-cyan-500' : concept.masteryLevel === 'learning' ? 'bg-amber-500' : 'bg-surface-subtle'}`}
                            />
                        </div>
                        <div className="mt-2 flex items-center justify-between text-xs text-text-subtle">
                            <span>{(concept.mastery * 100).toFixed(0)}% Certainty</span>
                            <span>{concept.attempts} Attempts</span>
                        </div>
                    </div>

                    {concept.prerequisites.length > 0 && (
                        <div>
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-ghost mb-3">Prerequisites</h3>
                            <div className="space-y-2">
                                {concept.prerequisites.map(p => (
                                    <div key={p.id} className="flex items-center justify-between rounded-lg border border-default bg-surface-card px-3 py-2">
                                        <span className="text-sm font-medium text-text-secondary">{p.name}</span>
                                        <div className={`h-2 w-2 rounded-full ${colors[p.masteryLevel].split(" ")[0].replace("text", "bg")}`} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {concept.leadsTo.length > 0 && (
                        <div>
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-ghost mb-3">Leads To</h3>
                            <div className="space-y-2">
                                {concept.leadsTo.map(l => (
                                    <div key={l.id} className="flex items-center justify-between rounded-lg border border-default bg-surface-card px-3 py-2">
                                        <span className="text-sm font-medium text-text-secondary">{l.name}</span>
                                        <div className={`h-2 w-2 rounded-full ${colors[l.masteryLevel].split(" ")[0].replace("text", "bg")}`} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {concept.relatedLessons.length > 0 && (
                        <div>
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-ghost mb-3">Learn</h3>
                            <div className="space-y-2">
                                {concept.relatedLessons.map(lesson => (
                                    <Link key={lesson.id} href={`/student/courses/${concept.courseId}/lessons/${lesson.id}`}>
                                        <div className="group flex items-center justify-between rounded-lg border border-default bg-surface-card px-3 py-2 hover:bg-surface-hover hover:border-border-hover transition-colors">
                                            <span className="text-sm font-medium text-text-secondary group-hover:text-white transition-colors">{lesson.title}</span>
                                            <ArrowRight size={14} className="text-text-faint group-hover:text-white transition-colors" />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
