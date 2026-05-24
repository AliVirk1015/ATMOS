"use client"

import { motion } from "motion/react"
import type { ChatRole } from "@/lib/types"
import { Robot, User } from "@phosphor-icons/react"

interface ChatBubbleProps {
    role: ChatRole
    content: string
    sources?: { lessonTitle: string; excerpt: string }[]
    isStreaming?: boolean
    index?: number
}

export function ChatBubble({
    role,
    content,
    sources,
    isStreaming = false,
    index = 0,
}: ChatBubbleProps) {
    const isUser = role === "USER"

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
            className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
        >
            {/* Avatar */}
            <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    isUser
                        ? "bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-cyan-400"
                        : "bg-gradient-to-br from-violet-500/20 to-purple-500/20 text-violet-400"
                }`}
            >
                {isUser ? (
                    <User size={16} weight="fill" />
                ) : (
                    <Robot size={16} weight="fill" />
                )}
            </div>

            {/* Bubble */}
            <div
                className={`max-w-[80%] rounded-xl px-4 py-3 ${
                    isUser
                        ? "rounded-tr-sm bg-surface-active text-text-primary"
                        : "rounded-tl-sm bg-surface-hover text-text-secondary"
                }`}
            >
                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                    {content}
                    {isStreaming && (
                        <motion.span
                            animate={{ opacity: [1, 0] }}
                            transition={{ duration: 0.6, repeat: Infinity }}
                            className="ml-0.5 inline-block h-4 w-0.5 bg-violet-400"
                        />
                    )}
                </p>

                {/* Source citations */}
                {sources && sources.length > 0 && (
                    <div className="mt-3 space-y-1.5 border-t border-default pt-2">
                        <span className="text-xs font-medium tracking-wide text-text-ghost uppercase">
                            Sources
                        </span>
                        {sources.map((source, i) => (
                            <div
                                key={i}
                                className="rounded-md bg-surface-elevated px-2 py-1.5 text-xs text-text-subtle"
                            >
                                <span className="font-medium text-text-muted">
                                    {source.lessonTitle}
                                </span>
<span className="block mt-0.5 text-text-subtle line-clamp-2">
    {source.excerpt}
</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </motion.div>
    )
}
