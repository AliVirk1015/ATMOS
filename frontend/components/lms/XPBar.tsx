"use client"

import { motion } from "motion/react"

interface XPBarProps {
    currentXp: number
    nextLevelXp: number
    level: number
}

export function XPBar({ currentXp, nextLevelXp, level }: XPBarProps) {
    const percent = Math.min((currentXp / nextLevelXp) * 100, 100)

    return (
        <div className="w-full">
            <div className="mb-1.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-amber-500/20 to-orange-500/20 text-sm font-bold text-amber-400">
                        {level}
                    </div>
                    <span className="text-sm font-medium text-text-muted">Level {level}</span>
                </div>
                <span className="text-xs tabular-nums text-text-subtle">
                    {currentXp} / {nextLevelXp} XP
                </span>
            </div>
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
                <motion.div
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-amber-500 to-orange-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                />
                {/* Shimmer effect */}
                <motion.div
                    className="absolute inset-y-0 left-0 w-8 rounded-full bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    animate={{ x: [0, 200] }}
                    transition={{ duration: 2, repeat: Infinity, repeatDelay: 3, ease: "easeInOut" }}
                />
            </div>
        </div>
    )
}
