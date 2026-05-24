import { Skeleton } from "@/components/ui/skeleton"

export default function CourseDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-default bg-surface-card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
          <div className="flex-1">
            <Skeleton className="h-4 w-24 rounded-md" />
            <Skeleton className="mt-2 h-7 w-3/4" />
            <div className="mt-2 space-y-1">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-5/6" />
            </div>
            <div className="mt-4 flex gap-4">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="h-10 w-32 shrink-0 rounded-xl" />
        </div>
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4 w-28" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-default bg-surface-card p-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
              <div className="flex-1">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-40" />
                  <div className="flex gap-2">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-3 w-10" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
