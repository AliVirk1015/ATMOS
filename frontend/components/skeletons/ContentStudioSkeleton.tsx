import { Skeleton } from "@/components/ui/skeleton"

export default function ContentStudioSkeleton() {
  return (
    <div className="space-y-8">
      <div>
        <Skeleton className="h-7 w-48" />
        <Skeleton className="mt-2 h-4 w-64" />
      </div>
      <div className="rounded-2xl border border-default bg-surface-card p-5">
        <div className="mb-4 flex items-center gap-2">
          <Skeleton className="h-4 w-5 rounded" />
          <Skeleton className="h-4 w-36" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i}>
              <Skeleton className="mb-2 h-3 w-16" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-default bg-surface-card p-6">
            <Skeleton className="mb-4 h-14 w-14 rounded-2xl" />
            <Skeleton className="h-5 w-32" />
            <div className="mt-2 space-y-1">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-4/5" />
            </div>
            <div className="mt-4 flex items-center gap-1">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
