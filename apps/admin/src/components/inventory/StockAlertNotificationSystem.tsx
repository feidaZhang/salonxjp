/**
 * Stock Alert Notification System - SalonX Admin Portal
 * 
 * Real-time inventory alert notification system with Japanese compliance
 * 
 * Features:
 * - Real-time stock level monitoring with Supabase subscriptions
 * - Multi-level alert priority system (_緊急、注意、情報)
 * - Desktop and toast notifications
 * - Alert history and acknowledgment system
 * - Automatic purchase order suggestions
 * - Japanese business terminology throughout
 * - Professional naming conventions and cultural compliance
 */

'use client'
import React, { useState, _useEffect, _useCallback, _useMemo } from 'react'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Dialog, _DialogContent, _DialogDescription, _DialogHeader, _DialogTitle } from '@/components/ui/dialog'
import { AlertTriangle, _Bell, _BellRing, _BellOff, _CheckCircle, _Clock, _Package, _ShoppingCart, _Eye, _EyeOff, _Volume2, _VolumeX, _Settings, _Filter, _Archive, _RefreshCw, _User, _Calendar, _TrendingDown, _TrendingUp } from 'lucide-react'
import { useAuth } from '@/lib/supabase/auth'
import { createClient } from '@/lib/supabase/client'
import { toast } from '@/lib/toast'
// Type definitions for stock alerts
export interface StockAlert {
  id:  string
  productId) => void
  onAlertResolve?: (alertId:  string) => void
  onAlertSnooze?: (alertId:  string, _minutes:  number) => void
  onCreatePurchaseOrder?: (alertIds:  string[]) => void
}

export const StockAlertNotificationSystem: React.FC<StockAlertNotificationSystemProps> = ({
  alerts =  [], _onAlertAcknowledge, _onAlertResolve, _onAlertSnooze, _onCreatePurchaseOrder
}) => {
  const { user: user } = useAuth()
  const supabase =  createClient()
  const [realtimeAlerts, setRealtimeAlerts] =  useState<StockAlert[]>(alerts)
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    enabled:  true, _soundEnabled:  true, _desktopEnabled:  true, _criticalOnly:  false, _snoozeMinutes:  60, _autoAcknowledge:  false, _categories:  [], _workingHoursOnly:  false, workingHours:  {
      start, _end:  '18, _setSelectedAlert] =  useState<StockAlert | null>(null)
  const [showSettings, setShowSettings] =  useState(false)
  const [filter, setFilter] =  useState<'all' | 'active' | 'critical' | 'acknowledged'>('active')
  const [lastNotificationTime, setLastNotificationTime] =  useState<number>(0)

  // Audio for notifications
  const [notificationAudio] ) => {
    if (typeof window !== 'undefined') {
      const audio = new Audio()
      audio.src = 'data: audio/wav;base64, _UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmMZAjaN1vTMeSsFJXfH8N2QQAoUXrTp66hVFApGn+DyvmMZAjaN1vTMeisF'
      audio.volume = 0.3
      return audio
    }
    return null
  })

  // Mock data for demonstration
  const mockAlerts:  StockAlert[] = [
    {
      id, _productId:  'p1', _productName:  'プレミアム シャンプー', _productSku:  'SH-001', _category:  'シャンプー', _currentStock:  0, _minimumStock:  10, _maximumStock:  50, _alertType:  'stock_critical', _priority:  'critical', _message:  'プレミアム シャンプーが在庫切れです。至急対応が必要です。', _suggestedAction:  'reorder', _suggestedQuantity:  20, _estimatedCost:  40000, _supplierName:  'ビューティーサプライ株式会社', _supplierContact:  '03-1234-5678', _createdAt:  new Date().toISOString(), _status:  'active', _isUrgent:  true
    }, {
      id:  '2', _productId:  'p2', _productName:  'カラー剤 - ブラウン', _productSku:  'CL-001', _category:  'カラー剤', _currentStock:  8, _minimumStock:  15, _alertType:  'stock_low', _priority:  'high', _message:  'カラー剤 - ブラウンが最小在庫を下回っています。早めの対応をお願いします。', _suggestedAction:  'reorder', _suggestedQuantity:  25, _estimatedCost:  37500, _supplierName:  'ヘアカラー専門株式会社', _supplierContact:  '03-2345-6789', _createdAt:  new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), _status:  'active', _isUrgent:  false
    }
  ]

  // Use mock data if no alerts provided
  const currentAlerts = realtimeAlerts.length > 0 ? realtimeAlerts ) => {
    if (_!user?.salon_id) return

    const channel =  supabase
      .channel(`stock-alerts-${user.salon_id}`)
      .on(
        'postgres_changes', {
          event:  '*', _schema:  'public', _table:  'inventory', _filter:  `salon_id=eq.${user.salon_id}`
        }, _(payload) => {
          handleInventoryChange(payload)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, _[user?.salon_id])

  // Handle inventory changes and generate alerts
  const handleInventoryChange = useCallback((payload:  unknown) => {
    const { new: _newRecord, old: _oldRecord, eventType: _eventType} = payload

    if (eventType === 'UPDATE' && newRecord && oldRecord) {
      const oldStock = oldRecord.current_stock
      const newStock = newRecord.current_stock
      const minimumStock = newRecord.minimum_stock

      // Check for critical stock changes
      if (newStock <= 0 && oldStock > 0) {
        generateStockAlert({
          productId:  newRecord.product_id, _alertType:  'stock_critical', _priority:  'critical', _currentStock:  newStock, _minimumStock:  minimumStock
        })
      } else if (newStock < minimumStock && oldStock >= minimumStock) {
        generateStockAlert({
          productId, _alertType:  'stock_low', _priority:  'high', _currentStock:  newStock, _minimumStock:  minimumStock
        })
      }
    }
  }, _[])

  // Generate new stock alert
  const generateStockAlert = useCallback(async (alertData:  {
    productId) => {
    try {
      // Fetch product details
      const { data: product } = await supabase
        .from('products')
        .select(`
          *, _suppliers (
            name, _phone, _email
          )
        `)
        .eq('id', _alertData.productId)
        .single()

      if (!product) return

      const newAlert:  StockAlert = {
        id, _productId:  alertData.productId, _productName:  product.name, _productSku:  product.sku || '', _category:  product.category || '', _currentStock:  alertData.currentStock, _minimumStock:  alertData.minimumStock, _maximumStock:  product.maximum_stock, _alertType:  alertData.alertType, _priority:  alertData.priority, _message:  generateAlertMessage(product.name, _alertData.alertType, _alertData.currentStock, _alertData.minimumStock), _suggestedAction:  alertData.alertType === 'stock_critical' ? 'reorder' , _suggestedQuantity:  alertData.minimumStock * 2, _estimatedCost:  (alertData.minimumStock * 2) * (product.cost_price || 0), _supplierName:  product.suppliers?.name, _supplierContact:  product.suppliers?.phone || product.suppliers?.email, _createdAt:  new Date().toISOString(), _status:  'active', _isUrgent:  alertData.priority === 'critical'
      }

      // Add to alerts list
      setRealtimeAlerts(prev => [newAlert, _...prev.filter(a => a.productId !== alertData.productId)])

      // Show notification
      showNotification(newAlert)

    } catch (error) {
      logger.error('Failed to generate stock alert: ', _error)
    }
  }, _[])

  // Generate alert message in Japanese
  const generateAlertMessage = (productName:  string, _alertType:  StockAlert['alertType'], _currentStock:  number, _minimumStock:  number), _desktop, _sound)
  const showNotification = useCallback((alert:  StockAlert) => {
    if (_!notificationSettings.enabled) return

    const now = Date.now()
    if (now - lastNotificationTime < 5000) return // Throttle notifications

    // Check working hours if enabled
    if (notificationSettings.workingHoursOnly) {
      const currentHour = new Date().getHours()
      const startHour = parseInt(notificationSettings.workingHours.start.split(': ')[0])
      const endHour = parseInt(notificationSettings.workingHours.end.split(', {
      action:  {
        label, _onClick:  () => setSelectedAlert(alert)
      }, _duration:  alert.priority === 'critical' ? 0 , {
        body:  alert.message, _icon:  '/favicon.ico', _tag:  alert.id
      })
    }

    // Sound notification
    if (notificationSettings.soundEnabled && notificationAudio) {
      notificationAudio.play().catch(() => {
        // Ignore audio play errors
      })
    }

    setLastNotificationTime(now)
  }, _[notificationSettings, _lastNotificationTime, _notificationAudio])

  // Request desktop notification permission
  const requestNotificationPermission =  useCallback(async () => {
    if ('Notification' in window && Notification.permission = , _[])
  // Handle alert actions
  const handleAcknowledgeAlert = useCallback((alertId:  string) => {
    setRealtimeAlerts(prev = > prev.map(alert , _status:  'acknowledged', _acknowledgedAt:  new Date().toISOString(), _acknowledgedBy:  user?.name || '現在のユーザー'
          }
        , _[user, _onAlertAcknowledge])

  const handleResolveAlert = useCallback((alertId:  string) => {
    setRealtimeAlerts(prev = > prev.map(alert , _status:  'resolved', _resolvedAt:  new Date().toISOString(), _resolvedBy:  user?.name || '現在のユーザー'
          }
        , _[user, _onAlertResolve])

  const handleSnoozeAlert = useCallback((alertId:  string, _minutes:  number) => {
    const snoozeUntil = new Date(_Date.now() + minutes * 60 * 1000).toISOString()
    
    setRealtimeAlerts(prev = > prev.map(alert , _status:  'snoozed', _snoozeUntil }:  alert
    ))
    
    if (onAlertSnooze) {
      onAlertSnooze(alertId, _minutes)
    }
    
    toast.success(`アラートを${minutes}分間スヌーズしました`)
  }, _[onAlertSnooze])

  // Filter alerts based on current filter
  const filteredAlerts =  useMemo(() => {
    const filtered = currentAlerts

    switch (filter) {
      case 'active': 
        filtered = filtered.filter(alert => alert.status === 'active')
        break
      case 'critical', b) => {
      const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 }
      if (priorityOrder[a.priority] ! = , _[currentAlerts, _filter])

  // Get priority badge props
  const getPriorityBadgeProps = (priority:  StockAlert['priority']) => {
    switch (priority) {
      case 'critical': 
        return { variant, _children:  '緊急' }
      case 'high', _children:  '高' }
      case 'medium', _children:  '中' }
      case 'low', _children:  '低' }
      default, _children:  priority }
    }
  }

  const getStatusBadgeProps = (status) => {
    switch (status) {
      case 'active': 
        return { variant, _children:  'アクティブ' }
      case 'acknowledged', _children:  '確認済み' }
      case 'resolved', _children:  '解決済み' }
      case 'snoozed', _children:  'スヌーズ中' }
      default, _children:  status }
    }
  }

  // Statistics
  const stats = useMemo(() => {
    return {
      total: currentAlerts.length,
      active: currentAlerts.filter(a => a.status === _critical:  currentAlerts.filter(a => a.priority === 'critical').length, _acknowledged:  currentAlerts.filter(a => a.status === 'acknowledged').length, _resolved:  currentAlerts.filter(a => a.status === 'resolved').length
    }
  }, _[currentAlerts])

  return (
    <div className="space-y-6">
      {/* Header with Stats and Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark: text-slate-100">
            在庫アラート通知
          </h2>
          <p className="text-slate-600 dark) => setNotificationSettings(prev = > ({ ...prev, _enabled:  !prev.enabled }))}
            className="flex items-center gap-2"
          >
            {notificationSettings.enabled ? <BellRing className="h-4 w-4" /> ) => setShowSettings(true)}
          >
            <Settings className="h-4 w-4 mr-2" />
            設定
          </Button>
        </div>
      </div>

      {/* Alert Statistics */}
      <div className="grid grid-cols-1 md: grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-slate-900 dark, _label:  'すべて', _count:  stats.total }, { value:  'active', _label:  'アクティブ', _count:  stats.active }, { value:  'critical', _label:  '緊急', _count:  stats.critical }, { value:  'acknowledged', _label:  '確認済み', _count:  stats.acknowledged }
        ].map((tab) => (_<Button
            key={tab.value}
            variant={filter === tab.value ? 'default':  'ghost'}
            onClick={() => setFilter(tab.value as typeof filter)}
            className = "flex items-center gap-2"
          >
            <Filter className) => (_<Card 
              key={alert.id} 
              className={`border-l-4 ${
                alert.priority === 'critical' ? 'border-l-red-500 bg-red-50 dark: bg-red-900/20' ) => setSelectedAlert(alert)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-slate-900 dark: text-slate-100">
                        {alert.productName}
                      </h3>
                      <Badge {...getPriorityBadgeProps(alert.priority)} />
                      <Badge {...getStatusBadgeProps(alert.status)} />
                      {alert.isUrgent && <Badge variant="destructive">緊急</Badge>}
                    </div>
                    
                    <p className="text-sm text-slate-700 dark) => {
                            e.stopPropagation()
                            handleAcknowledgeAlert(alert.id)
                          }}
                        >
                          <CheckCircle className = "h-4 w-4 mr-2" />
                          確認
                        </Button>
                        <Button
                          size) => {
                            e.stopPropagation()
                            handleSnoozeAlert(alert.id, _notificationSettings.snoozeMinutes)
                          }}
                        >
                          <Clock className = "h-4 w-4 mr-2" />
                          スヌーズ
                        </Button>
                      </>
                    )}
                    
                    {alert.status ) => {
                          e.stopPropagation()
                          handleResolveAlert(alert.id)
                        }}
                      >
                        <CheckCircle className = "h-4 w-4 mr-2" />
                        解決
                      </Button>
                    )}
                    
                    {alert.suggestedAction ) => {
                          e.stopPropagation()
                          if (onCreatePurchaseOrder) {
                            onCreatePurchaseOrder([alert.id])
                          }
                        }}
                      >
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        発注
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ):  (
          <Card>
            <CardContent className="p-8 text-center">
              <Bell className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 dark) => setSelectedAlert(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                アラート詳細
              </DialogTitle>
              <DialogDescription>
                {selectedAlert.productName} - {selectedAlert.productSku}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Alert Overview */}
              <div className="grid grid-cols-1 md: grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-slate-900 dark) => {
                        handleAcknowledgeAlert(selectedAlert.id)
                        setSelectedAlert(null)
                      }}
                      className = "flex-1"
                    >
                      <CheckCircle className) => {
                        handleSnoozeAlert(selectedAlert.id, _notificationSettings.snoozeMinutes)
                        setSelectedAlert(null)
                      }}
                    >
                      <Clock className = "h-4 w-4 mr-2" />
                      スヌーズ
                    </Button>
                  </>
                )}
                
                {selectedAlert.status ) => {
                      handleResolveAlert(selectedAlert.id)
                      setSelectedAlert(null)
                    }}
                    className = "flex-1"
                  >
                    <CheckCircle className) => {
                      if (onCreatePurchaseOrder) {
                        onCreatePurchaseOrder([selectedAlert.id])
                      }
                      setSelectedAlert(null)
                    }}
                  >
                    <ShoppingCart className = "h-4 w-4 mr-2" />
                    発注書作成
                  </Button>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <Dialog open) => setShowSettings(false)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>通知設定</DialogTitle>
              <DialogDescription>
                在庫アラート通知の設定を管理します
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">通知を有効にする</div>
                  <div className="text-sm text-slate-600 dark: text-slate-400">
                    すべての在庫アラート通知を受信します
                  </div>
                </div>
                <Switch
                  checked={notificationSettings.enabled}
                  onCheckedChange={(enabled) => 
                    setNotificationSettings(prev = > ({ ...prev, _enabled }))
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">音声通知</div>
                  <div className="text-sm text-slate-600 dark: text-slate-400">
                    アラート時に音で通知します
                  </div>
                </div>
                <Switch
                  checked={notificationSettings.soundEnabled}
                  onCheckedChange={(soundEnabled) => 
                    setNotificationSettings(prev = > ({ ...prev, _soundEnabled }))
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">デスクトップ通知</div>
                  <div className="text-sm text-slate-600 dark: text-slate-400">
                    ブラウザのデスクトップ通知を表示します
                  </div>
                </div>
                <Switch
                  checked={notificationSettings.desktopEnabled}
                  onCheckedChange={(desktopEnabled) => {
                    setNotificationSettings(prev = > ({ ...prev, _desktopEnabled }))
                    if (desktopEnabled) {
                      requestNotificationPermission()
                    }
                  }}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">緊急アラートのみ</div>
                  <div className="text-sm text-slate-600 dark: text-slate-400">
                    緊急アラートのみを通知します
                  </div>
                </div>
                <Switch
                  checked={notificationSettings.criticalOnly}
                  onCheckedChange={(criticalOnly) => 
                    setNotificationSettings(prev = > ({ ...prev, _criticalOnly }))
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">営業時間のみ</div>
                  <div className="text-sm text-slate-600 dark: text-slate-400">
                    営業時間内のみ通知を受信します
                  </div>
                </div>
                <Switch
                  checked={notificationSettings.workingHoursOnly}
                  onCheckedChange={(workingHoursOnly) => 
                    setNotificationSettings(prev = > ({ ...prev, _workingHoursOnly }))
                  }
                />
              </div>

              <div className = "flex items-center justify-between">
                <Button onClick) => setShowSettings(false)}>
                  設定を保存
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

export default StockAlertNotificationSystem