import { Skeleton } from "@/components/ui/skeleton"

export default function InstructorDashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Skeleton className="h-7 w-40" />
          <Skeleton className="mt-1 h-4 w-48" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-44 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-default bg-surface-card p-5">
            <Skeleton className="inline-flex h-11 w-11 rounded-xl" />
            <Skeleton className="mt-3 h-7 w-16" />
            <Skeleton className="mt-1 h-3 w-20" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-default bg-surface-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-3 w-16" />
            </div>
            <div className="space-y-4">
              <div className="flex gap-6 border-b border-default pb-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-3 w-16" />
                ))}
              </div>
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 border-b border-white/[0.04] py-3">
                  <div className="flex w-48 items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <div>
                      <Skeleton className="h-3 w-24" />
                      <Skeleton className="mt-1 h-2 w-32" />
                    </div>
                  </div>
                  <div className="flex w-32 items-center gap-2">
                    <Skeleton className="h-1.5 w-20 rounded-full" />
                    <Skeleton className="h-3 w-8" />
                  </div>
                  <Skeleton className="h-5 w-14 rounded-full" />
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-3 w-12" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-default bg-surface-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Skeleton className="h-[18px] w-[18px] rounded" />
              <Skeleton className="h-5 w-24" />
            </div>
            <Skeleton className="h-7 w-20 rounded-lg" />
          </div>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="mb-3 rounded-xl border border-default p-3">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="mt-1 h-3 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
