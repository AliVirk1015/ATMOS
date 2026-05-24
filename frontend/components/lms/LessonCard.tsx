"use client"

import { motion } from "motion/react"
import {
    PlayCircle,
    FileText,
    GameController,
    Exam,
    CheckCircle,
    Circle,
    Clock,
} from "@phosphor-icons/react"
import type { Lesson, ProgressStatus, ContentType } from "@/lib/types"

const typeIcon: Record<ContentType, React.ElementType> = {
    VIDEO: PlayCircle,
    TEXT: FileText,
    INTERACTIVE: GameController,
    QUIZ: Exam,
}

const typeColor: Record<ContentType, string> = {
    VIDEO: "text-rose-400",
    TEXT: "text-blue-400",
    INTERACTIVE: "text-violet-400",
    QUIZ: "text-amber-400",
}

interface LessonCardProps {
    lesson: Lesson
    index?: number
    status?: ProgressStatus
    isActive?: boolean
    onClick?: () => void
}

export function LessonCard({
    lesson,
    index = 0,
    status = "NOT_STARTED",
    isActive = false,
    onClick,
}: LessonCardProps) {
    const Icon = typeIcon[lesson.contentType] ?? FileText
    const color = typeColor[lesson.contentType] ?? "text-text-subtle"

    return (
        <motion.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04, duration: 0.3 }}
            onClick={onClick}
            className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-all ${
                isActive
                    ? "bg-surface-active ring-1 ring-white/[0.12]"
                    : "hover:bg-surface-hover"
            }`}
        >
            {/* Status indicator */}
            <div className="shrink-0">
                {status === "COMPLETED" ? (
                    <CheckCircle
                        size={18}
                        weight="fill"
                        className="text-emerald-400"
                    />
                ) : status === "IN_PROGRESS" ? (
                    <div className="relative flex h-[18px] w-[18px] items-center justify-center">
                        <Circle size={18} className="text-cyan-400" />
                        <div className="absolute h-2 w-2 rounded-full bg-cyan-400" />
                    </div>
                ) : (
                    <Circle size={18} className="text-text-faint" />
                )}
            </div>

            {/* Content type icon */}
            <div className={`shrink-0 ${color}`}>
                <Icon size={16} weight="fill" />
            </div>

            {/* Title */}
            <span
                className={`flex-1 truncate text-sm ${
                    status === "COMPLETED"
                        ? "text-text-subtle line-through"
                        : "text-text-secondary"
                }`}
            >
                {lesson.title}
            </span>

            {/* Duration */}
            {lesson.duration > 0 && (
                <span className="flex shrink-0 items-center gap-1 text-xs text-text-faint">
                    <Clock size={11} />
                    {lesson.duration}m
                </span>
            )}
        </motion.button>
    )
}
