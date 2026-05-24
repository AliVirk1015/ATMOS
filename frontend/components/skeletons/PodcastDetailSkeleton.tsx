import { Skeleton } from "@/components/ui/skeleton"

export default function PodcastDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-24 rounded-lg" />
        <Skeleton className="h-12 w-12 rounded-xl" />
        <div>
          <Skeleton className="h-7 w-48" />
          <Skeleton className="mt-1 h-4 w-36" />
        </div>
      </div>
      <div className="rounded-2xl border border-default bg-surface-card p-5">
        <div className="mb-4 grid grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i}>
              <Skeleton className="h-3 w-16" />
              <Skeleton className="mt-1 h-4 w-20" />
            </div>
          ))}
        </div>
        <Skeleton className="h-16 w-full rounded-xl" />
      </div>
      <div className="rounded-2xl border border-default bg-surface-card p-5">
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton
              key={i}
              className="h-3"
              style={{ width: `${60 + (i * 7) % 30}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
