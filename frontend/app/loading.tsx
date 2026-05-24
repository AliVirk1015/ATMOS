"use client";

import { Spinner } from "@phosphor-icons/react";

export default function Loading() {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-page/80 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-4">
                <Spinner size={48} className="animate-spin text-violet-500" />
                <p className="text-sm font-medium text-text-muted animate-pulse">Loading...</p>
            </div>
        </div>
    );
}
