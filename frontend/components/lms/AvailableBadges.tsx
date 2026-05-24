"use client";

import { motion } from "motion/react";
import { Trophy, Star, Lightning, Fire, Medal, BookOpen } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@phosphor-icons/react";
import type { Badge } from "@/lib/types";

const BADGE_CATALOG = [
    {
        type: "module_master",
        name: "Module Master",
        description: "Complete all lessons in a module",
        icon: BookOpen,
        colorClass: "from-amber-500/20 to-orange-500/20 text-amber-400",
        xpReward: 0,
    },
    {
        type: "quiz_ace",
        name: "Quiz Ace",
        description: "Score 100% on a quiz",
        icon: Trophy,
        colorClass: "from-violet-500/20 to-purple-500/20 text-violet-400",
        xpReward: 0,
    },
    {
        type: "fast_learner",
        name: "Fast Learner",
        description: "Complete a lesson in under 5 minutes",
        icon: Lightning,
        colorClass: "from-cyan-500/20 to-blue-500/20 text-cyan-400",
        xpReward: 0,
    },
    {
        type: "course_champion",
        name: "Course Champion",
        description: "Complete an entire course",
        icon: Medal,
        colorClass: "from-emerald-500/20 to-teal-500/20 text-emerald-400",
        xpReward: 0,
    },
] as const;

interface AvailableBadgesProps {
    earnedBadgeTypes: string[];
    onClaim: (badgeType: string) => void;
    claiming: string | null;
    index?: number;
}

export function AvailableBadges({ earnedBadgeTypes, onClaim, claiming, index = 0 }: AvailableBadgesProps) {
    const available = BADGE_CATALOG.filter((b) => !earnedBadgeTypes.includes(b.type));

    if (available.length === 0) return null;

    return (
        <div className="space-y-3">
            {available.map((badge, i) => {
                const Icon = badge.icon;
                const isClaiming = claiming === badge.type;
                return (
                    <motion.div
                        key={badge.type}
                        initial={{ opacity: 0, y: 12, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ delay: (index * 0.08) + (i * 0.06), duration: 0.4 }}
                        className="group relative overflow-hidden rounded-xl border border-default bg-surface-card p-4 transition-colors hover:border-white/[0.1] hover:bg-surface-hover"
                    >
                        <div className="flex items-start gap-3">
                            <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${badge.colorClass}`}
                            >
                                <Icon size={20} weight="fill" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-white">{badge.name}</p>
                                <p className="mt-0.5 line-clamp-2 text-xs text-text-subtle">{badge.description}</p>
                            </div>
                            <Button
                                onClick={() => onClaim(badge.type)}
                                disabled={isClaiming}
                                size="sm"
                                className="shrink-0 rounded-lg bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-400 hover:bg-amber-500/20 disabled:opacity-50"
                            >
                                {isClaiming ? <Spinner size={12} className="animate-spin" /> : "Claim"}
                            </Button>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
}