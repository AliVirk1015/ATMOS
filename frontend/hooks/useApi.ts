"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { ApiError } from "@/lib/api";

export interface UseApiOptions<T> {
    immediate?: boolean;
    onError?: (e: ApiError) => void;
    onSuccess?: (data: T) => void;
}

export function useApi<T>(
    fetcher: () => Promise<T>,
    deps: unknown[] = [],
    options: UseApiOptions<T> = {},
): {
    data: T | null;
    loading: boolean;
    error: string | null;
    refetch: () => Promise<T | undefined>;
    setData: (data: T | null | ((prev: T | null) => T | null)) => void;
} {
    const { immediate = true, onError, onSuccess } = options;

    const [data, setDataState] = useState<T | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetcherRef = useRef(fetcher);
    fetcherRef.current = fetcher;

    const execute = useCallback(async (): Promise<T | undefined> => {
        setLoading(true);
        setError(null);
        try {
            const result = await fetcherRef.current();
            setDataState(result);
            onSuccess?.(result as T);
            return result;
        } catch (e: unknown) {
            const msg = e instanceof ApiError ? e.detail : (e as Error)?.message ?? "An error occurred";
            setError(msg);
            onError?.(e as ApiError);
            return undefined;
        } finally {
            setLoading(false);
        }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        if (immediate) {
            void execute();
        }
    }, [execute, ...deps]); // Trigger execution when deps change

    const refetch = useCallback(async () => {
        return execute();
    }, [execute]);

    const setData = useCallback((newData: T | null | ((prev: T | null) => T | null)) => {
        if (typeof newData === "function") {
            setDataState((prev) => (newData as (prev: T | null) => T | null)(prev));
        } else {
            setDataState(newData);
        }
    }, []);

    return { data, loading, error, refetch, setData };
}