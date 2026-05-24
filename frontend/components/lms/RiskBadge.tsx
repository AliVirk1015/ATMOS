"use client"

import { Warning, CheckCircle, Info } from "@phosphor-icons/react"
import type { RiskLevel } from "@/lib/types"

const config: Record<
    RiskLevel,
    { icon: React.ElementType; label: string; className: string; bg: string }
> = {
    LOW: {
        icon: CheckCircle,
        label: "Low Risk",
        className: "text-emerald-400",
        bg: "bg-emerald-500/10",
    },
    MEDIUM: {
        icon: Info,
        label: "Medium Risk",
        className: "text-amber-400",
        bg: "bg-amber-500/10",
    },
    HIGH: {
        icon: Warning,
        label: "High Risk",
        className: "text-red-400",
        bg: "bg-red-500/10",
    },
}

interface RiskBadgeProps {
    level: RiskLevel
    confidence?: number
    compact?: boolean
}

export function RiskBadge({ level, confidence, compact = false }: RiskBadgeProps) {
    const { icon: Icon, label, className, bg } = config[level]

    if (compact) {
        return (
            <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${bg} ${className}`}
            >
                <Icon size={12} weight="fill" />
                {label}
            </span>
        )
    }

    return (
        <div
            className={`flex items-center gap-2 rounded-lg border border-default px-3 py-2 ${bg}`}
        >
            <Icon size={16} weight="fill" className={className} />
            <div>
                <span className={`text-sm font-medium ${className}`}>{label}</span>
                {confidence !== undefined && (
                    <span className="ml-2 text-xs text-text-ghost">
                        {Math.round(confidence * 100)}% confidence
                    </span>
                )}
            </div>
        </div>
    )
}
