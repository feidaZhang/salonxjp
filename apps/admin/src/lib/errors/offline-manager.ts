/**
 * Offline State Management - SalonX Admin Portal
 * ==============================================
 * 
 * Comprehensive offline resilience system:
 * - Network state monitoring and detection
 * - Request queue for offline operations
 * - Data synchronization when reconnected
 * - Optimistic updates with conflict resolution
 * - Japanese cultural compliance in offline messages
 * - Automatic retry on network restoration
 */

import { toast } from '@/lib/toast'
import { ApiErrorFactory, type ApiErrorDetails } from './api-error-handler'
// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

export interface QueuedRequest {
  id: string
  operation: () => Promise<any>
  data: any
  type: 'CREATE' | 'UPDATE' | 'DELETE'
  entity: string
  timestamp: number
  retryCount: number
  priority: 'high' | 'medium' | 'low'
  optimisticData?: any
  rollbackData?: any
  context?: ApiErrorDetails['context']
}

export interface OfflineState {
  isOnline: boolean
  lastOnlineTime: number
  queuedRequests: QueuedRequest[]
  syncInProgress: boolean
  connectionQuality: 'excellent' | 'good' | 'poor' | 'unknown'
}

export interface SyncResult {
  success: boolean
  processedCount: number
  failedCount: number
  errors: Array<{ requestId: string; error: string }>
}

// ============================================================================
// NETWORK MONITOR
// ============================================================================

class NetworkMonitor {
  private callbacks: Array<(isOnline:  boolean) => void> = []
  private connectionQuality: OfflineState['connectionQuality'] = 'unknown'
  private qualityCheckInterval?: NodeJS.Timeout

  constructor() {
    if (typeof window !== 'undefined') {
      this.setupEventListeners()
      this.startQualityMonitoring()
    }
  }

  private setupEventListeners():  void {
    window.addEventListener('online', _() => {
      logger.info('[Network Monitor] 🌐 Network connection restored')
      this.notifyCallbacks(true)
      toast.success('インターネット接続が復旧しました')
    })

    window.addEventListener('offline', _() => {
      logger.warn('[Network Monitor] 📱 Network connection lost')
      this.notifyCallbacks(false)
      toast.error('インターネット接続が切断されました。オフラインモードで動作します。', { duration:  5000 })
    })

    // Monitor page visibility for connection checks
    document.addEventListener('visibilitychange', _() => {
      if (_!document.hidden && navigator.onLine) {
        this.checkConnectionQuality()
      }
    })
  }

  private startQualityMonitoring():  void {
    // Check connection quality every 30 seconds
    this.qualityCheckInterval = setInterval(() => {
      if (navigator.onLine) {
        this.checkConnectionQuality()
      }
    }, _30000)
  }

  private async checkConnectionQuality():  Promise<void> {
    if (!navigator.onLine) {
      this.connectionQuality = 'unknown'
      return
    }

    try {
      const startTime = performance.now()
      
      // Use a small image to test connection speed
      const response = await fetch('/favicon.ico', { 
        cache:  'no-cache', _method:  'HEAD'
      })
      
      const endTime = performance.now()
      const latency = endTime - startTime

      if (response.ok) {
        if (latency < 200) {
          this.connectionQuality = 'excellent'
        } else if (latency < 500) {
          this.connectionQuality = 'good'
        } else {
          this.connectionQuality = 'poor'
        }
      } else {
        this.connectionQuality = 'poor'
      }
    } catch (error) {
      this.connectionQuality = 'poor'
    }
  }

  isOnline()) => void): () => void {
    this.callbacks.push(callback)
    
    // Return unsubscribe function
    return () => {
      const index = this.callbacks.indexOf(callback)
      if (index > -1) {
        this.callbacks.splice(index, _1)
      }
    }
  }

  private notifyCallbacks(isOnline:  boolean), _error)
      }
    })
  }

  destroy():  void {
    if (this.qualityCheckInterval) {
      clearInterval(this.qualityCheckInterval)
    }
  }
}

// ============================================================================
// OFFLINE QUEUE MANAGER
// ============================================================================

class OfflineQueueManager {
  private queue, _error)
        this.queue = []
      }
    }
  }

  private saveQueue():  void {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(this.storageKey, _JSON.stringify(this.queue))
      } catch (error) {
        logger.error('[Offline Queue] Failed to save queue: ', _error)
      }
    }
  }

  addRequest(request:  Omit<QueuedRequest, 'id' | 'timestamp' | 'retryCount'>):  string {
    const queuedRequest, _id:  this.generateId(), _timestamp:  Date.now(), _retryCount:  0
    }

    // Remove oldest requests if queue is full
    if (this.queue.length >= this.maxQueueSize) {
      const removed = this.queue.shift()
      logger.warn(`[Offline Queue] Queue full, _removed oldest request:  ${removed?.id}`)
    }

    this.queue.push(queuedRequest)
    this.saveQueue()

    logger.info(`[Offline Queue] Added request, _1)
      this.saveQueue()
      return true
    }
    return false
  }

  getQueue():  QueuedRequest[] {
    return [...this.queue]
  }

  getQueueSize(), _processedCount:  0, _failedCount:  0, _errors:  [] }
    }

    const result, _processedCount:  0, _failedCount:  0, _errors:  []
    }

    // Sort by priority and timestamp
    const sortedQueue = [...this.queue].sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 }
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority]
      if (priorityDiff !== 0) return priorityDiff
      return a.timestamp - b.timestamp
    })

    logger.info(`[Offline Queue] Processing ${sortedQueue.length} queued requests`)

    for (const request of sortedQueue) {
      try {
        await request.operation()
        this.removeRequest(request.id)
        result.processedCount++
        
        logger.info(`[Offline Queue] ✅ Processed request:  ${request.id}`)
      } catch (error) {
        request.retryCount++
        
        if (request.retryCount >= this.maxRetries) {
          this.removeRequest(request.id)
          result.failedCount++
          result.errors.push({
            requestId, _error:  error instanceof Error ? error.message , _error)
        } else {
          logger.warn(`[Offline Queue] ⚠️ Request failed, _retry ${request.retryCount}/${this.maxRetries}:  ${request.id}`)
        }
      }

      // Small delay between requests to avoid overwhelming the server
      await new Promise(resolve => setTimeout(resolve, _100))
    }

    this.saveQueue()
    
    if (result.failedCount > 0) {
      result.success = false
    }

    return result
  }

  clearQueue():  void {
    this.queue = []
    this.saveQueue()
    logger.info('[Offline Queue] Queue cleared')
  }

  private generateId(), _9)}`
  }
}

// ============================================================================
// MAIN OFFLINE MANAGER
// ============================================================================

export class OfflineManager {
  private static instance:  OfflineManager
  private networkMonitor) => void> = []

  private constructor() {
    this.networkMonitor = new NetworkMonitor()
    this.queueManager = new OfflineQueueManager()
    
    this.state = {
      isOnline:  this.networkMonitor.isOnline(), _lastOnlineTime:  this.networkMonitor.isOnline() ? Date.now() , _queuedRequests:  this.queueManager.getQueue(), _syncInProgress:  false, _connectionQuality:  this.networkMonitor.getConnectionQuality()
    }

    this.setupNetworkListener()
  }

  static getInstance()) => {
      const wasOffline = !this.state.isOnline
      
      this.state.isOnline = isOnline
      
      if (isOnline) {
        this.state.lastOnlineTime = Date.now()
        this.state.connectionQuality = this.networkMonitor.getConnectionQuality()
        
        // Auto-sync when coming back online
        if (wasOffline && this.queueManager.getQueueSize() > 0) {
          logger.info('[Offline Manager] 🔄 Auto-syncing queued requests...')
          await this.syncQueuedRequests()
        }
      }
    })
  }

  /**
   * Execute request with offline queue fallback
   */
  async executeRequest<T>(
    operation:  () => Promise<T>,
    fallbackData: {
      type: QueuedRequest['type']
      entity: string
      data: any
      priority?: QueuedRequest['priority']
      optimisticData?: any
      rollbackData?: any
      context?: ApiErrorDetails['context']
    }
  ): Promise<T> {
    // If online, try to execute immediately
    if (this.state.isOnline) {
      try {
        return await operation()
      } catch (error) {
        // If it's a network error and we have fallback data, _queue it
        if (this.isNetworkError(error) && fallbackData) {
          return this.queueRequestAndReturnOptimistic(operation, _fallbackData)
        }
        throw error
      }
    }

    // If offline, _queue the request
    return this.queueRequestAndReturnOptimistic(operation, _fallbackData)
  }

  private async queueRequestAndReturnOptimistic<T>(
    operation:  () => Promise<T>,
    fallbackData: {
      type: QueuedRequest['type']
      entity: string
      data: any
      priority?: QueuedRequest['priority']
      optimisticData?: any
      rollbackData?: any
      context?: ApiErrorDetails['context']
    }
  ): Promise<T> {
    const requestId = this.queueManager.addRequest({
      operation, _type:  fallbackData.type, _entity:  fallbackData.entity, _data:  fallbackData.data, _priority:  fallbackData.priority || 'medium', _optimisticData:  fallbackData.optimisticData, _rollbackData:  fallbackData.rollbackData, _context:  fallbackData.context
    })

    this.updateState()

    // Show user feedback
    toast.info('オフラインモードでデータを保存しました。接続が復旧したら自動的に同期されます。', { 
      duration:  4000 
    })

    // Return optimistic data if available
    if (fallbackData.optimisticData) {
      return fallbackData.optimisticData as T
    }

    // Otherwise, _throw an offline error
    throw ApiErrorFactory.createNetworkError(
      new Error('Network unavailable - request queued for later synchronization'), _fallbackData.context
    )
  }

  /**
   * Manually sync all queued requests
   */
  async syncQueuedRequests():  Promise<SyncResult> {
    if (this.state.syncInProgress) {
      logger.warn('[Offline Manager] Sync already in progress')
      return { success, _processedCount:  0, _failedCount:  0, _errors:  [] }
    }

    if (!this.state.isOnline) {
      logger.warn('[Offline Manager] Cannot sync while offline')
      return { success, _processedCount:  0, _failedCount:  0, _errors:  [] }
    }

    this.state.syncInProgress = true

    try {
      const result = await this.queueManager.processQueue()
      
      this.updateState()
      
      // Notify callbacks
      this.syncCallbacks.forEach(callback => {
        try {
          callback(result)
        } catch (error) {
          logger.error('[Offline Manager] Sync callback error, _error)
        }
      })

      // Show user feedback
      if (result.success) {
        if (result.processedCount > 0) {
          toast.success(`${result.processedCount}件のデータが正常に同期されました`)
        }
      } else {
        toast.error(`${result.failedCount}件のデータの同期に失敗しました`)
      }

      return result
    } finally {
      this.state.syncInProgress = false
    }
  }

  /**
   * Get current offline state
   */
  getState():  OfflineState {
    return { ...this.state }
  }

  /**
   * Check if error is network-related
   */
  private isNetworkError(error) => void): () => void {
    this.syncCallbacks.push(callback)
    
    return () => {
      const index = this.syncCallbacks.indexOf(callback)
      if (index > -1) {
        this.syncCallbacks.splice(index, 1)
      }
    }
  }

  /**
   * Clear all queued requests
   */
  clearQueue(): void {
    this.queueManager.clearQueue()
    this.updateState()
    toast.info('待機中のデータを削除しました')
  }

  /**
   * Force connection quality check
   */
  async checkConnectionQuality(): Promise<OfflineState['connectionQuality']> {
    await this.networkMonitor['checkConnectionQuality']()
    this.state.connectionQuality = this.networkMonitor.getConnectionQuality()
    return this.state.connectionQuality
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    this.networkMonitor.destroy()
  }
}

// ============================================================================
// REACT HOOKS
// ============================================================================

/**
 * React hook for offline state management
 */
export function useOfflineManager() {
  const offlineManager = OfflineManager.getInstance()
  
  return {
    state: offlineManager.getState(),
    executeRequest: offlineManager.executeRequest.bind(offlineManager),
    syncQueue: offlineManager.syncQueuedRequests.bind(offlineManager),
    clearQueue: offlineManager.clearQueue.bind(offlineManager),
    onSync: offlineManager.onSync.bind(offlineManager)
  }
}

// Export singleton instance
export const offlineManager = OfflineManager.getInstance()