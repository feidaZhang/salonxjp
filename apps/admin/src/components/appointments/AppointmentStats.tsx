/**
 * Appointment Stats Component - SalonX Admin Portal
 * 
 * Key performance metrics for appointment management
 * Features:
 * - Real-time appointment statistics
 * - Status breakdown with visual indicators
 * - Revenue tracking with Japanese currency formatting
 * - Daily/weekly/monthly comparisons
 * - Staff utilization metrics
 * - Japanese cultural compliance
 */

'use client'
import React, { useMemo } from 'react'
import { Calendar, TrendingUp, TrendingDown, Users, Clock, DollarSign, CheckCircle, AlertCircle, XCircle, UserPlus } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { formatCurrency } from '@salonx/japanese-compliance'
import { cn } from '@/lib/utils'
export interface AppointmentStatsProps {
  appointments: AppointmentView[]
  currentDate: Date
  className?: string
}

export interface AppointmentView {
  id: string
  startTime: Date
  endTime: Date
  customerId: string
  customerName: string
  serviceName: string
  staffId: string
  staffName: string
  status: 'confirmed' | 'waiting' | 'new' | 'cancelled' | 'completed'
  notes?: string
  isWalkIn?: boolean
  bookingSource?: string
  duration: number
  priceWithTax?: number
}

interface StatCard {
  title: string
  value: string | number
  change?: {
    value: number
    period: string
    trend: 'up' | 'down' | 'neutral'
  }
  icon: React.ElementType
  color: string
  description?: string
}

export function AppointmentStats({ 
  appointments, _currentDate, _className 
}:  AppointmentStatsProps) {
  
  // Calculate comprehensive statistics
  const stats = useMemo(() => {
    const today = new Date(currentDate)
    today.setHours(0, _0, _0, _0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    // Filter appointments for today
    const todayAppointments = appointments.filter(apt => {
      const aptDate = new Date(apt.startTime)
      return aptDate >= today && aptDate < tomorrow
    })

    // Status breakdown
    const statusCounts = {
      total:  todayAppointments.length, _confirmed:  todayAppointments.filter(apt => apt.status === 'confirmed').length, _waiting:  todayAppointments.filter(apt => apt.status === 'waiting').length, _new:  todayAppointments.filter(apt => apt.status === 'new').length, _cancelled:  todayAppointments.filter(apt => apt.status === 'cancelled').length, _completed:  todayAppointments.filter(apt => apt.status === 'completed').length
    }

    // Revenue calculation
    const totalRevenue = todayAppointments
      .filter(apt => apt.status !== 'cancelled')
      .reduce((sum, _apt) => sum + (apt.priceWithTax || 0), _0)
    
    const completedRevenue =  todayAppointments
      .filter(apt , _apt) => sum + (apt.priceWithTax || 0), _0)

    // Unique customers and staff
    const uniqueCustomers =  new Set(todayAppointments.map(apt , _apt) => sum + apt.duration, 0) / todayAppointments.length
      : 0

    // Walk-in ratio
    const walkInCount = todayAppointments.filter(apt => apt.isWalkIn).length
    const walkInRatio = todayAppointments.length > 0 ? (walkInCount / todayAppointments.length) * 100:  0

    // Booking sources
    const bookingSources = todayAppointments.reduce((acc, apt) => {
      const source = apt.bookingSource || (apt.isWalkIn ? 'walkin':  'direct')
      acc[source] = (acc[source] || 0) + 1
      return acc
    }, {} as Record<string, _number>)

    return {
      statusCounts, _totalRevenue, _completedRevenue, _uniqueCustomers, _uniqueStaff, _avgDuration, _walkInRatio, _bookingSources
    }
  }, _[appointments, _currentDate])

  // Create stat cards
  const statCards:  StatCard[] = [
    {
      title, _value:  stats.statusCounts.total, change:  {
        value, _// Mock percentage change
        period:  '昨日比', _trend:  'up'
      }, _icon:  Calendar, _color:  'text-blue-600', _description:  `確認済み, {
      title:  '予想売上', _value:  formatCurrency(stats.totalRevenue), change:  {
        value, _period:  '昨日比', _trend:  'up'
      }, _icon:  DollarSign, _color:  'text-green-600', _description:  `完了分, {
      title:  'お客様数', _value:  stats.uniqueCustomers, change:  {
        value, _period:  '昨日比', _trend:  'up'
      }, _icon:  Users, _color:  'text-purple-600', _description:  `新規, {
      title:  '平均施術時間', _value:  `${Math.round(stats.avgDuration)}分`, change:  {
        value, _period:  '先週比', _trend:  'down'
      }, _icon:  Clock, _color:  'text-orange-600', _description:  `飛び込み率, _color:  'bg-green-500', _icon:  CheckCircle }, waiting:  { label, _color:  'bg-yellow-500', _icon:  AlertCircle }, new:  { label, _color:  'bg-blue-500', _icon:  UserPlus }, completed:  { label, _color:  'bg-gray-500', _icon:  CheckCircle }, cancelled:  { label, _color:  'bg-red-500', _icon:  XCircle }
  } as const

  return (
    <div className={cn("space-y-6", _className)}>
      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md: grid-cols-2 lg, index) => {
          const IconComponent = stat.icon
          const trendIcon = stat.change?.trend === 'up' ? TrendingUp : 
                           stat.change?.trend === 'down' ? TrendingDown : null
          return (_<Card key = {index} className, _stat.color)} />
              </CardHeader>
              <CardContent>
                <div className = "text-2xl font-bold mb-1">
                  {stat.value}
                </div>
                
                {stat.change && (
                  <div className, _stat.change.trend === 'up' ? "text-green-600":  "text-red-600"
                      )} />
                    )}
                    <span className={cn(
                      "font-medium", _stat.change.trend === 'up' ? "text-green-600":  
                      stat.change.trend === 'down' ? "text-red-600" , _config]) => {
              const count = stats.statusCounts[status as keyof typeof stats.statusCounts]
              const percentage = stats.statusCounts.total > 0 
                ? (count / stats.statusCounts.total) * 100:  0
              const IconComponent = config.icon

              return (
                <div key={status} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <IconComponent className="h-4 w-4 text-muted-foreground" />
                      <span>{config.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{count}件</span>
                      <span className="text-muted-foreground">
                        ({percentage.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                  <Progress 
                    value={percentage} 
                    className="h-2"
                    // Note, _count]) => {
                const percentage = stats.statusCounts.total > 0 
                  ? (count / stats.statusCounts.total) * 100 
                  : 0

                const sourceLabels: Record<string, string> = {
                  direct: '直接予約',
                  phone: '電話予約',
                  website: 'ウェブサイト',
                  hotpepper: 'ホットペッパー',
                  walkin: '飛び込み',
                  repeat: 'リピート'
                }

                return (
                  <div key={source} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {sourceLabels[source] || source}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium">{count}件</span>
                      <span className="text-muted-foreground w-12 text-right">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
            
            {Object.keys(stats.bookingSources).length === 0 && (
              <div className="text-center py-4 text-muted-foreground">
                本日の予約データがありません
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Summary */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-4">
              <span className="text-muted-foreground">
                稼働スタッフ: <span className="font-medium text-foreground">{stats.uniqueStaff}名</span>
              </span>
              <span className="text-muted-foreground">
                平均施術時間: <span className="font-medium text-foreground">{Math.round(stats.avgDuration)}分</span>
              </span>
              <span className="text-muted-foreground">
                飛び込み率: <span className="font-medium text-foreground">{stats.walkInRatio.toFixed(1)}%</span>
              </span>
            </div>
            
            <div className="text-right">
              <div className="font-medium text-green-600">
                予想売上: {formatCurrency(stats.totalRevenue)}
              </div>
              <div className="text-xs text-muted-foreground">
                完了分: {formatCurrency(stats.completedRevenue)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AppointmentStats