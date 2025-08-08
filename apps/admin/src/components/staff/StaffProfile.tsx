/**
 * Staff Profile Component - SalonX Admin Portal
 * 
 * Features: 
 * - Complete staff profile with large photo display
 * - Real performance metrics with 5 key KPIs and trend comparison
 * - Commission history tracking and calculation
 * - CSV data export functionality
 * - Role-based access control and hierarchical permissions
 * - Japanese cultural compliance
 * - Professional naming (no Marvel references)
 */

'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { StaffAvatar, StaffForm, RoleManager, StaffStatusManager, StaffSchedule } from './index'
import StaffPerformance from './StaffPerformance'
import CommissionHistory from './CommissionHistory'
import { useStaff, useCanEditStaff, useCanViewSensitive, getRoleDisplayName, getStatusDisplayName, type StaffMember } from '@/hooks/useStaffManagement'
import { Edit, Calendar, Phone, Mail, TrendingUp, DollarSign, UserCheck, Settings, Loader2, ArrowLeft, AlertCircle, BarChart3, History, Download } from 'lucide-react'
import { cn } from '@/lib/utils'
import { exportStaffData, getExportPresets } from '@/lib/export/staffExport'

interface StaffProfileProps {
  staffId: string
}

interface ProfileState {
  isEditing: boolean
  activeTab: string
}

export default function StaffProfile({ staffId }: StaffProfileProps) {
  const [state, setState] = useState<ProfileState>({
    isEditing: false, 
    activeTab: 'overview'
  })
  const [isExporting, setIsExporting] = useState(false)

  const { staff, isLoading, error, refetch } = useStaff(staffId)
  const canEdit = useCanEditStaff(staff?.role || 'staff')
  const canViewSensitive = useCanViewSensitive()

  const updateState = (updates: Partial<ProfileState>) => {
    setState(prev => ({ ...prev, ...updates }))
  }

  // Handle form success
  const handleFormSuccess = (updatedStaff: StaffMember) => {
    updateState({ isEditing: false })
    refetch() // Refresh the profile data
  }

  // Handle form cancel
  const handleFormCancel = () => {
    updateState({ isEditing: false })
  }

  // Handle status update
  const handleStatusUpdate = (staffId: string, newStatus: StaffMember['status']) => {
    refetch() // Refresh to get updated status
  }

  // Handle staff data export
  const handleExportStaff = async () => {
    if (!staff) return
    
    setIsExporting(true)
    try {
      const exportOptions = {
        ...getExportPresets().comprehensive,
        staffIds: [staff.id]
      }
      await exportStaffData(exportOptions)
    } catch (error) {
      console.error('Export failed', error)
      // In a real app, show toast notification
    } finally {
      setIsExporting(false)
    }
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
            <p className="text-slate-600 dark:text-slate-400">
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
        <div className="flex items-center gap-4">
          <Link href="/staff" className="flex items-center gap-2 text-blue-600 hover:text-blue-700">
            <ArrowLeft className="h-4 w-4" />
            スタッフ一覧に戻る
          </Link>
        </div>
        
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-red-400 mb-4" />
            <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
              スタッフが見つかりません
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              指定されたスタッフ情報を読み込めませんでした
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center gap-4">
        <Link href="/staff" className="flex items-center gap-2 text-blue-600 hover:text-blue-700">
          <ArrowLeft className="h-4 w-4" />
          スタッフ一覧に戻る
        </Link>
      </div>

      {/* Staff Profile Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            {/* Profile Photo */}
            <div className="flex-shrink-0">
              <StaffAvatar
                staff={staff}
                size="xl"
                showStatus={true}
                className="border-2 border-white shadow-lg"
              />
            </div>
            
            {/* Basic Info */}
            <div className="flex-1 space-y-3">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {staff.name}
                </h1>
                <p className="text-slate-600 dark:text-slate-400">
                  {getRoleDisplayName(staff.role)} · {getStatusDisplayName(staff.status)}
                </p>
              </div>
              
              {/* Contact Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  <Button onClick={() => updateState({ isEditing: true })}>
                    <Edit className="mr-2 h-4 w-4" />
                    編集
                  </Button>
                )}
                
                <Button 
                  variant="outline"
                  onClick={() => updateState({ activeTab: 'schedule' })}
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
                
                {canViewSensitive && (
                  <Button 
                    variant="outline"
                    onClick={handleExportStaff}
                    disabled={isExporting}
                  >
                    {isExporting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="mr-2 h-4 w-4" />
                    )}
                    エクスポート
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Navigation Tabs */}
      <nav className="flex space-x-6 border-b">
        {[
          { id: 'overview', label: '概要', icon: UserCheck },
          { id: 'performance', label: 'パフォーマンス', icon: BarChart3 },
          { id: 'commissions', label: '歩合履歴', icon: History },
          { id: 'schedule', label: 'スケジュール', icon: Calendar },
          { id: 'settings', label: '設定', icon: Settings }
        ].map((tab) => {
          const Icon = tab.icon
          const isActive = state.activeTab === tab.id
          
          return (
            <button
              key={tab.id}
              onClick={() => updateState({ activeTab: tab.id })}
              className={cn(
                "flex items-center gap-2 py-2 border-b-2 text-sm font-medium transition-colors",
                isActive 
                  ? "border-blue-500 text-blue-600" 
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
              )}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          )
        })}
      </nav>

      {/* Tab Content */}
      {state.activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Status Management */}
          <StaffStatusManager
            staff={staff}
            onStatusUpdate={handleStatusUpdate}
            showScheduleInfo={true}
          />

          {/* Role Management */}
          <RoleManager
            staff={staff}
            onSuccess={refetch}
          />

          {/* Quick Performance Stats */}
          <StaffPerformance 
            staffId={staff.id}
            staffName={staff.name}
            compact={true}
          />
        </div>
      )}

      {state.activeTab === 'performance' && (
        <StaffPerformance 
          staffId={staff.id}
          staffName={staff.name}
          compact={false}
        />
      )}

      {state.activeTab === 'commissions' && canViewSensitive && (
        <CommissionHistory 
          staffId={staff.id}
          staffName={staff.name}
          commissionRate={staff.commissionRate}
          compact={false}
        />
      )}

      {state.activeTab === 'commissions' && !canViewSensitive && (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <AlertCircle className="h-12 w-12 text-slate-400 mb-4 mx-auto" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                アクセス権限が必要です
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                歩合情報を閲覧するには管理者権限が必要です
              </p>
            </div>
          </CardContent>
        </Card>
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
              
              {canViewSensitive && staff.commissionRate && (
                <div className="flex justify-between items-center border-t pt-3">
                  <span className="text-sm">歩合率</span>
                  <span className="text-sm font-medium">
                    {staff.commissionRate}%
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}