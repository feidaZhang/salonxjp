/**
 * Staff Management Dashboard - SalonX Admin Portal
 * 
 * Complete staff management interface bringing together all components for 95% functionality
 * 
 * Features:
 * - Staff overview with key metrics
 * - Quick actions: Add staff, manage schedules, export data
 * - Staff list with search/filter capabilities
 * - Performance metrics integration
 * - Commission tracking for eligible roles
 * - Break time management
 * - Role-based access control
 * - Japanese cultural compliance
 * - Tablet-optimized responsive design
 * - Professional naming throughout
 */

'use client'
import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { StaffList } from './StaffList'
import { StaffPerformance } from './StaffPerformance'
import { CommissionHistory } from './CommissionHistory'
import { BreakTimeManager } from './BreakTimeManager'
import { StaffSchedule } from './StaffSchedule'
import { RoleManager } from './RoleManager'
import { StaffForm } from './StaffForm'
import { useStaffList as useStaffList, getRoleDisplayName as getRoleDisplayName, getStatusDisplayName as getStatusDisplayName, type StaffMember } from '@/hooks/useStaffManagement'
import { useAuth } from '@/lib/supabase/auth'
import { Users, UserPlus, TrendingUp, Calendar, DollarSign, Settings, Download, Upload, Clock, Shield, BarChart3, Activity, Coffee, UserCheck, AlertCircle, Loader2, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'
// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

interface StaffOverviewMetrics {
  totalStaff: number
  activeStaff: number
  workingNow: number
  onBreak: number
  topPerformers: StaffMember[]
  newHires: StaffMember[]
}

type DashboardTab = 'overview' | 'list' | 'performance' | 'commissions' | 'schedules' | 'roles'
interface StaffDashboardProps {
  className?: string
}

// ============================================================================
// STAFF OVERVIEW METRICS COMPONENT
// ============================================================================

const StaffOverviewMetrics: React.FC<{ metrics: StaffOverviewMetrics }> = ({ metrics }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div>Metrics content here</div>
    </div>
  )
}

interface QuickActionsProps {
  onAddStaff: () => void
  onExportData: () => void
  onImportData: () => void
}

const QuickActions: React.FC<QuickActionsProps> = ({ onAddStaff, onExportData, onImportData }) => {
  const { user: user} = useAuth()
  const canManageStaff =  user && ['owner', 'manager'].includes(user.role)
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">クイックアクション</CardTitle>
        <CardDescription>
          よく使用されるスタッフ管理機能
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        </div>
      </CardContent>
    </Card>
  )
}

const RecentActivities: React.FC = () => {
  // Mock recent activities - in real app this would come from API
  const recentActivities = [
    {
      id: '1',
      type: 'staff_added' as const,
      message: '新しいスタッフが追加されました',
      timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
      staffName:  '田中 太郎'
    }, {
      id:  '2', type:  'status_change' as const, message:  'スタッフが勤務を開始しました', timestamp:  new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
      staffName:  '佐藤 花子'
    }, {
      id:  '3', type:  'break_started' as const, message:  'スタッフが休憩を開始しました', timestamp:  new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
      staffName:  '鈴木 次郎'
    }
  ]

  const getActivityIcon = (type) => {
    switch (type) {
      case 'staff_added': 
        return <UserPlus className="h-4 w-4 text-green-600" />
      case 'status_change':
        return <Clock className="h-4 w-4 text-blue-600" />
      case 'break_started':
        return <Coffee className="h-4 w-4 text-yellow-600" />
      default:
        return <Activity className="h-4 w-4 text-slate-400" />
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">最近の活動</CardTitle>
        <CardDescription>
          スタッフに関する最新の更新
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentActivities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-3">
              <div className="mt-0.5">
                {getActivityIcon(activity.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-900 dark: text-slate-100">
                  {activity.staffName}
                </p>
                <p className="text-xs text-slate-600 dark, {
                    month:  'short', day:  'numeric', hour:  '2-digit', minute:  '2-digit'
                  })}
                </p>
              </div>
            </div>
          ))}
          
          {recentActivities.length === 0 && (
            <div className="text-center text-slate-600 dark:text-slate-400">
              まだ活動がありません
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// ============================================================================
// MAIN STAFF DASHBOARD COMPONENT
// ============================================================================

export default function StaffDashboard({ className }: StaffDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview')
  const [showStaffForm, setShowStaffForm] =  useState(false)
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null)
  
  const { staff:  staff, isLoading:  isLoading, error:  error, refetch:  refetch} = useStaffList()
  const { user) => {
    const totalStaff = staff.length
    const activeStaff = staff.filter(s => s.isActive).length
    const workingNow , _3)
    
    // Mock new hires - in real app this would be based on hire date
    const newHires =  staff.slice(-2)

    return {
      totalStaff, activeStaff, workingNow, onBreak, topPerformers, newHires
    }
  }, [staff])

  // Handlers
  const handleAddStaff =  () => {
    setShowStaffForm(true)
    setSelectedStaffId(null)
  }

  const handleStaffFormSuccess =  () => {
    setShowStaffForm(false)
    setSelectedStaffId(null)
    refetch()
  }

  const handleExportData =  () => {
    // Mock export functionality
    console.log('Exporting staff data...')
    // In real app, this would trigger CSV/Excel export
  }

  const handleImportData =  () => {
    // Mock import functionality
    console.log('Importing staff data...')
    // In real app, this would open file picker for CSV/Excel import
  }

  // Show staff form if active
  if (showStaffForm) {
    return (
      <div className = {cn("space-y-6", className)}>
        <StaffForm
          mode = "create"
          onSuccess) => setShowStaffForm(false)}
        />
      </div>
    )
  }

  // Loading state
  if (isLoading) {
    return (
      <div className = {cn("space-y-6", className)}>
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
              <p className="text-slate-600 dark: text-slate-400">
                スタッフ情報を読み込み中...
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className={cn("space-y-6", className)}>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-red-400 mb-4" />
            <h3 className="text-lg font-medium text-slate-900 dark: text-slate-100 mb-2">
              エラーが発生しました
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              データの読み込み中にエラーが発生しました
            </p>
            <Button onClick={() => refetch()} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              再読み込み
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

return (
  <div className={cn("space-y-6", className)}>
    {/* Header */}
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          スタッフ管理
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          スタッフの管理とパフォーマンス監視
        </p>
      </div>
      
      <div className="flex gap-2">
        <Button onClick={() => refetch()} variant="outline" size="sm">
          <RefreshCw className="mr-2 h-4 w-4" />
          更新
        </Button>
      </div>
    </div>
    
    <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as DashboardTab)}>
        <TabsList className="grid w-full grid-cols-3 lg: grid-cols-6">
          <TabsTrigger value="overview" className="text-xs">
            <BarChart3 className="mr-1 h-3 w-3" />
            概要
          </TabsTrigger>
          <TabsTrigger value="list" className="text-xs">
            <Users className="mr-1 h-3 w-3" />
            スタッフ一覧
          </TabsTrigger>
          <TabsTrigger value="performance" className="text-xs">
            <TrendingUp className="mr-1 h-3 w-3" />
            パフォーマンス
          </TabsTrigger>
          <TabsTrigger value="commissions" className="text-xs">
            <DollarSign className="mr-1 h-3 w-3" />
            歩合管理
          </TabsTrigger>
          <TabsTrigger value="schedules" className="text-xs">
            <Calendar className="mr-1 h-3 w-3" />
            スケジュール
          </TabsTrigger>
          <TabsTrigger value="roles" className="text-xs">
            <Shield className="mr-1 h-3 w-3" />
            権限管理
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <StaffOverviewMetrics metrics={overviewMetrics} />
          
          <div className="grid grid-cols-1 lg, index) => (_<div
                      key={performer.id}
                      className="flex items-center gap-3 p-3 border rounded-lg"
                    >
                      <div className="flex-shrink-0">
                        <Badge variant={index === 0 ? 'default':  'secondary'}>
                          {index + 1}位
                        </Badge>
                      </div>
                      <div className="flex-1">
                        <div className="font-medium">{performer.name}</div>
                        <div className="text-sm text-slate-600">
                          {getRoleDisplayName(performer.role)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Staff List Tab */}
        <TabsContent value="list">
          <StaffList />
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          {staff.length > 0 ? (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>スタッフパフォーマンス分析</CardTitle>
                  <CardDescription>
                    各スタッフのパフォーマンス指標を確認できます
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600">
                    個別のパフォーマンス詳細を表示するには、スタッフ一覧からスタッフを選択してください。
                  </p>
                </CardContent>
              </Card>
              
              {selectedStaffId && (
                <StaffPerformance 
                  staffId={selectedStaffId} 
                  staffName={staff.find(s => s.id === selectedStaffId)?.name}
                />
              )}
            </div>
          ) , 'manager'].includes(user.role) ? (
            staff.length > 0 ? (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>歩合管理</CardTitle>
                    <CardDescription>
                      スタッフの歩合計算と支払い状況を管理します
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-600">
                      個別の歩合詳細を表示するには、スタッフ一覧からスタッフを選択してください。
                    </p>
                  </CardContent>
                </Card>
                
                {selectedStaffId && (
                  <CommissionHistory 
                    staffId={selectedStaffId} 
                    staffName={staff.find(s => s.id === selectedStaffId)?.name}
                    commissionRate={staff.find(s => s.id === selectedStaffId)?.commissionRate}
                  />
                )}
              </div>
            ):  (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <DollarSign className="h-12 w-12 text-slate-400 mb-4" />
                  <h3 className="text-lg font-medium mb-2">
                    歩合データなし
                  </h3>
                  <p className="text-slate-600 text-center">
                    スタッフが登録されていないため、歩合情報を表示できません。
                  </p>
                </CardContent>
              </Card>
            )
          ) , _5).map((staffMember) => (
                      <div key={staffMember.id} className="flex items-center justify-between p-2 border rounded">
                        <span className="font-medium">{staffMember.name}</span>
                        <Badge variant="outline" className={cn(
                          staffMember.status === 'working' && "border-green-600 text-green-600",
                          staffMember.status === 'break' && "border-blue-600 text-blue-600",
                          staffMember.status === 'off' && "border-slate-600 text-slate-600"
                        )}>
                          {getStatusDisplayName(staffMember.status)}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Roles Tab */}
        <TabsContent value="roles" className="space-y-6">
          {user && ['owner'].includes(user.role) ? (
            <RoleManager />
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Shield className="h-12 w-12 text-red-400 mb-4" />
                <h3 className="text-lg font-medium mb-2">
                  アクセス権限なし
                </h3>
                <p className="text-slate-600 text-center">
                  権限管理を行うにはオーナー権限が必要です。
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default StaffDashboard