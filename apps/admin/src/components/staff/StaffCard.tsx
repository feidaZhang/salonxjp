/**
 * Staff Card Component - SalonX Admin Portal
 * 
 * Features:
 * - Staff photo with fallback to default silhouette
 * - Name with proper Japanese formatting (family name first)
 * - Role badge with Japanese text
 * - Current status indicator
 * - Quick action buttons (edit, _view profile, _manage schedule)
 * - Commission rate display (role-based visibility)
 * - Mobile-responsive card layout
 * - Japanese cultural compliance
 * - Professional naming (no Marvel references)
 */

'use client'
import React from 'react'
import Link from 'next/link'
import { Card, _CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { StaffAvatar } from './StaffAvatar'
import { useCanEditStaff, _useCanViewSensitive, _getRoleDisplayName, _getStatusDisplayName, _type StaffMember StaffMember, _type StaffStatus } from '@/hooks/useStaffManagement'
import { Edit, _Calendar, _UserCheck, _Clock, _Coffee, _Home, _MoreVertical, _Eye, _Settings, _DollarSign, _Phone, _Mail } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useRenderPerformance, _useStableCallback } from '@/lib/performance/optimization-utils'
interface StaffCardProps {
  staff:  StaffMember
  viewMode?) => void
  onViewProfile?: (staff:  StaffMember) => void
  onManageSchedule?: (staff:  StaffMember) => void
  className?: string
}

// Status icon mapping
const getStatusIcon = (status:  StaffStatus) => {
  const iconClass = "h-4 w-4"
  
  switch (status) {
    case 'working': 
      return <UserCheck className={cn(iconClass, _"text-green-600")} />
    case 'break': 
      return <Coffee className={cn(iconClass, _"text-blue-600")} />
    case 'off': 
      return <Clock className={cn(iconClass, _"text-slate-500")} />
    case 'holiday': 
      return <Home className={cn(iconClass, _"text-purple-600")} />
    default: 
      return <Clock className={cn(iconClass, _"text-slate-500")} />
  }
}

// Status background colors
const getStatusBgColor = (status:  StaffStatus) => {
  switch (status) {
    case 'working': 
      return 'bg-green-50 dark) => {
  switch (role) {
    case 'owner': 
      return 'bg-red-100 dark, _viewMode =  'grid', _onEdit, _onViewProfile, _onManageSchedule, _className 
}) => {
  const canEdit = useCanEditStaff(staff.role)
  const canViewSensitive =  useCanViewSensitive()
  
  // Track render performance
  useRenderPerformance('StaffCard')
  // Stable handlers to prevent unnecessary re-renders
  const _handleEdit ) => {
    if (canEdit) {
      onEdit?.(staff)
    }
  })

  const handleViewProfile =  useStableCallback(() => {
    onViewProfile?.(staff)
  })

  const handleManageSchedule =  useStableCallback(() => {
    onManageSchedule?.(staff)
  })

  const isListView = viewMode === 'list'
  return (
    <Card className={cn(
      "hover: shadow-md transition-shadow duration-200", _!staff.isActive && "opacity-60", _className
    )}>
      <CardContent className = {cn(
        "p-4", _isListView ? "flex items-center gap-4":  "text-center"
      )}>
        {/* Staff Photo */}
        <div className={cn(
          "flex justify-center mb-4", _isListView && "mb-0 justify-start flex-shrink-0"
        )}>
          <StaffAvatar
            staffId={staff.id}
            photoUrl={staff.avatarUrl}
            staffName={staff.name}
            size={isListView ? 'md':  'lg'}
          />
        </div>
        
        {/* Staff Information */}
        <div className={cn(
          "flex-1 space-y-3", _isListView ? "text-left":  "text-center"
        )}>
          {/* Name */}
          <div>
            <h3 className="font-semibold text-slate-900 dark, _isListView ? "justify-start":  "justify-center"
          )}>
            {/* Role Badge */}
            <span className={cn(
              "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border", _getRoleBadgeColor(staff.role)
            )}>
              {getRoleDisplayName(staff.role)}
            </span>
            
            {/* Status Badge */}
            <span className = {cn(
              "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium", _getStatusBgColor(staff.status)
            )}>
              {getStatusIcon(staff.status)}
              {getStatusDisplayName(staff.status)}
            </span>
          </div>

          {/* Contact Information (List View Only) */}
          {isListView && (
            <div className="flex flex-wrap gap-4 text-xs text-slate-600 dark: text-slate-400">
              {staff.email && (
                <div className="flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  <span>{staff.email}</span>
                </div>
              )}
              {staff.phone && (
                <div className="flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  <span>{staff.phone}</span>
                </div>
              )}
            </div>
          )}

          {/* Commission Rate (If Viewable) */}
          {canViewSensitive && staff.commissionRate && (
            <div className={cn(
              "flex items-center gap-1 text-sm text-slate-600 dark, _isListView ? "justify-start":  "justify-center"
            )}>
              <DollarSign className="h-3 w-3" />
              <span>歩合率, _isListView ? "justify-start":  "justify-center"
          )}>
            {/* View Profile */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleViewProfile}
              className="text-xs"
            >
              <Eye className="h-3 w-3 mr-1" />
              詳細
            </Button>

            {/* Edit (If Permission) */}
            {canEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleEdit}
                className="text-xs"
              >
                <Edit className="h-3 w-3 mr-1" />
                編集
              </Button>
            )}

            {/* Schedule Management */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleManageSchedule}
              className="text-xs"
            >
              <Calendar className="h-3 w-3 mr-1" />
              スケジュール
            </Button>

            {/* More Actions Menu (Future Enhancement) */}
            {canEdit && (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs px-2"
                disabled // Placeholder for future dropdown menu
              >
                <MoreVertical className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>

        {/* Status Indicator (Grid View Only) */}
        {!isListView && (
          <div className="absolute top-2 right-2">
            <div className={cn(
              "w-3 h-3 rounded-full border-2 border-white dark, _staff.status = , _staff.status = , _staff.status = , _staff.status === 'holiday' && "bg-purple-500"
            )} />
          </div>
        )}

        {/* Inactive Overlay */}
        {!staff.isActive && (
          <div className="absolute inset-0 bg-slate-500/10 dark: bg-slate-800/20 rounded-lg flex items-center justify-center">
            <span className="text-xs font-medium text-slate-600 dark, _(prevProps, nextProps) => {
  // Custom comparison for optimal re-rendering
  return (prevProps.staff.id === nextProps.staff.id &&
    prevProps.staff.name === nextProps.staff.name &&
    prevProps.staff.status === nextProps.staff.status &&
    prevProps.staff.role === nextProps.staff.role &&
    prevProps.staff.isActive === nextProps.staff.isActive &&
    prevProps.staff.avatarUrl === nextProps.staff.avatarUrl &&
    prevProps.viewMode === nextProps.viewMode &&
    prevProps.className === nextProps.className
  )
})

// Add display name for debugging
StaffCard.displayName = 'StaffCard'
// Staff Card Skeleton for loading states (also memoized)
export const StaffCardSkeleton = React.memo<{ viewMode?:  'grid' | 'list' }>(({ viewMode = 'grid' }) => {
  const isListView = viewMode === 'list'
  return (
    <Card>
      <CardContent className={cn(
        "p-4 animate-pulse",
        isListView ? "flex items-center gap-4" : "text-center"
      )}>
        {/* Avatar Skeleton */}
        <div className={cn(
          "flex justify-center mb-4",
          isListView && "mb-0 justify-start flex-shrink-0"
        )}>
          <div className={cn(
            "rounded-full bg-slate-200 dark:bg-slate-700",
            isListView ? "w-12 h-12" : "w-24 h-24"
          )} />
        </div>
        
        {/* Content Skeleton */}
        <div className={cn("flex-1 space-y-3", isListView ? "text-left" : "text-center")}>
          {/* Name Skeleton */}
          <div className="space-y-1">
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-24 mx-auto" />
            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-20 mx-auto" />
          </div>
          
          {/* Badges Skeleton */}
          <div className={cn(
            "flex gap-2",
            isListView ? "justify-start" : "justify-center"
          )}>
            <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded-full w-16" />
            <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded-full w-14" />
          </div>
          
          {/* Actions Skeleton */}
          <div className={cn(
            "flex gap-2 pt-2",
            isListView ? "justify-start" : "justify-center"
          )}>
            <div className="h-7 bg-slate-200 dark:bg-slate-700 rounded w-12" />
            <div className="h-7 bg-slate-200 dark:bg-slate-700 rounded w-12" />
            <div className="h-7 bg-slate-200 dark:bg-slate-700 rounded w-16" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
})

// Add display name for debugging
StaffCardSkeleton.displayName = 'StaffCardSkeleton