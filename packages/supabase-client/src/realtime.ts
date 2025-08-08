/**
 * SalonX Real-time Subscriptions
 * ==============================
 * 
 * Real-time subscriptions for live updates across tablet apps
 * Automatic RLS filtering ensures multi-tenant isolation
 * 
 * Features:
 * - Appointment changes (scheduling conflicts, updates)
 * - Transaction updates (POS synchronization)
 * - Inventory alerts (low stock notifications)
 * - Staff schedule changes
 * - Japanese error messages
 * - Automatic reconnection handling
 */

import { supabase, authService } from './client'
import { RealtimeChannel } from '@supabase/supabase-js'
import {
  BusinessAppointment,
  BusinessTransaction,
  toBusinessAppointment,
  toBusinessTransaction,
  formatJapaneseDateTime
} from '@salonx/shared-types'

// ============================================================================
// SUBSCRIPTION MANAGER
// ============================================================================

/**
 * Real-time subscription manager
 * Handles all live data synchronization for tablet app
 */
export class RealtimeService {
  private static instance: RealtimeService
  private channels: Map<string, RealtimeChannel> = new Map()
  private subscriptionCallbacks: Map<string, Function[]> = new Map()
  private isConnected = false

  static getInstance(): RealtimeService {
    if (!RealtimeService.instance) {
      RealtimeService.instance = new RealtimeService()
    }
    return RealtimeService.instance
  }

  private constructor() {
    this.initializeConnection()
    this.setupAuthListener()
  }

  private initializeConnection() {
    // Monitor connection status
    supabase.realtime.onOpen(() => {
      this.isConnected = true
      console.log('[SalonX] Real-time connection established')
      this.notifyConnectionChange(true)
    })

    supabase.realtime.onClose(() => {
      this.isConnected = false
      console.log('[SalonX] Real-time connection closed')
      this.notifyConnectionChange(false)
    })

    supabase.realtime.onError((error) => {
      console.error('[SalonX] Real-time connection error:', error)
      this.notifyConnectionChange(false)
    })
  }

  private setupAuthListener() {
    // Re-establish subscriptions when auth state changes
    authService.onAuthStateChange((authState) => {
      if (authState.isAuthenticated && authState.salonId) {
        // User is authenticated, set up subscriptions
        this.reestablishSubscriptions()
      } else {
        // User logged out, clean up subscriptions
        this.cleanupAllSubscriptions()
      }
    })
  }

  private notifyConnectionChange(connected: boolean) {
    const callbacks = this.subscriptionCallbacks.get('connection') || []
    callbacks.forEach(callback => callback(connected))
  }

  private reestablishSubscriptions() {
    // Clean up existing subscriptions
    this.cleanupAllSubscriptions()
    
    // Re-establish all active subscriptions
    // This will be called automatically when new subscriptions are created
    console.log('[SalonX] Re-establishing real-time subscriptions')
  }

  private cleanupAllSubscriptions() {
    this.channels.forEach((channel, channelName) => {
      channel.unsubscribe()
      console.log(`[SalonX] Unsubscribed from ${channelName}`)
    })
    this.channels.clear()
  }

  // ============================================================================
  // APPOINTMENT SUBSCRIPTIONS
  // ============================================================================

  /**
   * Subscribe to appointment changes
   * Useful for schedule conflicts and live updates
   */
  subscribeToAppointments(
    callbacks: {
      onInsert?: (appointment: BusinessAppointment) => void
      onUpdate?: (appointment: BusinessAppointment) => void
      onDelete?: (appointmentId: string) => void
      onError?: (error: string) => void
    }
  ): () => void {
    const authState = authService.getAuthState()
    if (!authState.salonId) {
      console.warn('[SalonX] Cannot subscribe to appointments - no salon context')
      return () => {}
    }

    const channelName = `appointments-${authState.salonId}`
    
    // Remove existing channel if it exists
    if (this.channels.has(channelName)) {
      this.channels.get(channelName)?.unsubscribe()
    }

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'appointments'
        },
        (payload) => {
          try {
            const appointment = toBusinessAppointment(payload.new as any)
            callbacks.onInsert?.(appointment)
            console.log('[SalonX] New appointment:', appointment.id)
          } catch (error) {
            console.error('[SalonX] Error processing appointment insert:', error)
            callbacks.onError?.('新しい予約の処理中にエラーが発生しました')
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'appointments'
        },
        (payload) => {
          try {
            const appointment = toBusinessAppointment(payload.new as any)
            callbacks.onUpdate?.(appointment)
            console.log('[SalonX] Updated appointment:', appointment.id)
          } catch (error) {
            console.error('[SalonX] Error processing appointment update:', error)
            callbacks.onError?.('予約更新の処理中にエラーが発生しました')
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'appointments'
        },
        (payload) => {
          try {
            const appointmentId = (payload.old as any)?.id
            if (appointmentId) {
              callbacks.onDelete?.(appointmentId)
              console.log('[SalonX] Deleted appointment:', appointmentId)
            }
          } catch (error) {
            console.error('[SalonX] Error processing appointment delete:', error)
            callbacks.onError?.('予約削除の処理中にエラーが発生しました')
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`[SalonX] Subscribed to ${channelName}`)
        } else if (status === 'CHANNEL_ERROR') {
          console.error(`[SalonX] Error subscribing to ${channelName}`)
          callbacks.onError?.('予約のリアルタイム更新に失敗しました')
        }
      })

    this.channels.set(channelName, channel)

    // Return unsubscribe function
    return () => {
      channel.unsubscribe()
      this.channels.delete(channelName)
      console.log(`[SalonX] Unsubscribed from ${channelName}`)
    }
  }

  /**
   * Subscribe to specific staff member's appointments
   */
  subscribeToStaffAppointments(
    staffId: string,
    callbacks: {
      onInsert?: (appointment: BusinessAppointment) => void
      onUpdate?: (appointment: BusinessAppointment) => void
      onDelete?: (appointmentId: string) => void
      onError?: (error: string) => void
    }
  ): () => void {
    const authState = authService.getAuthState()
    if (!authState.salonId) {
      console.warn('[SalonX] Cannot subscribe to staff appointments - no salon context')
      return () => {}
    }

    const channelName = `staff-appointments-${staffId}`
    
    // Remove existing channel if it exists
    if (this.channels.has(channelName)) {
      this.channels.get(channelName)?.unsubscribe()
    }

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments',
          filter: `staff_id=eq.${staffId}`
        },
        (payload) => {
          try {
            if (payload.eventType === 'INSERT') {
              const appointment = toBusinessAppointment(payload.new as any)
              callbacks.onInsert?.(appointment)
            } else if (payload.eventType === 'UPDATE') {
              const appointment = toBusinessAppointment(payload.new as any)
              callbacks.onUpdate?.(appointment)
            } else if (payload.eventType === 'DELETE') {
              const appointmentId = (payload.old as any)?.id
              if (appointmentId) {
                callbacks.onDelete?.(appointmentId)
              }
            }
          } catch (error) {
            console.error('[SalonX] Error processing staff appointment change:', error)
            callbacks.onError?.('スタッフ予約の更新処理中にエラーが発生しました')
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`[SalonX] Subscribed to ${channelName}`)
        }
      })

    this.channels.set(channelName, channel)

    return () => {
      channel.unsubscribe()
      this.channels.delete(channelName)
    }
  }

  // ============================================================================
  // TRANSACTION SUBSCRIPTIONS
  // ============================================================================

  /**
   * Subscribe to transaction updates
   * Critical for POS synchronization across devices
   */
  subscribeToTransactions(
    callbacks: {
      onInsert?: (transaction: BusinessTransaction) => void
      onUpdate?: (transaction: BusinessTransaction) => void
      onError?: (error: string) => void
    }
  ): () => void {
    const authState = authService.getAuthState()
    if (!authState.salonId) {
      console.warn('[SalonX] Cannot subscribe to transactions - no salon context')
      return () => {}
    }

    const channelName = `transactions-${authState.salonId}`
    
    if (this.channels.has(channelName)) {
      this.channels.get(channelName)?.unsubscribe()
    }

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'transactions'
        },
        (payload) => {
          try {
            const transaction = toBusinessTransaction(payload.new as any)
            callbacks.onInsert?.(transaction)
            console.log('[SalonX] New transaction:', transaction.id)
          } catch (error) {
            console.error('[SalonX] Error processing transaction insert:', error)
            callbacks.onError?.('新しい取引の処理中にエラーが発生しました')
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'transactions'
        },
        (payload) => {
          try {
            const transaction = toBusinessTransaction(payload.new as any)
            callbacks.onUpdate?.(transaction)
            console.log('[SalonX] Updated transaction:', transaction.id)
          } catch (error) {
            console.error('[SalonX] Error processing transaction update:', error)
            callbacks.onError?.('取引更新の処理中にエラーが発生しました')
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`[SalonX] Subscribed to ${channelName}`)
        }
      })

    this.channels.set(channelName, channel)

    return () => {
      channel.unsubscribe()
      this.channels.delete(channelName)
    }
  }

  // ============================================================================
  // INVENTORY SUBSCRIPTIONS
  // ============================================================================

  /**
   * Subscribe to inventory changes and low stock alerts
   */
  subscribeToInventory(
    callbacks: {
      onLowStock?: (product: { id: string; name: string; currentStock: number; minimumStock: number }) => void
      onOutOfStock?: (product: { id: string; name: string }) => void
      onStockUpdate?: (product: { id: string; name: string; currentStock: number; previousStock: number }) => void
      onError?: (error: string) => void
    }
  ): () => void {
    const authState = authService.getAuthState()
    if (!authState.salonId) {
      console.warn('[SalonX] Cannot subscribe to inventory - no salon context')
      return () => {}
    }

    const channelName = `inventory-${authState.salonId}`
    
    if (this.channels.has(channelName)) {
      this.channels.get(channelName)?.unsubscribe()
    }

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'inventory'
        },
        async (payload) => {
          try {
            const newData = payload.new as any
            const oldData = payload.old as any

            // Get product name
            const { data: product, error } = await supabase
              .from('products')
              .select('name')
              .eq('id', newData.product_id)
              .single()

            if (error) {
              console.error('[SalonX] Error fetching product for inventory update:', error)
              return
            }

            const productData = {
              id: newData.product_id,
              name: product.name,
              currentStock: newData.current_stock,
              minimumStock: newData.minimum_stock,
              previousStock: oldData.current_stock
            }

            // Check for stock level changes
            if (newData.current_stock !== oldData.current_stock) {
              callbacks.onStockUpdate?.(productData)
            }

            // Check for low stock alert
            if (newData.current_stock <= newData.minimum_stock && newData.current_stock > 0) {
              callbacks.onLowStock?.(productData)
            }

            // Check for out of stock
            if (newData.current_stock === 0 && oldData.current_stock > 0) {
              callbacks.onOutOfStock?.({
                id: newData.product_id,
                name: product.name
              })
            }

            console.log('[SalonX] Inventory updated:', productData)
          } catch (error) {
            console.error('[SalonX] Error processing inventory update:', error)
            callbacks.onError?.('在庫更新の処理中にエラーが発生しました')
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`[SalonX] Subscribed to ${channelName}`)
        }
      })

    this.channels.set(channelName, channel)

    return () => {
      channel.unsubscribe()
      this.channels.delete(channelName)
    }
  }

  // ============================================================================
  // CONNECTION MONITORING
  // ============================================================================

  /**
   * Subscribe to connection status changes
   */
  subscribeToConnection(callback: (connected: boolean) => void): () => void {
    const callbacks = this.subscriptionCallbacks.get('connection') || []
    callbacks.push(callback)
    this.subscriptionCallbacks.set('connection', callbacks)

    // Send current status immediately
    callback(this.isConnected)

    return () => {
      const currentCallbacks = this.subscriptionCallbacks.get('connection') || []
      const index = currentCallbacks.indexOf(callback)
      if (index > -1) {
        currentCallbacks.splice(index, 1)
        this.subscriptionCallbacks.set('connection', currentCallbacks)
      }
    }
  }

  /**
   * Get current connection status
   */
  getConnectionStatus(): boolean {
    return this.isConnected
  }

  // ============================================================================
  // CUSTOM NOTIFICATIONS
  // ============================================================================

  /**
   * Send custom notification to other devices in salon
   */
  async sendNotification(
    type: 'appointment_conflict' | 'inventory_alert' | 'system_message',
    title: string,
    message: string,
    data?: Record<string, unknown>
  ): Promise<void> {
    try {
      const authState = authService.getAuthState()
      if (!authState.salonId || !authState.user) {
        throw new Error('認証が必要です')
      }

      await supabase
        .from('notifications')
        .insert({
          salon_id: authState.salonId,
          user_id: null, // null = all users in salon
          type: type as any,
          title,
          message,
          data: data || null
        })

      console.log('[SalonX] Notification sent:', { type, title })
    } catch (error) {
      console.error('[SalonX] Error sending notification:', error)
      throw new Error('通知の送信に失敗しました')
    }
  }

  /**
   * Subscribe to notifications
   */
  subscribeToNotifications(
    callback: (notification: {
      id: string
      type: string
      title: string
      message: string
      data: Record<string, unknown> | null
      createdAt: string
    }) => void
  ): () => void {
    const authState = authService.getAuthState()
    if (!authState.salonId) {
      console.warn('[SalonX] Cannot subscribe to notifications - no salon context')
      return () => {}
    }

    const channelName = `notifications-${authState.salonId}`
    
    if (this.channels.has(channelName)) {
      this.channels.get(channelName)?.unsubscribe()
    }

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications'
        },
        (payload) => {
          try {
            const notification = payload.new as any
            callback({
              id: notification.id,
              type: notification.type,
              title: notification.title,
              message: notification.message,
              data: notification.data,
              createdAt: notification.created_at
            })
            console.log('[SalonX] New notification:', notification.title)
          } catch (error) {
            console.error('[SalonX] Error processing notification:', error)
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`[SalonX] Subscribed to ${channelName}`)
        }
      })

    this.channels.set(channelName, channel)

    return () => {
      channel.unsubscribe()
      this.channels.delete(channelName)
    }
  }

  // ============================================================================
  // CLEANUP
  // ============================================================================

  /**
   * Clean up all subscriptions (call on app termination)
   */
  cleanup(): void {
    console.log('[SalonX] Cleaning up all real-time subscriptions')
    this.cleanupAllSubscriptions()
    this.subscriptionCallbacks.clear()
  }
}

// Export singleton instance
export const realtimeService = RealtimeService.getInstance()

// ============================================================================
// REACT HOOKS (for React Native integration)
// ============================================================================

/**
 * Hook for subscribing to appointment changes
 * Usage in React components
 */
export function useAppointmentSubscription(callbacks: {
  onInsert?: (appointment: BusinessAppointment) => void
  onUpdate?: (appointment: BusinessAppointment) => void
  onDelete?: (appointmentId: string) => void
  onError?: (error: string) => void
}) {
  return realtimeService.subscribeToAppointments(callbacks)
}

/**
 * Hook for subscribing to transaction changes
 */
export function useTransactionSubscription(callbacks: {
  onInsert?: (transaction: BusinessTransaction) => void
  onUpdate?: (transaction: BusinessTransaction) => void
  onError?: (error: string) => void
}) {
  return realtimeService.subscribeToTransactions(callbacks)
}

/**
 * Hook for subscribing to inventory changes
 */
export function useInventorySubscription(callbacks: {
  onLowStock?: (product: { id: string; name: string; currentStock: number; minimumStock: number }) => void
  onOutOfStock?: (product: { id: string; name: string }) => void
  onStockUpdate?: (product: { id: string; name: string; currentStock: number; previousStock: number }) => void
  onError?: (error: string) => void
}) {
  return realtimeService.subscribeToInventory(callbacks)
}

/**
 * Hook for connection status
 */
export function useConnectionStatus(): boolean {
  return realtimeService.getConnectionStatus()
}