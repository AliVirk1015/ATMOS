"use client"

import { motion } from "motion/react"
import type { ReactNode } from "react"

interface StatCardProps {
    label: string
    value: string | number
    icon?: ReactNode
    change?: { value: number; label: string }
    index?: number
    className?: string
}

export function StatCard({
    label,
    value,
    icon,
    change,
    index = 0,
    className = "",
}: StatCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08, duration: 0.4 }}
            className={`rounded-xl border border-default bg-surface-card p-5 ${className}`}
        >
            <div className="flex items-center justify-between">
                <span className="text-xs font-medium tracking-wide text-text-subtle uppercase">
                    {label}
                </span>
                {icon && (
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-subtle text-text-subtle">
                        {icon}
                    </div>
                )}
            </div>
            <motion.p
                className="font-heading mt-3 text-3xl font-bold tracking-tight text-white"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.08 + 0.15, duration: 0.4 }}
            >
                {value}
            </motion.p>
            {change && (
                <p className="mt-1.5 text-xs text-text-ghost">
                    <span
                        className={
                            change.value >= 0 ? "text-emerald-400" : "text-red-400"
                        }
                    >
                        {change.value >= 0 ? "+" : ""}
                        {change.value}%
                    </span>{" "}
                    {change.label}
                </p>
            )}
        </motion.div>
    )
}
