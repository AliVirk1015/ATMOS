import { Skeleton } from "@/components/ui/skeleton"

export default function AdminDashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div>
        <Skeleton className="h-7 w-40" />
        <Skeleton className="mt-1 h-4 w-48" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-default bg-surface-card p-5">
            <Skeleton className="inline-flex h-11 w-11 rounded-xl" />
            <Skeleton className="mt-3 h-7 w-20" />
            <Skeleton className="mt-1 h-3 w-24" />
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-default bg-surface-card p-6">
        <Skeleton className="mb-4 h-5 w-32" />
        <div className="space-y-3">
          <div className="flex gap-6 border-b border-default pb-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-3 w-24" />
            ))}
          </div>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex gap-6 border-b border-white/[0.04] py-3">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-3 w-20" />
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-default bg-surface-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-5 rounded" />
            <Skeleton className="h-5 w-36" />
          </div>
          <Skeleton className="h-7 w-28 rounded-lg" />
        </div>
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-default py-12">
          <Skeleton className="h-9 w-9" />
          <Skeleton className="mt-3 h-4 w-32" />
          <Skeleton className="mt-1 h-3 w-48" />
        </div>
      </div>
    </div>
  )
}
