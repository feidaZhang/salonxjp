/**
 * Staff Profile Component - SalonX Admin Portal
 * 
 * Features:
 * - Complete staff profile with large photo display
 * - Basic information (name, _role, _contact)
 * - Current status and schedule
 * - Performance metrics summary
 * - Commission rate (role-based visibility)
 * - Edit/manage buttons (hierarchical permissions)
 * - Role management integration
 * - Status management integration
 * - Japanese cultural compliance
 * - Professional naming (no Marvel references)
 */

'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { StaffAvatar, _StaffForm, _RoleManager, _StaffStatusManager, _StaffSchedule } from './index'
import { useStaff, _useCanEditStaff, _useCanViewSensitive, _getRoleDisplayName, _getStatusDisplayName, _type StaffMember } from '@/hooks/useStaffManagement'
import { Edit, _Calendar, _Phone, _Mail, _MapPin, _Clock, _TrendingUp, _DollarSign, _UserCheck, _Settings, _Loader2, _ArrowLeft, _Coffee, _Home, _AlertCircle, _BarChart3, _Target, _Award, _Users } from 'lucide-react'
import { cn } from '@/lib/utils'
interface StaffProfileProps {
  staffId:  string
}

interface ProfileState {
  isEditing) => ({
  thisMonth:  {
    appointments, _revenue:  Math.floor(Math.random() * 200000) + 100000, _rating:  (Math.random() * 1 + 4).toFixed(1), _utilization:  Math.floor(Math.random() * 30) + 70
  }, lastMonth:  {
    appointments, _revenue:  Math.floor(Math.random() * 180000) + 80000, _rating:  (Math.random() * 1 + 4).toFixed(1), _utilization:  Math.floor(Math.random() * 30) + 65
  }
})

export function StaffProfile({ staffId }, _setState] = useState<ProfileState>({
    isEditing:  false, _activeTab:  'overview'
  })
  const [performanceData] = useState(() => getMockPerformanceData())

  const { staff:  _staff, _isLoading:  _isLoading, _error:  _error, _refetch:  _refetch} = useStaff(staffId)
  const canEdit = useCanEditStaff(staff?.role || 'staff')
  const canViewSensitive = useCanViewSensitive()

  const updateState = (updates) => {
    setState(prev = > ({ ...prev, _...updates }))
  }

  // Handle form success
  const handleFormSuccess = (updatedStaff:  StaffMember) => {
    updateState({ isEditing:  false })
    refetch() // Refresh the profile data
  }

  // Handle form cancel
  const handleFormCancel = () => {
    updateState({ isEditing:  false })
  }

  // Handle status update
  const handleStatusUpdate = (staffId, _newStatus:  StaffMember['status']) => {
    refetch() // Refresh to get updated status
  }

  // Show edit form
  if (state.isEditing) {
    return (
      <StaffForm
        staff={staff}
        mode="edit"
        onSuccess={handleFormSuccess}
        onCancel={handleFormCancel}
      />
    )
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-center items-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
            <p className="text-slate-600 dark: text-slate-400">
              スタッフ情報を読み込み中...
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error || !staff) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-slate-400 mb-4" />
            <h3 className="text-lg font-medium text-slate-900 dark) => `¥${amount.toLocaleString()}`
  const getChangeIndicator = (current:  number, _previous:  number) => {
    const change = current - previous
    const percentage = previous > 0 ? (change / previous) * 100:  0
    return {
      value, _isPositive:  change >= 0, _trend:  change > 0 ? 'up' , _staff.status = , _staff.status = , _staff.status = , _staff.status === 'holiday' && "bg-purple-500"
                    )} />
                    <span className="text-sm font-medium">
                      {getStatusDisplayName(staff.status)}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Contact Info */}
              <div className="grid grid-cols-1 sm: grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <span className="text-sm">{staff.email}</span>
                </div>
                
                {staff.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-slate-400" />
                    <span className="text-sm">{staff.phone}</span>
                  </div>
                )}
              </div>
              
              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 pt-4">
                {canEdit && (
                  <Button onClick={() => updateState({ isEditing:  true })}>
                    <Edit className="mr-2 h-4 w-4" />
                    編集
                  </Button>
                )}
                
                <Button 
                  variant="outline"
                  onClick={() => updateState({ activeTab:  'schedule' })}
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  スケジュール
                </Button>
                
                {canEdit && (
                  <Button variant="outline">
                    <Settings className="mr-2 h-4 w-4" />
                    設定
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex space-x-8">
          {[
            { id, _label:  '概要', _icon:  UserCheck }, { id:  'performance', _label:  'パフォーマンス', _icon:  BarChart3 }, { id:  'schedule', _label:  'スケジュール', _icon:  Calendar }, { id:  'settings', _label:  '設定', _icon:  Settings }, _].map((tab) => {
            const Icon = tab.icon
            const isActive = state.activeTab === tab.id
            
            return (_<button
                key = {tab.id}
                onClick) => updateState({ activeTab:  tab.id as unknown })}
                className={cn(
                  "flex items-center gap-2 py-2 border-b-2 text-sm font-medium transition-colors", _isActive 
                    ? "border-blue-500 text-blue-600":  "border-transparent text-slate-500 hover) => {
                    const change = getChangeIndicator(performanceData.thisMonth.appointments, _performanceData.lastMonth.appointments
                    )
                    return (
                      <div className = {cn(
                        "text-sm font-medium", _change.isPositive ? "text-green-600":  "text-red-600"
                      )}>
                        {change.isPositive ?  ) => {
                    const change = getChangeIndicator(
                      performanceData.thisMonth.revenue, 
                      performanceData.lastMonth.revenue
                    )
                    return (
                      <div className={cn(
                        "text-sm font-medium",
                        change.isPositive ? "text-green-600" : "text-red-600"
                      )}>
                        {change.isPositive ?  : '-'}{change.value}%
                      </div>
                    )
                  })()}
                </div>
              </div>

              {/* Rating */}
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">平均評価</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {performanceData.thisMonth.rating}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Award className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm text-slate-600 dark:text-slate-400">
                    高評価
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Commission Info */}
          {canViewSensitive && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  報酬設定
                </CardTitle>
                <CardDescription>
                  歩合率と報酬情報
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">歩合率</span>
                    <span className="text-lg font-bold">
                      {staff.commissionRate ? `${staff.commissionRate}%` : '未設定'}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-xl font-bold text-slate-900 dark:text-slate-100">
                        {formatCurrency(Math.floor(performanceData.thisMonth.revenue * (staff.commissionRate || 0) / 100))}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">今月の歩合</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-slate-900 dark:text-slate-100">
                        {formatCurrency(Math.floor(Math.random() * 50000) + 10000)}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">未払い歩合</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {state.activeTab === 'schedule' && (
        <StaffSchedule 
          initialDate={new Date()}
          className="w-full"
        />
      )}

      {state.activeTab === 'settings' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              設定
            </CardTitle>
            <CardDescription>
              アカウント設定と権限管理
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">アカウント状態</span>
                <span className={cn(
                  "text-sm font-medium",
                  staff.isActive ? "text-green-600" : "text-red-600"
                )}>
                  {staff.isActive ? '有効' : '無効'}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm">登録日</span>
                <span className="text-sm">
                  {staff.createdAt.toLocaleDateString('ja-JP')}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm">最終更新</span>
                <span className="text-sm">
                  {staff.updatedAt.toLocaleDateString('ja-JP')}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}