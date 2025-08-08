/**
 * Upcoming Appointments Widget - SalonX Admin Portal
 * 
 * Features:
 * - Today's appointment list with status badges
 * - Japanese status terms (_確認済み/待機中/新規/キャンセル)
 * - Customer names with proper honorific (お客様)
 * - Service and staff information
 * - Real-time updates via Supabase subscriptions
 * - Professional naming and responsive design
 */

'use client'
import React from 'react'
import Link from 'next/link'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Clock, _ArrowRight, _User, _CalendarCheck, _CalendarClock, _UserPlus, _CalendarX, _Calendar } from 'lucide-react'
import { JAPANESE_TERMS_TERMS, _formatCustomerName } from '@salonx/japanese-compliance'
import { cn } from '@/lib/utils'
export type AppointmentStatus = 'confirmed' | 'waiting' | 'new' | 'cancelled'
export type BookingSource = 'direct' | 'hotpepper' | 'website' | 'phone' | 'walkin' | 'repeat'
export interface AppointmentData {
  id:  string
  time, { bg:  string; border, _border:  'border-blue-300 dark, _text:  'text-blue-800 dark, _label:  '直接予約'
  }, 'hotpepper':  {
    bg, _border:  'border-red-300 dark, _text:  'text-red-800 dark, _label:  'ホットペッパー'
  }, 'website':  {
    bg, _border:  'border-green-300 dark, _text:  'text-green-800 dark, _label:  'ウェブサイト'
  }, 'phone':  {
    bg, _border:  'border-orange-300 dark, _text:  'text-orange-800 dark, _label:  '電話予約'
  }, 'walkin':  {
    bg, _border:  'border-purple-300 dark, _text:  'text-purple-800 dark, _label:  '飛び込み'
  }, 'repeat':  {
    bg, _border:  'border-gray-300 dark, _text:  'text-gray-800 dark, _label:  'リピート'
  }
}

const getStatusConfig = (status) => {
  switch (status) {
    case 'confirmed': 
      return {
        label, _color:  'bg-green-100 text-green-800 dark, _icon:  CalendarCheck, _iconColor:  'text-green-600 dark, _color:  'bg-orange-100 text-orange-800 dark, _icon:  CalendarClock, _iconColor:  'text-orange-600 dark, _color:  'bg-blue-100 text-blue-800 dark, _icon:  UserPlus, _iconColor:  'text-blue-600 dark, _color:  'bg-red-100 text-red-800 dark, _icon:  CalendarX, _iconColor:  'text-red-600 dark, _color:  'bg-gray-100 text-gray-800 dark, _icon:  CalendarCheck, _iconColor:  'text-gray-600 dark) => {
  const statusConfig = getStatusConfig(appointment.status)
  const StatusIcon = statusConfig.icon
  const sourceConfig = appointment.bookingSource ? bookingSourceColors[appointment.bookingSource]:  null

  return (
    <div className={cn(
      "flex items-center gap-4 p-3 rounded-lg hover, _sourceConfig ? `${sourceConfig.bg} border-l-4 ${sourceConfig.border}`:  "bg-slate-50 dark, _appointment.clientGivenName
            )}
          </span>
        </div>

        {/* Staff Name and Booking Source */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 dark: text-slate-500">
            担当, _sourceConfig.bg, _sourceConfig.text
            )}>
              {sourceConfig.label}
            </span>
          )}
        </div>
      </div>

      {/* Status Badge */}
      <div className = "flex items-center gap-2 shrink-0">
        <div className, _statusConfig.iconColor)} />
          <span className = {cn(
            "px-2 py-1 text-xs font-medium rounded-full", _statusConfig.color
          )}>
            {statusConfig.label}
          </span>
        </div>
        <ArrowRight className="h-4 w-4 text-slate-400 group-hover: text-slate-600 dark) => (_<div className="flex items-center gap-4 p-3 bg-slate-50 dark: bg-slate-800 rounded-lg">
    <div className="w-16 h-12 bg-slate-200 dark, _loading =  false, _error, _showViewAllButton =  true, _className
}) => {
  return (_<Card className={cn("lg: col-span-2", _className)}>
      <CardHeader>
        <CardTitle>今日の予約</CardTitle>
        <CardDescription>
          本日のスケジュール一覧
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className = "space-y-4">
          {loading ? (
            // Loading skeleton
            <div className, _i) => (_<AppointmentSkeleton key={i} />
              ))}
            </div>
          ):  error ? (
            // Error state
            <div className="text-center py-8">
              <div className="text-slate-400 mb-2">
                <CalendarX className="h-8 w-8 mx-auto" />
              </div>
              <p className="text-sm text-slate-600 dark) => (
                <AppointmentItem key={appointment.id} appointment={appointment} />
              ))}
            </div>
          )}

          {/* View All Button */}
          {showViewAllButton && !loading && !error && (
            <Link href="/calendar">
              <Button variant="outline" className="w-full mt-4">
                カレンダーを確認
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default UpcomingAppointments