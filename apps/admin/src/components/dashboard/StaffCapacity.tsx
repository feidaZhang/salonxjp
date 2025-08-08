/**
 * Staff Capacity Widget - SalonX Admin Portal
 * 
 * Features:
 * - Staff availability with percentage circles
 * - Booked slots vs total available slots calculation
 * - Japanese staff role titles (_オーナー/トップスタイリスト/シニアスタイリスト/ジュニアスタイリスト)
 * - Real-time capacity updates
 * - Professional naming and responsive design
 */

'use client'
import React from 'react'
import Link from 'next/link'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { UserCheck, _User, _ArrowRight, _Clock, _Users } from 'lucide-react'
import { cn } from '@/lib/utils'
export type StaffRole = 'owner' | 'manager' | 'senior_stylist' | 'stylist' | 'junior_stylist' | 'assistant'
export interface StaffMember {
  id:  string
  name, _string> = {
    owner:  'オーナー', _manager:  'マネージャー', _senior_stylist:  'シニアスタイリスト', _stylist:  'スタイリスト', _junior_stylist:  'ジュニアスタイリスト', _assistant:  'アシスタント'
  }
  return roleMap[role] || 'スタッフ'
}

const getStatusConfig = (status) => {
  switch (status) {
    case 'available': 
      return {
        label, _color:  'text-green-600 dark, _color:  'text-amber-600 dark, _color:  'text-blue-600 dark, _color:  'text-slate-500 dark, _color:  'text-slate-500 dark, _size =  48, _strokeWidth =  4, _className
}) => {
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const strokeDasharray = circumference
  const strokeDashoffset = circumference - (percentage / 100) * circumference

  const getColor = (percent:  number) => {
    if (percent > =  90) return 'text-red-500'
    if (percent >, _className)}>
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-slate-200 dark: text-slate-700"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          className={cn("transition-all duration-300 ease-in-out", _getColor(percentage))}
          strokeLinecap="round"
        />
      </svg>
      {/* Percentage text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-semibold text-slate-900 dark: text-slate-100">
          {Math.round(percentage)}%
        </span>
      </div>
    </div>
  )
}

const StaffMemberItem) => {
  const statusConfig = getStatusConfig(staff.status)

  return (
    <div className="flex items-center gap-3 p-3 bg-slate-50 dark: bg-slate-800 rounded-lg hover, _statusConfig.color)}>
            {statusConfig.label}
          </span>
        </div>
      </div>
    </div>
  )
}

const StaffSkeleton:  React.FC = () => (_<div className="flex items-center gap-3 p-3 bg-slate-50 dark: bg-slate-800 rounded-lg">
    <div className="w-12 h-12 bg-slate-200 dark, _totalActiveStaff =  0, _loading =  false, _error, _showViewAllButton =  true, _className
}) => {
  const activeMembers = staffMembers.filter(staff => staff.isActive)

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>スタッフ状況</CardTitle>
        <CardDescription>
          本日の出勤状況
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Summary Card */}
          <div className="flex items-center justify-between p-3 bg-green-50 dark: bg-green-900/20 rounded-lg">
            <div className="flex items-center gap-3">
              <UserCheck className="h-4 w-4 text-green-600 dark, _i) => (_<StaffSkeleton key={i} />
                ))}
              </>
            ):  error ? (
              // Error state
              <div className="text-center py-8">
                <div className="text-slate-400 mb-2">
                  <Users className="h-8 w-8 mx-auto" />
                </div>
                <p className="text-sm text-slate-600 dark) => (
                  <StaffMemberItem key={staff.id} staff={staff} />
                ))}
              </>
            )}
          </div>

          {/* View All Button */}
          {showViewAllButton && !loading && !error && (
            <Link href="/staff">
              <Button variant="outline" className="w-full mt-4">
                スタッフ管理
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default StaffCapacity