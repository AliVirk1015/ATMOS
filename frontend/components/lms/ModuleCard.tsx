"use client"

import { motion } from "motion/react"
import { BookOpen, Clock, CheckCircle, Lock } from "@phosphor-icons/react"
import type { Module } from "@/lib/types"

interface ModuleCardProps {
    module: Module
    index?: number
    isActive?: boolean
    isCompleted?: boolean
    isLocked?: boolean
    lessonsCompleted?: number
    totalLessons?: number
    onClick?: () => void
}

export function ModuleCard({
    module,
    index = 0,
    isActive = false,
    isCompleted = false,
    isLocked = false,
    lessonsCompleted = 0,
    totalLessons,
    onClick,
}: ModuleCardProps) {
    const lessonCount = totalLessons ?? module.lessons?.length ?? 0

    return (
        <motion.button
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.06, duration: 0.35 }}
            onClick={onClick}
            disabled={isLocked}
            className={`group relative w-full text-left rounded-xl border p-4 transition-all duration-200 ${
                isActive
                    ? "border-emerald-500/30 bg-emerald-500/[0.06]"
                    : isCompleted
                      ? "border-default bg-surface-elevated"
                      : isLocked
                        ? "cursor-not-allowed border-white/[0.04] bg-white/[0.01] opacity-50"
                        : "border-default bg-surface-card hover:border-hover hover:bg-surface-hover"
            }`}
        >
            <div className="flex items-start gap-3">
                {/* Status icon */}
                <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        isCompleted
                            ? "bg-emerald-500/15 text-emerald-400"
                            : isActive
                              ? "bg-cyan-500/15 text-cyan-400"
                              : isLocked
                                ? "bg-surface-hover text-text-faint"
                                : "bg-surface-subtle text-text-subtle"
                    }`}
                >
                    {isCompleted ? (
                        <CheckCircle size={16} weight="fill" />
                    ) : isLocked ? (
                        <Lock size={16} weight="fill" />
                    ) : (
                        <span className="text-xs font-bold">{index + 1}</span>
                    )}
                </div>

                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">
                        {module.title}
                    </p>
                    {module.description && (
<p className="mt-0.5 line-clamp-1 text-xs text-text-subtle">
    {module.description}
</p>
                    )}
                    <div className="mt-2 flex items-center gap-3 text-xs text-text-ghost">
                        <span className="flex items-center gap-1">
                            <BookOpen size={12} />
                            {lessonsCompleted}/{lessonCount} lessons
                        </span>
                        {module.estimatedMinutes > 0 && (
                            <span className="flex items-center gap-1">
                                <Clock size={12} />
                                {module.estimatedMinutes} min
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Progress bar */}
            {lessonCount > 0 && !isLocked && (
                <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-surface-subtle">
                    <motion.div
                        className={`h-full rounded-full ${
                            isCompleted
                                ? "bg-emerald-500"
                                : "bg-gradient-to-r from-cyan-500 to-blue-500"
                        }`}
                        initial={{ width: 0 }}
                        animate={{
                            width: `${(lessonsCompleted / lessonCount) * 100}%`,
                        }}
                        transition={{ duration: 0.8, ease: "easeOut", delay: index * 0.06 + 0.2 }}
                    />
                </div>
            )}
        </motion.button>
    )
}
