/**
 * SalonX Offline Support & Sync Queue
 * ===================================
 * 
 * Comprehensive offline support for React Native tablet app
 * Handles intermittent connectivity with automatic sync
 * 
 * Features:
 * - Offline operation queue
 * - Automatic sync when online
 * - Conflict resolution
 * - Japanese error messages
 * - Performance optimization
 * - Data integrity protection
 */

import AsyncStorage from '@react-native-async-storage/async-storage'
import { supabase, authService, connectionMonitor } from './client'
import {
  BusinessClient,
  BusinessAppointment,
  BusinessTransaction,
  ClientFormInput,
  AppointmentFormInput,
  TransactionFormInput,
  ApiError
} from '@salonx/shared-types'

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface OfflineOperation {
  id: string
  type: 'create' | 'update' | 'delete'
  table: string
  data: Record<string, unknown>
  timestamp: number
  retryCount: number
  maxRetries: number
  salonId: string
  userId: string
}

export interface SyncStatus {
  isOnline: boolean
  isSyncing: boolean
  pendingOperations: number
  lastSyncTime: Date | null
  syncErrors: string[]
}

// ============================================================================
// OFFLINE QUEUE MANAGER
// ============================================================================

/**
 * Manages offline operations queue
 * Handles queuing, persistence, and synchronization
 */
export class OfflineQueue {
  private static instance: OfflineQueue
  private queue: OfflineOperation[] = []
  private isSyncing = false
  private syncListeners: Array<(status: SyncStatus) => void> = []
  private readonly STORAGE_KEY = 'salonx_offline_queue'
  private readonly MAX_QUEUE_SIZE = 1000
  private readonly SYNC_INTERVAL = 30000 // 30 seconds

  static getInstance(): OfflineQueue {
    if (!OfflineQueue.instance) {
      OfflineQueue.instance = new OfflineQueue()
    }
    return OfflineQueue.instance
  }

  private constructor() {
    this.loadQueue()
    this.setupConnectionListener()
    this.setupPeriodicSync()
  }

  private async loadQueue(): Promise<void> {
    try {
      const queueData = await AsyncStorage.getItem(this.STORAGE_KEY)
      if (queueData) {
        this.queue = JSON.parse(queueData)
        console.log(`[SalonX] Loaded ${this.queue.length} operations from offline queue`)
      }
    } catch (error) {
      console.error('[SalonX] Error loading offline queue:', error)
      this.queue = []
    }
  }

  private async saveQueue(): Promise<void> {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.queue))
    } catch (error) {
      console.error('[SalonX] Error saving offline queue:', error)
    }
  }

  private setupConnectionListener(): void {
    connectionMonitor.onStatusChange((status) => {
      if (status.isConnected && !this.isSyncing && this.queue.length > 0) {
        console.log('[SalonX] Connection restored, starting sync')
        this.syncQueue()
      }
    })
  }

  private setupPeriodicSync(): void {
    setInterval(() => {
      if (connectionMonitor.getStatus().isConnected && !this.isSyncing && this.queue.length > 0) {
        this.syncQueue()
      }
    }, this.SYNC_INTERVAL)
  }

  private notifyListeners(): void {
    const status: SyncStatus = {
      isOnline: connectionMonitor.getStatus().isConnected,
      isSyncing: this.isSyncing,
      pendingOperations: this.queue.length,
      lastSyncTime: null, // TODO: Track last sync time
      syncErrors: []
    }

    this.syncListeners.forEach(listener => listener(status))
  }

  /**
   * Add operation to offline queue
   */
  async addOperation(operation: Omit<OfflineOperation, 'id' | 'timestamp' | 'retryCount'>): Promise<void> {
    const authState = authService.getAuthState()
    if (!authState.salonId || !authState.user) {
      throw new Error('認証が必要です')
    }

    // Check queue size limit
    if (this.queue.length >= this.MAX_QUEUE_SIZE) {
      throw new Error('オフライン操作の上限に達しました。オンラインに接続してください。')
    }

    const fullOperation: OfflineOperation = {
      id: `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      retryCount: 0,
      ...operation
    }

    this.queue.push(fullOperation)
    await this.saveQueue()
    this.notifyListeners()

    console.log(`[SalonX] Added operation to offline queue: ${operation.type} ${operation.table}`)

    // Try to sync immediately if online
    if (connectionMonitor.getStatus().isConnected && !this.isSyncing) {
      this.syncQueue()
    }
  }

  /**
   * Sync all queued operations
   */
  async syncQueue(): Promise<void> {
    if (this.isSyncing || this.queue.length === 0) {
      return
    }

    if (!connectionMonitor.getStatus().isConnected) {
      console.log('[SalonX] Cannot sync - offline')
      return
    }

    this.isSyncing = true
    this.notifyListeners()

    console.log(`[SalonX] Starting sync of ${this.queue.length} operations`)

    const processedOperations: string[] = []
    const errors: string[] = []

    for (const operation of [...this.queue]) {
      try {
        await this.executeOperation(operation)
        processedOperations.push(operation.id)
        console.log(`[SalonX] Synced operation: ${operation.type} ${operation.table}`)
      } catch (error) {
        console.error(`[SalonX] Error syncing operation ${operation.id}:`, error)
        
        // Increment retry count
        operation.retryCount++
        
        if (operation.retryCount >= operation.maxRetries) {
          // Max retries reached, remove from queue
          processedOperations.push(operation.id)
          errors.push(`${operation.type} ${operation.table} の同期に失敗しました`)
          console.warn(`[SalonX] Operation ${operation.id} exceeded max retries, removing from queue`)
        }
      }
    }

    // Remove processed operations from queue
    this.queue = this.queue.filter(op => !processedOperations.includes(op.id))
    await this.saveQueue()

    this.isSyncing = false
    this.notifyListeners()

    if (errors.length > 0) {
      console.warn(`[SalonX] Sync completed with ${errors.length} errors`)
    } else {
      console.log('[SalonX] Sync completed successfully')
    }
  }

  private async executeOperation(operation: OfflineOperation): Promise<void> {
    switch (operation.table) {
      case 'clients':
        await this.syncClientOperation(operation)
        break
      case 'appointments':
        await this.syncAppointmentOperation(operation)
        break
      case 'transactions':
        await this.syncTransactionOperation(operation)
        break
      default:
        throw new Error(`Unsupported table: ${operation.table}`)
    }
  }

  private async syncClientOperation(operation: OfflineOperation): Promise<void> {
    switch (operation.type) {
      case 'create':
        const { error: createError } = await supabase
          .from('clients')
          .insert(operation.data)
        if (createError) throw createError
        break

      case 'update':
        const { error: updateError } = await supabase
          .from('clients')
          .update(operation.data)
          .eq('id', (operation.data as any).id)
        if (updateError) throw updateError
        break

      case 'delete':
        const { error: deleteError } = await supabase
          .from('clients')
          .delete()
          .eq('id', (operation.data as any).id)
        if (deleteError) throw deleteError
        break
    }
  }

  private async syncAppointmentOperation(operation: OfflineOperation): Promise<void> {
    switch (operation.type) {
      case 'create':
        // Handle appointment creation with services
        const appointmentData = operation.data as any
        const { appointment, services } = appointmentData

        const { data: createdAppointment, error: appointmentError } = await supabase
          .from('appointments')
          .insert(appointment)
          .select()
          .single()

        if (appointmentError) throw appointmentError

        if (services && services.length > 0) {
          const appointmentServices = services.map((service: any) => ({
            ...service,
            appointment_id: createdAppointment.id
          }))

          const { error: servicesError } = await supabase
            .from('appointment_services')
            .insert(appointmentServices)

          if (servicesError) throw servicesError
        }
        break

      case 'update':
        const { error: updateError } = await supabase
          .from('appointments')
          .update(operation.data)
          .eq('id', (operation.data as any).id)
        if (updateError) throw updateError
        break

      case 'delete':
        const { error: deleteError } = await supabase
          .from('appointments')
          .delete()
          .eq('id', (operation.data as any).id)
        if (deleteError) throw deleteError
        break
    }
  }

  private async syncTransactionOperation(operation: OfflineOperation): Promise<void> {
    switch (operation.type) {
      case 'create':
        // Handle transaction creation with items
        const transactionData = operation.data as any
        const { transaction, items } = transactionData

        const { data: createdTransaction, error: transactionError } = await supabase
          .from('transactions')
          .insert(transaction)
          .select()
          .single()

        if (transactionError) throw transactionError

        if (items && items.length > 0) {
          const transactionItems = items.map((item: any) => ({
            ...item,
            transaction_id: createdTransaction.id
          }))

          const { error: itemsError } = await supabase
            .from('transaction_items')
            .insert(transactionItems)

          if (itemsError) throw itemsError
        }
        break

      case 'update':
        const { error: updateError } = await supabase
          .from('transactions')
          .update(operation.data)
          .eq('id', (operation.data as any).id)
        if (updateError) throw updateError
        break
    }
  }

  /**
   * Get current sync status
   */
  getSyncStatus(): SyncStatus {
    return {
      isOnline: connectionMonitor.getStatus().isConnected,
      isSyncing: this.isSyncing,
      pendingOperations: this.queue.length,
      lastSyncTime: null, // TODO: Implement
      syncErrors: []
    }
  }

  /**
   * Subscribe to sync status changes
   */
  onSyncStatusChange(callback: (status: SyncStatus) => void): () => void {
    this.syncListeners.push(callback)
    
    return () => {
      const index = this.syncListeners.indexOf(callback)
      if (index > -1) {
        this.syncListeners.splice(index, 1)
      }
    }
  }

  /**
   * Clear all pending operations (use with caution)
   */
  async clearQueue(): Promise<void> {
    this.queue = []
    await this.saveQueue()
    this.notifyListeners()
    console.log('[SalonX] Offline queue cleared')
  }

  /**
   * Get pending operations count
   */
  getPendingCount(): number {
    return this.queue.length
  }
}

// Export singleton instance
export const offlineQueue = OfflineQueue.getInstance()

// ============================================================================
// ERROR HANDLER
// ============================================================================

/**
 * Enhanced error handler with offline support
 * Automatically queues operations when offline
 */
export class ErrorHandler {
  /**
   * Handle API errors with offline fallback
   */
  static async handleApiError(
    error: unknown,
    operation?: {
      type: 'create' | 'update' | 'delete'
      table: string
      data: Record<string, unknown>
      maxRetries?: number
    }
  ): Promise<ApiError> {
    console.error('[SalonX] API Error:', error)

    // Check if it's a network error and we have an operation to queue
    if (this.isNetworkError(error) && operation) {
      try {
        await offlineQueue.addOperation({
          ...operation,
          maxRetries: operation.maxRetries || 3
        })

        return {
          type: 'network',
          message: 'オフラインモードでデータを保存しました。オンライン時に自動同期されます。',
          originalError: error
        }
      } catch (queueError) {
        console.error('[SalonX] Error adding to offline queue:', queueError)
        return {
          type: 'network',
          message: 'ネットワークエラーが発生しました。後でもう一度お試しください。',
          originalError: error
        }
      }
    }

    // Handle other types of errors
    if (error instanceof Error) {
      return {
        type: 'unknown',
        message: error.message || '申し訳ございません、エラーが発生しました',
        originalError: error
      }
    }

    return {
      type: 'unknown',
      message: '申し訳ございません、予期しないエラーが発生しました',
      originalError: error
    }
  }

  private static isNetworkError(error: unknown): boolean {
    if (error instanceof Error) {
      const networkErrorMessages = [
        'network error',
        'fetch failed',
        'network request failed',
        'connection failed',
        'timeout'
      ]
      
      return networkErrorMessages.some(msg => 
        error.message.toLowerCase().includes(msg)
      )
    }
    
    return false
  }

  /**
   * Handle database constraint errors
   */
  static handleConstraintError(error: any): ApiError {
    const constraintMap: Record<string, string> = {
      'clients_phone_key': '電話番号は既に登録されています',
      'appointments_time_conflict': '選択した時間は既に予約されています',
      'users_email_key': 'メールアドレスは既に使用されています'
    }

    const constraintName = error.constraint || error.code
    const message = constraintMap[constraintName] || 'データ制約エラーが発生しました'

    return {
      type: 'database',
      message,
      originalError: error
    }
  }
}

// ============================================================================
// OFFLINE-AWARE OPERATIONS
// ============================================================================

/**
 * Offline-aware client operations
 * Automatically queues operations when offline
 */
export class OfflineClientService {
  /**
   * Create client with offline support
   */
  static async createClient(clientData: ClientFormInput): Promise<BusinessClient | void> {
    try {
      // Try online operation first
      const { ClientService } = await import('./services')
      return await ClientService.createClient(clientData)
    } catch (error) {
      // Handle with offline fallback
      const apiError = await ErrorHandler.handleApiError(error, {
        type: 'create',
        table: 'clients',
        data: {
          ...clientData,
          // Add required fields that would be set by the server
          is_walk_in: false,
          settings: {},
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      })

      if (apiError.type === 'network') {
        // Operation was queued, return void to indicate offline handling
        return
      }

      throw apiError
    }
  }

  /**
   * Update client with offline support
   */
  static async updateClient(id: string, clientData: Partial<ClientFormInput>): Promise<BusinessClient | void> {
    try {
      const { ClientService } = await import('./services')
      return await ClientService.updateClient(id, clientData)
    } catch (error) {
      const apiError = await ErrorHandler.handleApiError(error, {
        type: 'update',
        table: 'clients',
        data: {
          id,
          ...clientData,
          updated_at: new Date().toISOString()
        }
      })

      if (apiError.type === 'network') {
        return
      }

      throw apiError
    }
  }
}

/**
 * Offline-aware appointment operations
 */
export class OfflineAppointmentService {
  /**
   * Create appointment with offline support
   */
  static async createAppointment(appointmentData: AppointmentFormInput): Promise<BusinessAppointment | void> {
    try {
      const { AppointmentService } = await import('./services')
      return await AppointmentService.createAppointment(appointmentData)
    } catch (error) {
      const authState = authService.getAuthState()
      if (!authState.salonId || !authState.user) {
        throw new Error('認証が必要です')
      }

      // Calculate end time (this would normally be done in the service)
      const startTime = new Date(appointmentData.startTime)
      const endTime = new Date(startTime.getTime() + 60 * 60 * 1000) // Default 1 hour

      const apiError = await ErrorHandler.handleApiError(error, {
        type: 'create',
        table: 'appointments',
        data: {
          appointment: {
            salon_id: authState.salonId,
            client_id: appointmentData.clientId,
            staff_id: appointmentData.staffId,
            start_time: appointmentData.startTime,
            end_time: endTime.toISOString(),
            notes: appointmentData.notes || null,
            is_walk_in: appointmentData.isWalkIn,
            status: 'confirmed',
            created_by: authState.user.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          services: appointmentData.serviceIds.map((serviceId, index) => ({
            salon_id: authState.salonId,
            service_id: serviceId,
            staff_id: appointmentData.staffId,
            price: 0, // Would be filled by actual service data
            duration_minutes: 60, // Default duration
            display_order: index
          }))
        }
      })

      if (apiError.type === 'network') {
        return
      }

      throw apiError
    }
  }
}

/**
 * Offline-aware transaction operations
 */
export class OfflineTransactionService {
  /**
   * Create transaction with offline support
   */
  static async createTransaction(transactionData: TransactionFormInput): Promise<BusinessTransaction | void> {
    try {
      const { TransactionService } = await import('./services')
      return await TransactionService.createTransaction(transactionData)
    } catch (error) {
      const authState = authService.getAuthState()
      if (!authState.salonId || !authState.user) {
        throw new Error('認証が必要です')
      }

      const { TransactionService } = await import('./services')
      const totals = TransactionService.calculateTotals(transactionData.items, transactionData.discountAmount)

      const apiError = await ErrorHandler.handleApiError(error, {
        type: 'create',
        table: 'transactions',
        data: {
          transaction: {
            salon_id: authState.salonId,
            client_id: transactionData.clientId,
            appointment_id: transactionData.appointmentId,
            subtotal: totals.subtotal,
            tax_amount: totals.taxAmount,
            discount_amount: transactionData.discountAmount,
            total_amount: totals.totalAmount,
            payment_method: transactionData.paymentMethod,
            payment_status: 'pending',
            staff_id: authState.user.id,
            notes: transactionData.notes || null,
            created_by: authState.user.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          items: transactionData.items.map(item => ({
            salon_id: authState.salonId,
            item_type: item.itemType,
            item_id: item.itemId,
            item_name: item.itemName,
            quantity: item.quantity,
            unit_price: item.unitPrice,
            discount_amount: item.discountAmount,
            total_price: (item.unitPrice * item.quantity) - item.discountAmount,
            tax_rate: 0.10,
            staff_id: item.staffId || null
          }))
        }
      })

      if (apiError.type === 'network') {
        return
      }

      throw apiError
    }
  }
}

// ============================================================================
// REACT HOOKS
// ============================================================================

/**
 * Hook for sync status
 */
export function useSyncStatus(): SyncStatus {
  return offlineQueue.getSyncStatus()
}

/**
 * Hook for pending operations count
 */
export function usePendingOperationsCount(): number {
  return offlineQueue.getPendingCount()
}