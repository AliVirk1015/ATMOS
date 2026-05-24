"use client";

import { getRiskPredictions } from "@/lib/api";
import type { RiskAssessment } from "@/lib/types";
import { useApi } from "@/hooks/useApi";

export function useRiskPredictions(courseId: string | undefined) {
    const api = useApi(
        () => (courseId ? getRiskPredictions(courseId) : Promise.resolve({ riskAssessments: [] })),
        [courseId],
        { immediate: !!courseId },
    );

    return {
        predictions: api.data?.riskAssessments ?? [],
        loading: api.loading,
        error: api.error,
        refresh: api.refetch,
    };
}