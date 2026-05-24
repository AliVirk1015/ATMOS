"use client";

import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Fire, Trophy, Translate, CheckCircle, FloppyDisk, Spinner } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { XPBar, BadgeCard, StatCard, AvailableBadges } from "@/components/lms";
import type { UserProfile } from "@/lib/types";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { useGamificationProfile } from "@/hooks/useGamificationProfile";
import { getUserProfile, updateUserProfile, ApiError } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { PageLoader } from "@/components/lms/PageLoader";
import ProfileSkeleton from "@/components/skeletons/ProfileSkeleton";

const goalOptions = [
    { id: "data-science", label: "Data Science & ML" },
    { id: "ai-engineering", label: "AI & LLMs" },
    { id: "data-analytics", label: "Data Analytics" },
    { id: "automation", label: "AI Automation" },
    { id: "freelancing", label: "Freelancing" },
    { id: "career-growth", label: "Career Growth" },
];

const styleOptions = [
    { id: "visual", label: "Visual", icon: "👁️" },
    { id: "reading", label: "Reading", icon: "📖" },
    { id: "hands-on", label: "Hands-on", icon: "🛠️" },
    { id: "auditory", label: "Auditory", icon: "🎧" },
];

const languages = [
    { code: "en", label: "English", flag: "🇬🇧" },
    { code: "ur", label: "اردو", flag: "🇵🇰" },
    { code: "ar", label: "العربية", flag: "🇸🇦" },
];

export default function ProfilePage() {
    const { data: session } = useSession();
    const userId = session?.user?.id;

    const { profile: gamProfile, claimBadge, refetch: refetchGam } = useGamificationProfile(userId);

    const { data, loading, error, refetch } = useApi(
        () => (userId ? getUserProfile(userId) : Promise.resolve(null)),
        [userId],
        { immediate: !!userId },
    );

    const [goals, setGoals] = useState<string[]>([]);
    const [style, setStyle] = useState("hands-on");
    const [lang, setLang] = useState("en");
    const [saving, setSaving] = useState(false);
    const [claiming, setClaiming] = useState<string | null>(null);

    useEffect(() => {
        if (data) {
            setGoals(data.goals ?? []);
            setStyle(data.learningStyle ?? "hands-on");
            setLang(data.preferredLanguage ?? "en");
        }
    }, [data]);

    const handleSave = async () => {
        if (!userId) return;
        setSaving(true);
        try {
            await updateUserProfile(userId, {
                goals,
                learningStyle: style,
                preferredLanguage: lang,
            });
            toast.success("Profile updated!");
        } catch (e: unknown) {
            const msg = e instanceof ApiError ? e.detail : "Failed to save";
            toast.error(msg);
        } finally {
            setSaving(false);
        }
    };

    const handleClaimBadge = async (badgeType: string) => {
        if (!userId) return;
        setClaiming(badgeType);
        try {
            const badge = await claimBadge(badgeType);
            if (badge) toast.success(`Badge claimed: ${badge.name}`);
            await refetchGam();
        } catch (e: any) {
            toast.error(`Failed to claim badge: ${e.message ?? e.detail ?? "Unknown error"}`);
        } finally {
            setClaiming(null);
        }
    };

    const profile: UserProfile | null = data;

    const xp = gamProfile?.xp ?? profile?.xp ?? 0;
    const level = gamProfile?.level ?? profile?.level ?? 1;
    const nextLevelXp = gamProfile?.nextLevelXp ?? 100;
    const streakDays = gamProfile?.streakDays ?? profile?.streakDays ?? 0;
    const badges = gamProfile?.badges ?? [];
    const earnedBadgeTypes = badges.map((b) => b.type);

    return (
        <PageLoader
            loading={loading}
            error={error}
            onRetry={refetch}
            skeleton={<ProfileSkeleton />}
            errorPolicy="non-blocking"
            render={() => (
            <div className="space-y-6">
                <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
                    <div>
                        <h1 className="font-heading text-2xl font-bold text-white">Profile</h1>
                        <p className="mt-1 text-sm text-text-subtle">Manage your learning preferences</p>
                    </div>
                    <Button onClick={handleSave} disabled={saving}
                        className="flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-black hover:bg-white/90 disabled:opacity-50">
                        <FloppyDisk size={16} />{saving ? "Saving…" : "Save Changes"}
                    </Button>
                </motion.div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                            className="rounded-xl border border-default bg-surface-card p-6">
                            <div className="flex items-center gap-4">
                                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 text-2xl font-bold text-emerald-400">
                                    {session?.user?.name?.charAt(0) ?? "?"}
                                </div>
                                <div>
                                    <h2 className="font-heading text-xl font-semibold text-white">{session?.user?.name ?? "—"}</h2>
                                    <p className="text-sm text-text-subtle">{session?.user?.email}</p>
                                    {profile?.background && <p className="mt-1 text-xs text-text-faint">Background: {profile.background}</p>}
                                </div>
                            </div>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
                            className="rounded-xl border border-default bg-surface-card p-6">
                            <div className="mb-4 flex items-center gap-2">
                                <Translate size={18} className="text-text-subtle" />
                                <h3 className="text-sm font-medium text-text-secondary">Language Preference</h3>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                {languages.map((l) => (
                                    <button key={l.code} onClick={() => setLang(l.code)}
                                        className={`flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-medium transition-all ${lang === l.code ? "border-emerald-500/40 bg-emerald-500/[0.08] text-white" : "border-default bg-surface-card text-text-muted hover:border-hover"}`}>
                                        <span className="text-lg">{l.flag}</span> {l.label}
                                        {lang === l.code && <CheckCircle size={16} weight="fill" className="text-emerald-400" />}
                                    </button>
                                ))}
                            </div>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
                            className="rounded-xl border border-default bg-surface-card p-6">
                            <h3 className="mb-4 text-sm font-medium text-text-secondary">Learning Style</h3>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                {styleOptions.map((o) => (
                                    <button key={o.id} onClick={() => setStyle(o.id)}
                                        className={`rounded-xl border px-4 py-3 text-center transition-all ${style === o.id ? "border-cyan-500/40 bg-cyan-500/[0.08]" : "border-default bg-surface-card hover:border-hover"}`}>
                                        <span className="text-2xl">{o.icon}</span>
                                        <p className={`mt-1 text-xs font-medium ${style === o.id ? "text-cyan-400" : "text-text-subtle"}`}>{o.label}</p>
                                    </button>
                                ))}
                            </div>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }}
                            className="rounded-xl border border-default bg-surface-card p-6">
                            <h3 className="mb-4 text-sm font-medium text-text-secondary">Learning Goals</h3>
                            <div className="flex flex-wrap gap-2">
                                {goalOptions.map((o) => (
                                    <button key={o.id}
                                        onClick={() => setGoals((p) => p.includes(o.id) ? p.filter((g) => g !== o.id) : [...p, o.id])}
                                        className={`rounded-lg border px-3 py-2 text-xs font-medium transition-all ${goals.includes(o.id) ? "border-violet-500/40 bg-violet-500/[0.08] text-violet-300" : "border-default bg-surface-card text-text-subtle hover:border-hover"}`}>
                                        {o.label}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    </div>

                    <div className="space-y-6">
                        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                            className="rounded-xl border border-default bg-surface-card p-6">
                            <h3 className="mb-4 text-sm font-medium text-text-secondary">Experience</h3>
                            <XPBar currentXp={xp} nextLevelXp={nextLevelXp} level={level} />
                        </motion.div>

                        <div className="grid grid-cols-2 gap-3">
                            <StatCard label="Streak" value={`${streakDays}d`} icon={<Fire size={16} weight="fill" className="text-orange-400" />} index={0} />
                            <StatCard label="Badges" value={badges.length} icon={<Trophy size={16} />} index={1} />
                        </div>

                        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                            className="rounded-xl border border-default bg-surface-card p-5">
                            <h3 className="mb-4 text-sm font-medium text-text-secondary">Badges Earned</h3>
                            {badges.length === 0 ? (
                                <p className="text-sm text-text-subtle">No badges yet — keep learning!</p>
                            ) : (
                                <div className="space-y-3">
                                    {badges.map((badge, i) => <BadgeCard key={badge.id} badge={badge} index={i} />)}
                                </div>
                            )}
                        </motion.div>

                        {userId && (
                            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                                className="rounded-xl border border-default bg-surface-card p-5">
                                <h3 className="mb-4 text-sm font-medium text-text-secondary">Available Badges</h3>
                                <AvailableBadges
                                    earnedBadgeTypes={earnedBadgeTypes}
                                    onClaim={handleClaimBadge}
                                    claiming={claiming}
                                    index={5}
                                />
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
            )}
        />
    );
}