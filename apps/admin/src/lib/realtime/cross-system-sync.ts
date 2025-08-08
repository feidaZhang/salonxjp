/**
 * Cross-System Real-time Synchronization - SalonX Admin Portal
 * ===========================================================
 * 
 * Real-time data synchronization across all integrated salon systems
 * Features:
 * - Service updates broadcast to POS and appointment systems
 * - Inventory changes propagated to POS and staff dashboards
 * - Staff assignments synchronized with appointment calendar
 * - Settings changes applied across all systems immediately
 * - Commission updates reflected in staff performance dashboards
 * - Multi-tenant isolation via RLS with tenant-scoped channels
 * - Japanese error messages and cultural compliance
 * - Performance targets: <500ms sync latency
 */

import { createClient } from '@/lib/supabase/client
import type { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js
const supabase = createClient()

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface SyncEvent {
  eventType:  'service_updated' | 'inventory_changed' | 'staff_assigned' | 'settings_updated' | 'commission_calculated'
  salonId) => Promise<void>
  priority: number
  isEnabled: boolean
}

export interface SyncHealthStatus {
  systemName: string
  isConnected: boolean
  lastSyncTime: Date
  syncLatency: number
  errorCount: number
  lastError?: string
}

export interface CrossSystemNotification {
  notificationId: string
  title: string
  titleKana: string
  message: string
  messageKana: string
  notificationType: 'info' | 'warning' | 'error' | 'success'
  targetSystems: string[]
  targetRoles: string[]
  isRead: boolean
  createdAt: Date
  expiresAt?: Date
}

// Japanese terminology for sync system
export const _SYNC_TERMS = {
  realTimeSync: 'リアルタイム同期',
  systemIntegration: 'システム統合',
  dataSync: 'データ同期',
  crossSystemUpdate: 'システム間更新',
  syncStatus: '同期状態',
  connectionHealth: '接続状態',
  syncLatency: '同期遅延',
  failover: 'フェイルオーバー',
  dataConsistency: 'データ整合性',
  conflictResolution: '競合解決'
} as const

// Error messages in Japanese
export const _SYNC_ERROR_MESSAGES = {
  CONNECTION_FAILED: 'リアルタイム接続に失敗しました',
  SYNC_TIMEOUT: '同期がタイムアウトしました',
  DATA_CONFLICT: 'データの競合が発生しました',
  SYSTEM_UNAVAILABLE: 'システムが利用できません',
  PERMISSION_DENIED: '同期権限がありません',
  INVALID_EVENT: '無効な同期イベントです',
  HANDLER_ERROR: 'ハンドラーエラーが発生しました',
  TENANT_ISOLATION_ERROR: 'テナント分離エラー'
} as const

// ============================================================================
// SYNC MANAGER CLASS
// ============================================================================

export class CrossSystemSyncManager {
  private channels: Map<string, RealtimeChannel> = new Map()
  private handlers:  Map<string, _SystemSyncHandler[]> = new Map()
  private healthStatus:  Map<string, _SyncHealthStatus> = new Map()
  private isInitialized = false
  private salonId:  string = ''
  /**
   * Initialize the sync manager with tenant isolation
   */
  async initialize(salonId, _error)
      throw new Error(SYNC_ERROR_MESSAGES.CONNECTION_FAILED)
    }
  }

  /**
   * Register a custom sync handler for a system
   */
  registerHandler(handler:  SystemSyncHandler), _[])
      }
      this.handlers.get(eventType)!.push(handler)
      
      // Sort by priority (higher priority first)
      this.handlers.get(eventType)!.sort((a, _b) => b.priority - a.priority)
    }
    
    logger.info(_`[Cross System Sync] Handler registered:  ${handler.systemName}`)
  }

  /**
   * Initialize tenant-scoped real-time channels
   */
  private async initializeChannels(), _table:  'services', _systems:  ['pos', 'appointments', 'staff']
      }, {
        name:  'inventory', _table:  'inventory', _systems:  ['pos', 'products']
      }, {
        name:  'staff_assignments', _table:  'service_staff_assignments', _systems:  ['appointments', 'staff', 'pos']
      }, {
        name:  'settings', _table:  'salon_settings', _systems:  ['all']
      }
    ]

    for (const config of channelConfigs) {
      const channelName = `${config.name}, {
            event:  '*', _schema:  'public', _table:  config.table, _// RLS automatically filters by salon_id
          }, _(payload) => this.handleRealtimeEvent(config.name, _config.systems, _payload)
        )
        .subscribe((status) => {
          logger.info(_`[Cross System Sync] Channel ${channelName} status: `, _status)
          this.updateSystemHealth(config.name, _status = , _channel)
    }
  }

  /**
   * Handle real-time events from Supabase
   */
  private async handleRealtimeEvent(
    sourceSystem:  string, _affectedSystems:  string[], _payload:  RealtimePostgresChangesPayload<any>
  ), _salonId:  this.salonId, _entityId:  payload.new?.id || payload.old?.id, _entityType:  this.mapTableToEntityType(payload.table), _changeType:  payload.eventType, _oldData:  payload.old, _newData:  payload.new, _affectedSystems, _timestamp:  new Date(), _userId:  payload.new?.updated_by || payload.new?.created_by || ''
      }

      // Get handlers for this event type
      const handlers = this.handlers.get(syncEvent.eventType) || []
      const enabledHandlers = handlers.filter(h => h.isEnabled)

      // Execute handlers in parallel
      const handlerPromises = enabledHandlers.map((handler) =>
        this.executeHandler(handler, _syncEvent)
      )

      await Promise.allSettled(handlerPromises)

      // Update sync latency
      const syncLatency =  performance.now() - startTime
      this.updateSyncLatency(sourceSystem, _syncLatency)

      // Log performance warning if slow
      if (syncLatency > 500) {
        logger.warn(`[Cross System Sync] Slow sync detected:  ${syncLatency.toFixed(2)}ms`)
      }

    } catch (error) {
      logger.error('[Cross System Sync] Event handling error, _error)
      this.recordSyncError(sourceSystem, _error)
    }
  }

  /**
   * Execute a sync handler with error handling
   */
  private async executeHandler(handler:  SystemSyncHandler, _event:  SyncEvent), _error)
      this.recordSyncError(handler.systemName, _error)
    }
  }

  /**
   * Register default system handlers
   */
  private async registerDefaultHandlers():  Promise<void> {
    // Service updates handler
    this.registerHandler({
      systemName, _eventTypes:  ['service_updated'], _priority:  100, _isEnabled:  true, _handler:  async (event) => {
        if (event.changeType === 'UPDATE') {
          // Broadcast service price/availability changes to POS systems
          await this.broadcastToPOSSystems({
            type:  'service_updated', _serviceId:  event.entityId, _changes:  event.newData, _salonId:  event.salonId
          })
        }
      }
    })

    // Inventory updates handler
    this.registerHandler({
      systemName, _eventTypes:  ['inventory_changed'], _priority:  100, _isEnabled:  true, _handler:  async (event) => {
        if (event.changeType === 'UPDATE') {
          const stockLevel = event.newData?.current_stock
          const minimumStock = event.newData?.minimum_stock
          
          // Check for low stock alerts
          if (stockLevel <= minimumStock) {
            await this.createCrossSystemNotification({
              title:  '在庫不足アラート', _titleKana:  'ザイコブソクアラート', _message:  `商品の在庫が不足しています (現在, _messageKana:  `ショウヒンノザイコガブソクシテイマス`, _notificationType:  'warning', _targetSystems:  ['pos', 'inventory', 'staff'], _targetRoles:  ['manager', 'owner'], _expiresAt:  new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
            })
          }
        }
      }
    })

    // Staff assignment handler
    this.registerHandler({
      systemName, _eventTypes:  ['staff_assigned'], _priority:  90, _isEnabled:  true, _handler:  async (event) => {
        if (event.changeType === 'INSERT' || event.changeType === 'UPDATE') {
          // Update appointment system with new staff capabilities
          await this.syncStaffCapabilities(event.newData)
        }
      }
    })

    // Settings update handler
    this.registerHandler({
      systemName:  'settings_sync', _eventTypes:  ['settings_updated'], _priority:  95, _isEnabled:  true, _handler:  async (event) => {
        // Apply settings changes across all systems
        await this.propagateSettingsChange(event.newData, _event.oldData)
      }
    })
  }

  /**
   * Broadcast updates to POS systems
   */
  private async broadcastToPOSSystems(update:  {
    type, _this would broadcast to connected POS terminals
      logger.info('[Cross System Sync] Broadcasting to POS systems: ', _update)
      // Create notification for POS users
      await this.createCrossSystemNotification({
        title:  'サービス更新', _titleKana:  'サービスコウシン', _message:  'サービス情報が更新されました', _messageKana:  'サービスジョウホウガコウシンサレマシタ', _notificationType:  'info', _targetSystems:  ['pos'], _targetRoles:  ['staff', 'manager'], _expiresAt:  new Date(Date.now() + 60 * 60 * 1000) // 1 hour
      })
      
    } catch (error) {
      logger.error('[Cross System Sync] POS broadcast error, _error)
    }
  }

  /**
   * Sync staff capabilities to appointment system
   */
  private async syncStaffCapabilities(assignmentData:  any), _assignmentData)
      
      // This would typically call appointment system APIs
      // For now, _we'll create a notification
      await this.createCrossSystemNotification({
        title:  'スタッフ割り当て更新', _titleKana:  'スタッフワリアテコウシン', _message:  'スタッフのサービス割り当てが更新されました', _messageKana:  'スタッフノサービスワリアテガコウシンサレマシタ', _notificationType:  'success', _targetSystems:  ['appointments', 'staff'], _targetRoles:  ['manager', 'staff'], _expiresAt:  new Date(Date.now() + 2 * 60 * 60 * 1000) // 2 hours
      })
      
    } catch (error) {
      logger.error('[Cross System Sync] Staff capabilities sync error, _error)
    }
  }

  /**
   * Propagate settings changes across systems
   */
  private async propagateSettingsChange(newSettings:  any, _oldSettings:  any), _titleKana:  'セッテイヘンコウ', _message:  `以下の設定が変更されました, ')}`, _messageKana:  'イカノセッテイガヘンコウサレマシタ', _notificationType:  'info', _targetSystems:  ['all'], _targetRoles:  ['staff', 'manager', 'owner'], _expiresAt:  new Date(Date.now() + 4 * 60 * 60 * 1000) // 4 hours
        })
      }
      
    } catch (error) {
      logger.error('[Cross System Sync] Settings propagation error, _error)
    }
  }

  /**
   * Create cross-system notification
   */
  private async createCrossSystemNotification(
    notification:  Omit<CrossSystemNotification, 'notificationId' | 'isRead' | 'createdAt'>
  ):  Promise<void> {
    try {
      const { error, _title:  notification.title, _title_kana:  notification.titleKana, _message:  notification.message, _message_kana:  notification.messageKana, _notification_type:  notification.notificationType, _target_systems:  notification.targetSystems, _target_roles:  notification.targetRoles, _expires_at:  notification.expiresAt?.toISOString()
        })

      if (error) {
        logger.error('[Cross System Sync] Notification creation error, _error)
      }
      
    } catch (error) {
      logger.error('[Cross System Sync] Error creating notification: ', _error)
    }
  }

  /**
   * Update system health status
   */
  private updateSystemHealth(systemName:  string, _isConnected:  boolean), _isConnected:  false, _lastSyncTime:  new Date(), _syncLatency:  0, _errorCount:  0
    }

    this.healthStatus.set(systemName, {
      ...currentStatus, _isConnected, _lastSyncTime:  new Date()
    })
  }

  /**
   * Update sync latency for performance monitoring
   */
  private updateSyncLatency(systemName, _latency:  number), _currentStatus)
    }
  }

  /**
   * Record sync error for monitoring
   */
  private recordSyncError(systemName:  string, _error:  any), _currentStatus)
    }
  }

  /**
   * Start health monitoring interval
   */
  private startHealthMonitoring():  void {
    setInterval(() => {
      this.checkSystemHealth()
    }, 30000) // Check every 30 seconds
  }

  /**
   * Check system health and create alerts if needed
   */
  private async checkSystemHealth(): Promise<void> {
    const now = new Date()
    
    for (const [systemName, status] of this.healthStatus) {
      const timeSinceLastSync = now.getTime() - status.lastSyncTime.getTime()
      
      // Alert if no sync in 5 minutes
      if (timeSinceLastSync > 5 * 60 * 1000 && status.isConnected) {
        await this.createCrossSystemNotification({
          title: 'システム同期異常',
          titleKana: 'システムドウキイジョウ',
          message: `${systemName}システムの同期が停止している可能性があります`,
          messageKana: 'システムノドウキガテイシシテイルカノウセイガアリマス',
          notificationType: 'warning',
          targetSystems: ['admin'],
          targetRoles: ['manager', 'owner'],
          expiresAt: new Date(Date.now() + 60 * 60 * 1000)
        })
      }
    }
  }

  /**
   * Get current health status for all systems
   */
  getHealthStatus(): SyncHealthStatus[] {
    return Array.from(this.healthStatus.values())
  }

  /**
   * Cleanup resources
   */
  async cleanup(): Promise<void> {
    for (const [name, channel] of this.channels) {
      await supabase.removeChannel(channel)
      logger.info(`[Cross System Sync] Channel ${name} removed`)
    }
    
    this.channels.clear()
    this.handlers.clear()
    this.healthStatus.clear()
    this.isInitialized = false
  }

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================

  /**
   * Map database table to event type
   */
  private mapTableToEventType(table: string): SyncEvent['eventType'] {
    const mapping: Record<string, SyncEvent['eventType']> = {
      'services': 'service_updated',
      'inventory': 'inventory_changed',
      'service_staff_assignments': 'staff_assigned',
      'salon_settings': 'settings_updated'
    }
    return mapping[table] || 'service_updated'
  }

  /**
   * Map database table to entity type
   */
  private mapTableToEntityType(table: string): SyncEvent['entityType'] {
    const mapping: Record<string, SyncEvent['entityType']> = {
      'services': 'service',
      'inventory': 'product',
      'service_staff_assignments': 'staff',
      'salon_settings': 'setting'
    }
    return mapping[table] || 'service'
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let syncManagerInstance: CrossSystemSyncManager | null = null

/**
 * Get singleton sync manager instance
 */
export const getSyncManager = (): CrossSystemSyncManager => {
  if (!syncManagerInstance) {
    syncManagerInstance = new CrossSystemSyncManager()
  }
  return syncManagerInstance
}

/**
 * Initialize sync manager for a salon
 */
export const initializeSyncManager = async (salonId: string): Promise<CrossSystemSyncManager> => {
  const manager = getSyncManager()
  await manager.initialize(salonId)
  return manager
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Format sync latency for display
 */
export const formatSyncLatency = (latency: number): string => {
  if (latency < 100) {
    return `${latency.toFixed(0)}ms`
  } else if (latency < 1000) {
    return `${latency.toFixed(0)}ms`
  } else {
    return `${(latency / 1000).toFixed(1)}s`
  }
}

/**
 * Get health status color for UI
 */
export const getHealthStatusColor = (status: SyncHealthStatus): string => {
  if (!status.isConnected) return 'text-red-600'
  if (status.errorCount > 5) return 'text-yellow-600'
  if (status.syncLatency > 1000) return 'text-yellow-600'
  return 'text-green-600'
}

/**
 * Format notification type in Japanese
 */
export const formatNotificationType = (type: CrossSystemNotification['notificationType']): string => {
  const typeMap = {
    'info': '情報',
    'warning': '警告',
    'error': 'エラー',
    'success': '成功'
  }
  return typeMap[type]
}