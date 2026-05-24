import { Skeleton } from "@/components/ui/skeleton"

export default function AdminCoursesSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-7 w-40" />
        <Skeleton className="mt-1 h-4 w-36" />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Skeleton className="h-9 flex-1 rounded-lg" />
        <div className="flex gap-2">
          <Skeleton className="h-9 w-28 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-default bg-surface-card p-5">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <Skeleton className="h-5 w-3/4" />
                <div className="mt-2 flex gap-1.5">
                  <Skeleton className="h-5 w-20 rounded-full" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
              </div>
              <Skeleton className="h-7 w-7 rounded-lg" />
            </div>
            <div className="mt-3 space-y-1">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-4/5" />
            </div>
            <div className="mt-4 flex flex-wrap gap-1">
              {Array.from({ length: 3 }).map((_, ti) => (
                <Skeleton key={ti} className="h-5 w-16 rounded-full" />
              ))}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl bg-white/[0.01] p-3">
              {Array.from({ length: 3 }).map((_, si) => (
                <div key={si} className="text-center">
                  <div className="inline-flex items-center gap-1">
                    <Skeleton className="h-3 w-3" />
                    <Skeleton className="h-4 w-8" />
                  </div>
                  <div className="mx-auto mt-1">
                    <Skeleton className="h-3 w-12" />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
