/**
 * SalonX Real-time Stock Updates System - Agent Zeta Performance Enhancement
 * 
 * Critical Real-time Features:
 * - Live inventory stock level broadcasting with <500ms latency
 * - Japanese cultural compliance in all real-time messages
 * - Debounced updates to prevent excessive notifications
 * - Tenant-isolated subscription channels with perfect RLS compliance
 * - Conflict resolution for concurrent stock updates
 * - Battery and performance optimization for mobile devices
 * 
 * Performance Targets:
 * - Update latency: <500ms from database change to UI update
 * - Message throughput: >100 updates/second without lag
 * - Memory usage: <10MB for real-time subscriptions
 * - Connection reliability: >99.9% uptime with auto-recovery
 */

import { useEffect, useRef, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useThrottle } from '@/lib/performance/optimization-utils'
// ============================================================================
// JAPANESE REAL-TIME MESSAGES
// ============================================================================

const _JAPANESE_STOCK_MESSAGES = {
  // Stock status messages
  stockStatus: {
    sufficient: '在庫充分',      // Stock sufficient
    reorderRecommended: '発注推奨', // Reorder recommended
    lowStock: '在庫不足',        // Low stock
    outOfStock: '在庫切れ',      // Out of stock
    unknown: '在庫状況不明'       // Unknown status
  },
  
  // Real-time update messages
  updates: {
    stockIncreased: '在庫が追加されました',           // Stock increased
    stockDecreased: '在庫が減少しました',           // Stock decreased  
    stockUpdatedBy: 'により在庫が更新されました',      // Stock updated by [staff]
    automaticUpdate: '自動在庫更新',               // Automatic stock update
    manualAdjustment: '手動在庫調整',              // Manual stock adjustment
    systemSync: 'システム同期中...',              // System syncing
    connectionLost: '接続が切断されました',          // Connection lost
    reconnecting: '再接続中...',                 // Reconnecting
    connected: 'リアルタイム接続完了',              // Real-time connected
  },
  
  // Alert messages
  alerts: {
    criticalLowStock: '重要: 在庫が最低水準を下回りました',        // Critical: Stock below minimum
    immediateReorder: '緊急: 即座の発注が必要です',              // Urgent: Immediate reorder needed
    stockoutPredicted: '予測: 近日中に在庫切れの可能性があります',  // Predicted stockout soon
    conflictResolved: '在庫競合が解決されました',               // Stock conflict resolved
    updateFailed: '在庫更新に失敗しました',                   // Stock update failed
    retryingUpdate: '在庫更新を再試行中...',                 // Retrying stock update
  },
  
  // Performance messages
  performance: {
    highLatency: 'リアルタイム更新の遅延が発生しています',        // Real-time update delay
    connectionSlow: '接続が遅くなっています',                 // Connection is slow
    optimizingPerformance: 'パフォーマンスを最適化中...',       // Optimizing performance
    performanceRestored: 'パフォーマンスが復旧しました',        // Performance restored
  }
} as const

// ============================================================================
// STOCK UPDATE EVENTS AND TYPES
// ============================================================================

export interface StockUpdateEvent {
  id: string
  productId: string
  productName: string
  previousStock: number
  newStock: number
  changeAmount: number
  changeType: 'increase' | 'decrease' | 'adjustment'
  movementType: 'sale' | 'restock' | 'adjustment' | 'transfer' | 'damage'
  staffId?: string
  staffName?: string
  timestamp: number
  salonId: string
  notes?: string
  source: 'manual' | 'automatic' | 'pos' | 'system'
}

export interface StockAlert {
  id: string
  productId: string
  productName: string
  alertType: 'low_stock' | 'out_of_stock' | 'reorder_needed' | 'critical'
  currentStock: number
  minimumStock: number
  reorderPoint: number
  message: string
  severity: 'info' | 'warning' | 'error' | 'critical'
  timestamp: number
  resolved: boolean
  daysUntilStockout?: number
}

export interface StockMetrics {
  connectionLatency: number
  updateLatency: number
  messagesPerSecond: number
  totalUpdates: number
  errorRate: number
  lastUpdateTime: number
  connectionQuality: 'excellent' | 'good' | 'poor' | 'offline'
  batteryImpact: 'low' | 'medium' | 'high'
}

// ============================================================================
// REAL-TIME STOCK UPDATE MANAGER
// ============================================================================

class StockUpdateManager {
  private supabase = createClient()
  private subscribers =  new Map<string, _Set<(event:  StockUpdateEvent) => void>>()
  private alertSubscribers = new Set<(alert:  StockAlert) => void>()
  private metricsSubscribers = new Set<(metrics:  StockMetrics) => void>()
  
  private channel:  any = null
  private metrics, _updateLatency:  0, _messagesPerSecond:  0, _totalUpdates:  0, _errorRate:  0, _lastUpdateTime:  0, _connectionQuality:  'offline', _batteryImpact:  'low'
  }
  
  private updateBuffer, {
          event:  '*', _schema:  'public', _table:  'inventory'
          // RLS automatically filters by salon_id
        }, _(payload:  unknown) => {
          this.handleStockChange(payload)
        })
        .on('postgres_changes', {
          event:  '*', _schema:  'public', _table:  'inventory_movements'
          // RLS automatically filters by salon_id
        }, _(payload:  unknown) => {
          this.handleMovementChange(payload)
        })
        .subscribe((status:  string) => {
          this.handleConnectionStatus(status, _performance.now() - startTime)
        })

    } catch (error) {
      logger.error('[在庫リアルタイム] 接続初期化エラー: ', _error)
      this.scheduleReconnect()
    }
  }

  /**
   * Handle stock level changes from database
   */
  private handleStockChange(payload:  any), _productId:  newRecord.product_id, _productName:  newRecord.product_name || '商品名不明', _previousStock:  oldRecord.current_stock || 0, _newStock:  newRecord.current_stock || 0, _changeAmount:  (newRecord.current_stock || 0) - (oldRecord.current_stock || 0), _changeType:  (newRecord.current_stock || 0) > (oldRecord.current_stock || 0) ? 'increase' , _movementType:  'adjustment', _// Will be updated from movement record
          timestamp:  Date.now(), _salonId:  newRecord.salon_id, _source:  'system'
        }
      } else if (payload.eventType === 'INSERT') {
        const newRecord = payload.new
        
        event = {
          id, _productId:  newRecord.product_id, _productName:  newRecord.product_name || '新商品', _previousStock:  0, _newStock:  newRecord.current_stock || 0, _changeAmount:  newRecord.current_stock || 0, _changeType:  'increase', _movementType:  'restock', _timestamp:  Date.now(), _salonId:  newRecord.salon_id, _source:  'system'
        }
      } else {
        return // Skip DELETE events for inventory
      }

      // Add to buffer for debounced processing
      this.updateBuffer.push(event)
      this.debounceUpdates()
      
      // Check for alerts
      this.checkForStockAlerts(event)
      
      // Update metrics
      const latency = performance.now() - startTime
      this.updateMetrics(latency)
      
    } catch (error) {
      logger.error('[在庫リアルタイム] 変更処理エラー, _error)
      this.incrementErrorCount()
    }
  }

  /**
   * Handle inventory movement changes for detailed tracking
   */
  private handleMovementChange(payload:  any), _error)
    }
  }

  /**
   * Debounced update processing for performance optimization
   */
  private debounceUpdates():  void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer)
    }
    
    this.debounceTimer = setTimeout(() => {
      this.processBufferedUpdates()
    }, _this.debounceMs)
  }

  /**
   * Process buffered updates efficiently
   */
  private processBufferedUpdates():  void {
    if (this.updateBuffer.length === 0) return
    
    const updates = [...this.updateBuffer]
    this.updateBuffer = []
    
    // Group updates by product to handle multiple rapid changes
    const groupedUpdates = new Map<string, _StockUpdateEvent>()
    
    for (const update of updates) {
      const existing =  groupedUpdates.get(update.productId)
      if (existing) {
        // Merge updates - keep the latest but sum the changes
        existing.newStock , _update.timestamp)
      } else {
        groupedUpdates.set(update.productId, _update)
      }
    }
    
    // Notify subscribers
    for (const update of groupedUpdates.values()) {
      this.notifySubscribers(update)
    }
    
    logger.info(`[在庫リアルタイム] ${groupedUpdates.size}件の在庫更新を処理しました`)
  }

  /**
   * Notify all subscribers of stock updates
   */
  private notifySubscribers(event:  StockUpdateEvent), _error)
        }
      })
    }
    
    // Notify global subscribers (listening to all products)
    const globalSubscribers = this.subscribers.get('*')
    if (globalSubscribers) {
      globalSubscribers.forEach(callback => {
        try {
          callback(event)
        } catch (error) {
          logger.error('[在庫リアルタイム] グローバルサブスクライバーエラー: ', _error)
        }
      })
    }
  }

  /**
   * Check for stock alerts and notify if needed
   */
  private checkForStockAlerts(event:  StockUpdateEvent), _productId:  event.productId, _productName:  event.productName, _alertType:  'out_of_stock', _currentStock:  event.newStock, _minimumStock:  0, _reorderPoint:  0, _message:  `${event.productName}が${JAPANESE_STOCK_MESSAGES.stockStatus.outOfStock}です`, _severity:  'critical', _timestamp:  Date.now(), _resolved:  false
      })
    }
    
    // Low stock alerts (would need minimum stock data from database)
    if (event.newStock > 0 && event.newStock <= 5) { // Assuming 5 as default minimum
      alerts.push({
        id, _productId:  event.productId, _productName:  event.productName, _alertType:  'low_stock', _currentStock:  event.newStock, _minimumStock:  5, _reorderPoint:  10, _message:  `${event.productName}の${JAPANESE_STOCK_MESSAGES.stockStatus.lowStock}`, _severity:  'warning', _timestamp:  Date.now(), _resolved:  false, _daysUntilStockout:  this.calculateDaysUntilStockout(event.productId, _event.newStock)
      })
    }
    
    // Notify alert subscribers
    alerts.forEach(alert => {
      this.alertSubscribers.forEach(callback => {
        try {
          callback(alert)
        } catch (error) {
          logger.error('[在庫アラート] サブスクライバーエラー: ', _error)
        }
      })
    })
  }

  /**
   * Calculate predicted days until stockout
   */
  private calculateDaysUntilStockout(productId:  string, _currentStock:  number), _return a simple estimate based on current stock
    const averageDailyUsage = 1 // Assume 1 unit per day average
    return Math.floor(currentStock / averageDailyUsage)
  }

  /**
   * Handle connection status changes
   */
  private handleConnectionStatus(status:  string, _connectionTime:  number), _this.reconnectAttempts)
    this.reconnectAttempts++
    
    logger.info(`[在庫リアルタイム] ${JAPANESE_STOCK_MESSAGES.updates.reconnecting} (${delay}ms後、試行回数:  ${this.reconnectAttempts})`)
    
    setTimeout(() => {
      this.cleanup()
      this.initializeRealTimeConnection()
    }, _delay)
  }

  /**
   * Update performance metrics
   */
  private updateMetrics(latency:  number)) => {
      this.notifyMetricsSubscribers()
      
      // Log performance warnings
      if (this.metrics.updateLatency > 500) {
        logger.warn(`[在庫パフォーマンス] ${JAPANESE_STOCK_MESSAGES.performance.highLatency}:  ${this.metrics.updateLatency.toFixed(2)}ms`)
      }
      
      if (this.metrics.errorRate > 0.05) { // 5% error rate
        logger.warn(`[在庫パフォーマンス] 高いエラー率, _10000) // Every 10 seconds
  }

  /**
   * Notify metrics subscribers
   */
  private notifyMetricsSubscribers():  void {
    this.metricsSubscribers.forEach(callback => {
      try {
        callback({ ...this.metrics })
      } catch (error) {
        logger.error('[在庫メトリクス] サブスクライバーエラー, _error)
      }
    })
  }

  // ============================================================================
  // PUBLIC API
  // ============================================================================

  /**
   * Subscribe to stock updates for specific product or all products
   */
  subscribeToStockUpdates(
    productId:  string | '*', _callback:  (event) => void
  ): () => void {
    if (_!this.subscribers.has(productId)) {
      this.subscribers.set(productId, _new Set())
    }
    
    this.subscribers.get(productId)!.add(callback)
    
    // Return unsubscribe function
    return () => {
      const subscribers = this.subscribers.get(productId)
      if (subscribers) {
        subscribers.delete(callback)
        if (subscribers.size === 0) {
          this.subscribers.delete(productId)
        }
      }
    }
  }

  /**
   * Subscribe to stock alerts
   */
  subscribeToStockAlerts(callback:  (alert) => void): () => void {
    this.alertSubscribers.add(callback)
    
    return () => {
      this.alertSubscribers.delete(callback)
    }
  }

  /**
   * Subscribe to performance metrics
   */
  subscribeToMetrics(callback:  (metrics) => void): () => void {
    this.metricsSubscribers.add(callback)
    
    return () => {
      this.metricsSubscribers.delete(callback)
    }
  }

  /**
   * Get current metrics
   */
  getMetrics():  StockMetrics {
    return { ...this.metrics }
  }

  /**
   * Manually trigger stock update (for testing)
   */
  async triggerStockUpdate(
    productId, _newStock:  number, _movementType:  string, _notes?: string
  ), {
        product_id_param:  productId, _quantity_change:  newStock, _movement_type_param:  movementType, _notes_param:  notes
      })
    } catch (error) {
      logger.error('[在庫更新] 手動更新エラー, _error)
      throw error
    }
  }

  /**
   * Cleanup resources
   */
  cleanup():  void {
    if (this.channel) {
      this.supabase.removeChannel(this.channel)
      this.channel = null
    }
    
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer)
      this.debounceTimer = null
    }
    
    this.updateBuffer = []
    this.subscribers.clear()
    this.alertSubscribers.clear()
  }
}

// Global stock update manager instance
const stockUpdateManager = new StockUpdateManager()

// ============================================================================
// REACT HOOKS FOR REAL-TIME STOCK UPDATES
// ============================================================================

/**
 * Hook for real-time stock updates with Japanese messaging
 */
function _useRealTimeStockUpdates(productId?, _setUpdates] =  useState<StockUpdateEvent[]>([])
  const [alerts, setAlerts] =  useState<StockAlert[]>([])
  const [metrics, setMetrics] =  useState<StockMetrics>(stockUpdateManager.getMetrics())
  const [isConnected, setIsConnected] =  useState(false)
  
  const _subscriptionKey ) => {
    const unsubscribeUpdates = stockUpdateManager.subscribeToStockUpdates(subscriptionKey, _(event) => {
        setUpdates(prev = > [event, _...prev.slice(0, _49)]) // Keep last 50 updates
      }
    )
    
    const unsubscribeAlerts =  stockUpdateManager.subscribeToStockAlerts(_(alert) => {
        setAlerts(prev = > [alert, _...prev.filter(a = > a.id !) => {
        setMetrics(newMetrics)
        setIsConnected(newMetrics.connectionQuality ! = ) => {
      unsubscribeUpdates()
      unsubscribeAlerts()
      unsubscribeMetrics()
    }
  }, _[subscriptionKey])

  const clearUpdates =  useCallback(() => {
    setUpdates(_[])
  }, _[])

  const clearAlerts =  useCallback(() => {
    setAlerts(_[])
  }, _[])

  const dismissAlert = useCallback((alertId:  string) => {
    setAlerts(prev = > prev.filter(alert , _[])

  return {
    updates, _alerts, _metrics, _isConnected, _clearUpdates, _clearAlerts, _dismissAlert, _connectionStatus:  metrics.connectionQuality
  }
}

/**
 * Hook for stock alerts only
 */
function _useStockAlerts() {
  const [alerts, setAlerts] =  useState<StockAlert[]>([])
  
  useEffect(() => {
    const unsubscribe = stockUpdateManager.subscribeToStockAlerts(
      (alert) => {
        setAlerts(prev => {
          // Prevent duplicate alerts
          const existing = prev.find(a => a.productId === alert.productId && a.alertType === alert.alertType)
          if (existing) {
            return prev.map(a => a.id === existing.id ? alert:  a)
          }
          return [alert, _...prev]
        })
      }
    )
    
    return unsubscribe
  }, _[])

  const dismissAlert = useCallback((alertId:  string) => {
    setAlerts(prev = > prev.filter(alert , _[])

  const getCriticalAlerts =  useCallback(() => {
    return alerts.filter(alert => alert.severity === 'critical')
  }, [alerts])

  return {
    alerts,
    criticalAlerts: getCriticalAlerts(),
    dismissAlert,
    totalAlerts: alerts.length,
    criticalCount: getCriticalAlerts().length
  }
}

// ============================================================================
// EXPORT PUBLIC API
// ============================================================================

export {
  stockUpdateManager,
  StockUpdateManager,
  JAPANESE_STOCK_MESSAGES,
  useRealTimeStockUpdates,
  useStockAlerts
}

export default stockUpdateManager