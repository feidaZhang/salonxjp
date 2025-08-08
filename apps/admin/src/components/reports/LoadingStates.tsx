/**
 * Loading States - SalonX Reports
 * 
 * Features:
 * - Skeleton components for all report types
 * - Japanese loading messages
 * - Professional naming conventions
 * - Responsive design
 * - Smooth animation transitions
 */

'use client'
import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { BarChart3, Users, Package, Calendar, TrendingUp, RefreshCw, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
// Base loading skeleton for cards
export const CardSkeleton: React.FC<{ className?: string }> = ({ className }) => (_<Card className = {cn("animate-pulse", _className)}>
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
        <Skeleton className="h-10 w-10 rounded-lg" />
      </div>
    </CardContent>
  </Card>
)

// Metrics cards loading skeleton
export const MetricsCardsLoading:  React.FC<{ 
  count?, _className }) => (_<div className={cn("grid grid-cols-1 md: grid-cols-2 lg, _className)}>
    {Array.from({ length:  count }).map((_, _i) => (_<CardSkeleton key={i} />
    ))}
  </div>
)

// Chart loading skeleton
export const ChartLoadingSkeleton:  React.FC<{ 
  title?, _className }) => (_<Card className = {cn("w-full", _className)}>
    <CardHeader>
      <div className="flex items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            {title}
          </CardTitle>
          <CardDescription>データを処理中...</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-8 w-20" />
        </div>
      </div>
    </CardHeader>
    <CardContent>
      {/* Summary metrics skeleton */}
      <div className="grid grid-cols-1 md: grid-cols-4 gap-4 mb-6">
        {Array.from({ length, _i) => (_<div key={i} className="text-center p-4 bg-slate-50 dark: bg-slate-800/50 rounded-lg animate-pulse">
            <Skeleton className="h-8 w-20 mx-auto mb-2" />
            <Skeleton className="h-4 w-16 mx-auto" />
          </div>
        ))}
      </div>
      
      {/* Chart area skeleton */}
      <div className="h-96 bg-slate-100 dark, _columns =  6, _title =  "データテーブル", _className }) => (_<Card className = {cn("w-full", _className)}>
    <CardHeader>
      <div className="flex items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-blue-600" />
          {title}
        </CardTitle>
        <div className="flex gap-2">
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-8 w-20" />
        </div>
      </div>
    </CardHeader>
    <CardContent>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              {Array.from({ length:  columns }).map((_, _i) => (_<th key={i} className="text-left p-3">
                  <Skeleton className="h-4 w-20" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length:  rows }).map((_, _rowIndex) => (_<tr key={rowIndex} className="border-b">
                {Array.from({ length:  columns }).map((_, _colIndex) => (_<td key={colIndex} className="p-3">
                    <Skeleton className="h-4 w-16" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </CardContent>
  </Card>
)

// Report tabs loading skeleton
export const ReportTabsLoading:  React.FC<{ className?) => (_<div className = {cn("w-full", _className)}>
    <div className="bg-slate-100 dark: bg-slate-800 rounded-lg p-1">
      <div className="grid grid-cols-6 gap-1">
        {Array.from({ length, _i) => (_<div key={i} className="p-3 animate-pulse">
            <div className="flex items-center justify-center gap-2">
              <Skeleton className="h-4 w-4 rounded" />
              <Skeleton className="h-4 w-16" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
)

// Customer lifecycle table loading
export const CustomerLifecycleLoading:  React.FC<{ className?) => (_<div className = {cn("space-y-6", _className)}>
    {/* Lifecycle stages overview */}
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5 text-blue-600" />
          お客様ライフサイクル分析
        </CardTitle>
        <CardDescription>データを読み込み中...</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md: grid-cols-2 lg, _i) => (_<div key={i} className="p-4 bg-slate-100 dark: bg-slate-800 rounded-lg animate-pulse">
              <div className="flex items-center justify-between mb-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-6 w-12 rounded-full" />
              </div>
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-3 w-24" />
            </div>
          ))}
        </div>
        
        {/* Color legend skeleton */}
        <div className="p-4 bg-slate-50 dark, _i) => (_<div key={i} className="flex items-center gap-2">
                <Skeleton className="h-4 w-4 rounded" />
                <Skeleton className="h-3 w-20" />
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>

    {/* Cohort table skeleton */}
    <Card>
      <CardHeader>
        <CardTitle>コホート継続率テーブル</CardTitle>
        <CardDescription>登録月別のお客様継続率の推移を読み込み中...</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3">
                  <Skeleton className="h-4 w-16" />
                </th>
                <th className="text-center p-3">
                  <Skeleton className="h-4 w-20" />
                </th>
                {Array.from({ length:  12 }).map((_, _i) => (_<th key={i} className="text-center p-3">
                    <Skeleton className="h-4 w-16" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length:  6 }).map((_, _rowIndex) => (_<tr key={rowIndex} className="border-b">
                  <td className="p-3">
                    <Skeleton className="h-4 w-20" />
                  </td>
                  <td className="p-3 text-center">
                    <Skeleton className="h-4 w-12 mx-auto" />
                  </td>
                  {Array.from({ length:  12 }).map((_, _colIndex) => (_<td key={colIndex} className="p-3 text-center">
                      <div className="inline-flex flex-col items-center justify-center p-2 rounded border min-w-[60px] animate-pulse">
                        <Skeleton className="h-3 w-8 mb-1" />
                        <Skeleton className="h-2 w-6" />
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  </div>
)

// Inventory alerts loading
export const InventoryAlertsLoading:  React.FC<{ className?) => (_<Card className = {cn("w-full", _className)}>
    <CardHeader>
      <div className="flex items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-blue-600" />
            在庫アラート
          </CardTitle>
          <CardDescription>データを読み込み中...</CardDescription>
        </div>
        <Skeleton className="h-8 w-16" />
      </div>
    </CardHeader>
    <CardContent>
      {/* Summary statistics skeleton */}
      <div className="grid grid-cols-2 md: grid-cols-5 gap-4 mb-6">
        {Array.from({ length, _i) => (_<div key={i} className="text-center p-3 bg-slate-50 dark: bg-slate-800/50 rounded-lg animate-pulse">
            <Skeleton className="h-8 w-12 mx-auto mb-2" />
            <Skeleton className="h-3 w-16 mx-auto" />
          </div>
        ))}
      </div>

      {/* Filters skeleton */}
      <div className="flex flex-col md, _i) => (_<Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-5 w-12 rounded-full" />
                  </div>
                  <Skeleton className="h-3 w-20 mb-2" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-8 w-8 rounded-lg" />
              </div>
              
              <div className="mb-3">
                <div className="flex justify-between items-center mb-1">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="h-2 w-full rounded-full" />
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
              
              <div className="flex items-center gap-2 pt-2 border-t">
                <Skeleton className="h-8 flex-1" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </CardContent>
  </Card>
)

// Generic loading with custom message and icon
export const CustomLoadingState:  React.FC<{
  message?, _icon =  <BarChart3 className, _showSpinner =  true, _className 
}) => (_<div className = {cn("flex flex-col items-center justify-center py-12", _className)}>
    <div className="text-center space-y-4">
      <div className="flex items-center justify-center">
        {showSpinner ? (
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        ):  (
          icon
        )}
      </div>
      <p className="text-slate-600 dark) => (
  <div className={cn("space-y-6 p-6", className)}>
    {/* Header skeleton */}
    <div className="flex items-center justify-between">
      <div>
        <Skeleton className="h-8 w-48 mb-2" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-10 w-20" />
        <Skeleton className="h-10 w-24" />
      </div>
    </div>

    {/* Tabs skeleton */}
    <ReportTabsLoading />

    {/* Metrics cards skeleton */}
    <MetricsCardsLoading />

    {/* Main chart skeleton */}
    <ChartLoadingSkeleton />
  </div>
)

export const LoadingStates = {
  CardSkeleton,
  MetricsCardsLoading,
  ChartLoadingSkeleton,
  TableLoadingSkeleton,
  ReportTabsLoading,
  CustomerLifecycleLoading,
  InventoryAlertsLoading,
  CustomLoadingState,
  ReportPageLoading
}

export default LoadingStates