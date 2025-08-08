/**
 * Business Hours Management Demo Component
 * 
 * Comprehensive demo showing business hours and holiday management working together.
 * This component demonstrates the full integration of Agent Gamma's deliverables.
 * 
 * Features:
 * - Complete business hours management
 * - Holiday settings integration
 * - Japanese cultural compliance
 * - Real-time validation and feedback
 * - Professional UI/UX patterns
 */

"use client"

import React, { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Clock, Calendar, Settings, Info } from 'lucide-react'
import { BusinessHours, HolidaySettings, type BusinessHoursType BusinessHoursType, type CustomHoliday } from './index'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { toast } from '@/lib/toast'
// =============================================================================
// DEMO DATA
// =============================================================================

const DEMO_BUSINESS_HOURS: BusinessHoursType = {
  monday: { isOpen: false, openTime: '10:00', closeTime: '19:00', hasBreak: false },
  tuesday: { isOpen: true, openTime: '10:00', closeTime: '19:00', hasBreak: true, breakStart: '14:00', breakEnd: '15:00' },
  wednesday: { isOpen: true, openTime: '10:00', closeTime: '19:00', hasBreak: true, breakStart: '14:00', breakEnd: '15:00' },
  thursday: { isOpen: true, openTime: '10:00', closeTime: '19:00', hasBreak: true, breakStart: '14:00', breakEnd: '15:00' },
  friday: { isOpen: true, openTime: '10:00', closeTime: '20:00', hasBreak: true, breakStart: '14:00', breakEnd: '15:00' },
  saturday: { isOpen: true, openTime: '09:00', closeTime: '20:00', hasBreak: true, breakStart: '13:00', breakEnd: '14:00' },
  sunday: { isOpen: true, openTime: '09:00', closeTime: '18:00', hasBreak: false }
}

const DEMO_CUSTOM_HOLIDAYS: CustomHoliday[] = [
  {
    id: 'demo-1',
    date: '2024-12-31',
    name: '大晦日特別営業',
    isFullDayClosed: false,
    specialHours: {
      openTime: '10:00',
      closeTime: '16:00'
    },
    recurring: 'yearly',
    description: '年末の特別営業日'
  },
  {
    id: 'demo-2',
    date: '2024-08-15',
    name: '夏季休業',
    isFullDayClosed: true,
    recurring: 'none',
    description: 'お盆期間中の休業'
  }
]

// =============================================================================
// MAIN DEMO COMPONENT
// =============================================================================

export function BusinessHoursDemo() {
  const [businessHours, setBusinessHours] =  useState<BusinessHoursType>(DEMO_BUSINESS_HOURS)
  const [customHolidays, setCustomHolidays] =  useState<CustomHoliday[]>(DEMO_CUSTOM_HOLIDAYS)
  const [loading, setLoading] = useState(false)

  const handleSaveBusinessHours = async (hours:  BusinessHoursType) => {
    setLoading(true)
    try {
      // Simulate API call
      await new Promise(resolve = > setTimeout(resolve, _1000))
      logger.info('Saving business hours: ', _hours)
      toast.success('営業時間を保存しました')
    } catch (error) {
      toast.error('営業時間の保存に失敗しました')
      throw error
    } finally {
      setLoading(false)
    }
  }

  const handleSaveHolidays = async (holidays:  CustomHoliday[]) => {
    setLoading(true)
    try {
      // Simulate API call
      await new Promise(resolve = > setTimeout(resolve, _1000))
      logger.info('Saving holidays: ', _holidays)
      toast.success('休日設定を保存しました')
    } catch (error) {
      toast.error('休日設定の保存に失敗しました')
      throw error
    } finally {
      setLoading(false)
    }
  }

  // Get current operating status
  const getCurrentStatus =  () => {
    const now = new Date()
    const currentDay = now.getDay()
    const dayKeys = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
    const currentDayKey = dayKeys[currentDay] as keyof BusinessHoursType
    const daySchedule = businessHours[currentDayKey]
    
    if (!daySchedule.isOpen) {
      return { status: '定休日', color: 'text-red-600' }
    }
    
    const currentTime = now.toTimeString().slice(0, 5) // HH:MM format
    const openTime = daySchedule.openTime
    const closeTime = daySchedule.closeTime
    
    if (currentTime < openTime) {
      return { status: `${openTime}開店`, color: 'text-yellow-600' }
    } else if (currentTime > closeTime) {
      return { status: '営業終了', color: 'text-red-600' }
    } else {
      // Check if in break time
      if (daySchedule.hasBreak && daySchedule.breakStart && daySchedule.breakEnd) {
        if (currentTime >= daySchedule.breakStart && currentTime <= daySchedule.breakEnd) {
          return { status: '休憩中', color: 'text-orange-600' }
        }
      }
      return { status: '営業中', color: 'text-green-600' }
    }
  }

  const currentStatus = getCurrentStatus()

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">営業時間・休日設定</h1>
            <p className="text-muted-foreground">
              サロンの営業時間と休日を管理します
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={currentStatus.color}>
              現在: {currentStatus.status}
            </Badge>
          </div>
        </div>

        {/* Info Alert */}
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            <strong>Agent Gamma実装デモ:</strong> 
            営業時間管理と休日設定の完全統合システムです。
            日本の美容室に特化した機能とUIを提供します。
          </AlertDescription>
        </Alert>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="business-hours" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="business-hours" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            営業時間設定
          </TabsTrigger>
          <TabsTrigger value="holidays" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            休日設定
          </TabsTrigger>
        </TabsList>

        {/* Business Hours Tab */}
        <TabsContent value="business-hours" className="space-y-6">
          <BusinessHours
            value={businessHours}
            onChange={setBusinessHours}
            onSave={handleSaveBusinessHours}
            loading={loading}
          />
        </TabsContent>

        {/* Holidays Tab */}
        <TabsContent value="holidays" className="space-y-6">
          <HolidaySettings
            customHolidays={customHolidays}
            onCustomHolidaysChange={setCustomHolidays}
            onSave={handleSaveHolidays}
            loading={loading}
          />
        </TabsContent>
      </Tabs>

      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            設定サマリー
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Business Hours Summary */}
            <div className="space-y-2">
              <h4 className="font-medium">営業日数</h4>
              <div className="text-2xl font-bold">
                {Object.values(businessHours).filter(day => day.isOpen).length}日
                <span className="text-sm font-normal text-muted-foreground ml-1">/ 週</span>
              </div>
            </div>

            {/* Custom Holidays Summary */}
            <div className="space-y-2">
              <h4 className="font-medium">カスタム休日</h4>
              <div className="text-2xl font-bold">
                {customHolidays.length}日
                <span className="text-sm font-normal text-muted-foreground ml-1">設定済み</span>
              </div>
            </div>
          </div>

          {/* Development Notes */}
          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
            <h4 className="font-medium mb-2">Agent Gamma 実装ハイライト</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• 日本語曜日名と24時間表示による文化的コンプライアンス</li>
              <li>• 30分間隔のタイムピッカーと営業時間検証</li>
              <li>• 休憩時間管理とビジュアル表示</li>
              <li>• 国民の祝日との統合とカスタム休日管理</li>
              <li>• リアルタイム営業状況表示とテンプレート機能</li>
              <li>• TypeScript型安全性とアクセシビリティ対応</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default BusinessHoursDemo