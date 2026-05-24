"use client";

import { motion } from "motion/react";
import { Trophy, Star, Lightning, Fire, Medal, BookOpen } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@phosphor-icons/react";
import type { Badge } from "@/lib/types";

const iconMap: Record<string, React.ElementType> = {
    streak: Fire,
    completion: Trophy,
    quiz_master: Star,
    first_lesson: Lightning,
    module_master: BookOpen,
    quiz_ace: Trophy,
    fast_learner: Lightning,
    course_champion: Medal,
    default: Medal,
};

const colorMap: Record<string, string> = {
    streak: "from-orange-500/20 to-red-500/20 text-orange-400",
    completion: "from-emerald-500/20 to-teal-500/20 text-emerald-400",
    quiz_master: "from-violet-500/20 to-purple-500/20 text-violet-400",
    first_lesson: "from-cyan-500/20 to-blue-500/20 text-cyan-400",
    module_master: "from-amber-500/20 to-orange-500/20 text-amber-400",
    quiz_ace: "from-violet-500/20 to-purple-500/20 text-violet-400",
    fast_learner: "from-cyan-500/20 to-blue-500/20 text-cyan-400",
    course_champion: "from-emerald-500/20 to-teal-500/20 text-emerald-400",
    default: "from-white/10 to-white/5 text-text-secondary",
};

interface BadgeCardProps {
    badge: Badge;
    index?: number;
    claimable?: boolean;
    onClaim?: () => void;
    claiming?: boolean;
}

export function BadgeCard({ badge, index = 0, claimable = false, onClaim, claiming = false }: BadgeCardProps) {
    const Icon = iconMap[badge.type] ?? iconMap.default;
    const colorClass = colorMap[badge.type] ?? colorMap.default;

    return (
        <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: index * 0.08, duration: 0.4 }}
            className="group relative overflow-hidden rounded-xl border border-default bg-surface-card p-4 transition-colors hover:border-white/[0.1] hover:bg-surface-hover"
        >
            <div className="flex items-start gap-3">
                <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${colorClass}`}
                >
                    <Icon size={20} weight="fill" />
                </div>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">{badge.name}</p>
                    {badge.description && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-text-subtle">
                            {badge.description}
                        </p>
                    )}
                    <div className="mt-2 flex items-center gap-2">
                        <span className="rounded-md bg-amber-500/10 px-1.5 py-0.5 text-xs font-semibold text-amber-400">
                            +{badge.xpReward} XP
                        </span>
                        <span className="text-xs text-text-faint">
                            {badge.earnedAt ? new Date(badge.earnedAt).toLocaleDateString() : "—"}
                        </span>
                    </div>
                </div>
                {claimable && onClaim && (
                    <Button
                        onClick={onClaim}
                        disabled={claiming}
                        size="sm"
                        className="shrink-0 rounded-lg bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-400 hover:bg-amber-500/20 disabled:opacity-50"
                    >
                        {claiming ? <Spinner size={12} className="animate-spin" /> : "Claim"}
                    </Button>
                )}
            </div>
        </motion.div>
    );
}