"use client"

import { motion } from "motion/react"
import type { ReactNode } from "react"

interface DataCardProps {
    title: string
    children: ReactNode
    icon?: ReactNode
    className?: string
    action?: ReactNode
    index?: number
}

export function DataCard({
    title,
    children,
    icon,
    className = "",
    action,
    index = 0,
}: DataCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08, duration: 0.45 }}
            className={`rounded-xl border border-default bg-surface-card p-5 ${className}`}
        >
            <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {icon && (
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface-subtle text-text-muted">
                            {icon}
                        </div>
                    )}
                    <h3 className="text-sm font-medium text-text-secondary">{title}</h3>
                </div>
                {action}
            </div>
            {children}
        </motion.div>
    )
}
