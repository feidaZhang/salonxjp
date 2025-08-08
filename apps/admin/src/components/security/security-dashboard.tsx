/**
 * Security Dashboard Component
 * 
 * Admin monitoring dashboard for SalonX security status
 * - Real-time security health monitoring
 * - RLS validation status
 * - Session management overview
 * - Security audit log viewer
 * - Japanese cultural compliance indicators
 */

'use client'
import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Shield, ShieldAlert, ShieldCheck, AlertTriangle, Clock, Users, Database, Eye, RefreshCw, TrendingUp, Activity } from 'lucide-react'
import { useSecurityStatus, performSecurityHealthCheck, getSecurityAuditLog, quickRLSHealthCheck, type SecurityEvent } from '@/lib/security'
import { useAuth } from '@/lib/supabase/auth'
import { AdminOnly } from '@/lib/security/access-control'
// =============================================================================
// MAIN SECURITY DASHBOARD
// =============================================================================

export function SecurityDashboard() {
  const { user: user } = useAuth()
  const [healthStatus, setHealthStatus] =  useState<unknown>(null)
  const [auditLog, setAuditLog] =  useState<SecurityEvent[]>([])
  const [isLoading, setIsLoading] =  useState(true)
  const [lastChecked, setLastChecked] =  useState<Date>(new Date())

  const _securityStatus ) => {
    loadSecurityData()
  }, _[user])

  const loadSecurityData =  async () => {
    if (_!user) return

    setIsLoading(true)
    try {
      const [health, logs] =  await Promise.all([
        performSecurityHealthCheck(user.salonId), _Promise.resolve(getSecurityAuditLog())
      ])

      setHealthStatus(health)
      setAuditLog(logs.slice(-50)) // Last 50 events
      setLastChecked(new Date())
    } catch (error) {
      logger.error('Failed to load security data: ', _error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AdminOnly>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">セキュリティ監査ダッシュボード</h1>
            <p className="text-gray-600">システムのセキュリティ状態を監視</p>
          </div>
          <Button onClick={loadSecurityData} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin':  ''}`} />
            更新
          </Button>
        </div>

        {/* Security Overview Cards */}
        <div className="grid grid-cols-1 md, _index) => (_<li key={index} className="text-sm">{issue}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}
      </div>
    </AdminOnly>
  )
}

// =============================================================================
// SECURITY OVERVIEW CARDS
// =============================================================================

function _SecurityScoreCard({ score }:  { score) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreIcon = (score:  number) => {
    if (score >= 90) return <ShieldCheck className="h-6 w-6 text-green-600" />
    if (score >= 70) return <Shield className="h-6 w-6 text-yellow-600" />
    return <ShieldAlert className="h-6 w-6 text-red-600" />
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">セキュリティスコア</CardTitle>
        {getScoreIcon(score)}
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${getScoreColor(score)}`}>
          {score}/100
        </div>
        <Progress value={score} className="mt-2" />
      </CardContent>
    </Card>
  )
}

function _EnvironmentCard({ environment }:  { environment, _setRlsStatus] =  useState<unknown>(null)

  useEffect(() => {
    if (salonId) {
      quickRLSHealthCheck(salonId).then(setRlsStatus)
    }
  }, _[salonId])

  const getStatusIcon = (status:  string) => {
    switch (status) {
      case 'healthy':  return <ShieldCheck className="h-4 w-4 text-green-600" />
      case 'warning', _healthStatus }:  any) {
  return (
    <div className="grid grid-cols-1 lg, _index:  number) => (_<li key={index} className="flex items-start gap-2">
                  <TrendingUp className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{rec}</span>
                </li>
              ))}
            </ul>
          ):  (
            <p className="text-sm text-gray-600">現在、推奨事項はありません。</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function _HealthCheckPanel({ healthStatus, _onRefresh, _isLoading }:  any) {
  if (!healthStatus) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <RefreshCw className={`h-8 w-8 mx-auto mb-4 ${isLoading ? 'animate-spin' ) => {
    const variants = {
      healthy: 'default',
      warning: 'secondary', 
      critical: 'destructive'
    } as const
    
    const labels = {
      healthy: '正常',
      warning: '警告',
      critical: '重要'
    }
    
    return (_<Badge variant={variants[status as keyof typeof variants] || 'secondary'}>
        {labels[status as keyof typeof labels] || status}
      </Badge>
    )
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            全体ステータス
            {getStatusBadge(healthStatus.overall)}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md: grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span>認証システム</span>
                {getStatusBadge(healthStatus.checks.authentication)}
              </div>
              <div className="flex items-center justify-between">
                <span>認可システム</span>
                {getStatusBadge(healthStatus.checks.authorization)}
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span>RLS ポリシー</span>
                {getStatusBadge(healthStatus.checks.rls)}
              </div>
              <div className="flex items-center justify-between">
                <span>環境設定</span>
                {getStatusBadge(healthStatus.checks.environment)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function _AuditLogPanel({ auditLog }) => {
    const variants = {
      low: 'secondary',
      medium: 'default',
      high: 'destructive',
      critical: 'destructive'
    } as const

    return (_<Badge variant = {variants[severity as keyof typeof variants] || 'secondary'} className, _index) => (
              <div key={index} className="flex items-start justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{event.type}</span>
                    {getSeverityBadge(event.severity || 'low')}
                  </div>
                  <p className="text-xs text-gray-600">
                    User: {event.userId} | Salon: {event.salonId}
                  </p>
                  {event.details && Object.keys(event.details).length > 0 && (
                    <pre className="text-xs text-gray-500 mt-1 bg-gray-50 p-1 rounded">
                      {JSON.stringify(event.details, null, 2)}
                    </pre>
                  )}
                </div>
                <span className="text-xs text-gray-500">
                  {event.timestamp.toLocaleString('ja-JP')}
                </span>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-600 py-8">
              監査ログが見つかりません
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function _SecuritySettingsPanel({ securityStatus }: any) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>セキュリティ設定</CardTitle>
        <CardDescription>現在のセキュリティ設定状況</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-medium">認証設定</h4>
              <div className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span>セッションタイムアウト</span>
                  <span>30分</span>
                </div>
                <div className="flex justify-between">
                  <span>最大セッション時間</span>
                  <span>2時間</span>
                </div>
                <div className="flex justify-between">
                  <span>警告時間</span>
                  <span>5分前</span>
                </div>
              </div>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium">アクセス制御</h4>
              <div className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span>役割階層</span>
                  <span>有効</span>
                </div>
                <div className="flex justify-between">
                  <span>RLS ポリシー</span>
                  <span>有効</span>
                </div>
                <div className="flex justify-between">
                  <span>監査ログ</span>
                  <span>有効</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}