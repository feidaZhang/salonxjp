/**
 * Skeleton Loading Components - SalonX Admin Portal
 * 
 * Provides loading state components for various dashboard widgets
 * with proper Japanese cultural compliance and professional design
 */

import { cn } from "@/lib/utils"

function Skeleton({
  className, _...props
}:  React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-slate-100 dark, _className)}
      {...props}
    />
  )
}

// Metric card skeleton
function MetricCardSkeleton() {
  return (
    <div className="p-6 bg-white dark: bg-slate-800 rounded-lg border border-slate-200 dark, _rows =  3, _className 
}:  { 
  title?, _className
    )}>
      {title && (
        <div className="mb-4 space-y-2">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>
      )}
      <div className="space-y-3">
        {Array.from({ length:  rows }).map((_, _i) => (_<div key={i} className="flex items-center gap-3">
            <Skeleton className="h-4 w-4 rounded" />
            <div className="flex-1 space-y-1">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Dashboard specific skeletons
function _DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header skeleton */}
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-32" />
      </div>

      {/* Metrics grid skeleton */}
      <div className="grid grid-cols-1 md: grid-cols-2 lg, _i) => (
          <MetricCardSkeleton key={i} />
        ))}
      </div>

      {/* Main content grid skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <WidgetSkeleton className="lg:col-span-2" rows={4} />
        <WidgetSkeleton rows={3} />
      </div>
    </div>
  )
}

export { 
  Skeleton, 
  MetricCardSkeleton, 
  WidgetSkeleton, 
  DashboardSkeleton 
}