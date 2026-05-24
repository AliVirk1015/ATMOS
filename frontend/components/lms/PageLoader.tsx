"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Warning } from "@phosphor-icons/react";

interface PageLoaderProps {
    loading: boolean;
    error: string | null;
    onRetry: () => unknown;
    skeleton: ReactNode;
    render: () => ReactNode;
    empty?: ReactNode;
    errorPolicy?: "blocking" | "non-blocking";
}

export function PageLoader({
    loading,
    error,
    onRetry,
    skeleton,
    render,
    empty,
    errorPolicy = "blocking",
}: PageLoaderProps) {
    if (loading) {
        return <>{skeleton}</>;
    }

    if (error && errorPolicy === "blocking") {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
                <Warning size={40} className="text-red-400" />
                <p className="text-text-muted">{error}</p>
                <button
                    onClick={onRetry as () => void}
                    className="rounded-lg bg-surface-mid px-4 py-2 text-sm text-text-secondary hover:bg-white/10"
                >
                    Retry
                </button>
            </div>
        );
    }

    if (empty !== undefined) {
        return <>{empty}</>;
    }

    return (
        <>
            {error && errorPolicy === "non-blocking" && (
                <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3"
                >
                    <p className="text-sm text-amber-400">{error}</p>
                </motion.div>
            )}
            {render()}
        </>
    );
}