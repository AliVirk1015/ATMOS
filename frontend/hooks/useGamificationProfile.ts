"use client";

import { useCallback } from "react";
import { getGamificationProfile, claimBadge as apiClaimBadge } from "@/lib/api";
import type { GamificationProfile } from "@/lib/types";
import { useApi } from "@/hooks/useApi";

export function useGamificationProfile(userId: string | undefined) {
    const api = useApi(
        () => (userId ? getGamificationProfile(userId) : Promise.resolve(null)),
        [userId],
        { immediate: !!userId },
    );

    const claimBadge = useCallback(
        async (badgeType: string) => {
            if (!userId) return null;
            const result = await apiClaimBadge(userId, badgeType);
            api.refetch();
            return result.badge;
        },
        [userId],
    );

    return {
        profile: api.data,
        loading: api.loading,
        error: api.error,
        refetch: api.refetch,
        claimBadge,
    };
}