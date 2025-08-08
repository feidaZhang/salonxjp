/**
 * Dashboard Data Service - Production Optimized
 * Real-time Supabase integration with performance optimization
 * Perfect salon isolation via RLS with Japanese cultural compliance
 */

import { salonXClient, supabaseClient } from './supabase'
import { JAPANESE_TERMS, formatCustomerName } from '../utils/culturalCompliance'
import { RealtimeChannel } from '@supabase/supabase-js'
import AsyncStorage from '@react-native-async-storage/async-storage'

export interface SalonMetrics {
  todayRevenue: number
  appointmentCount: number
  completedAppointments: number
  newCustomers: number
  waitingCustomers: number
  activeStaff: number
  totalStaff: number
  nextAppointment?: {
    okyakusamaName: string
    serviceName: string
    scheduledTime: Date
    staffName: string
  }
  inventoryAlerts: number
  paymentsPending: number
}

export interface AppointmentNotification {
  id: string
  type: 'new_booking' | 'reminder' | 'check_in' | 'cancellation' | 'running_late'
  okyakusamaName: string
  serviceName: string
  scheduledTime: Date
  staffName: string
  message: string
  priority: 'low' | 'medium' | 'high'
  timestamp: Date
  acknowledged: boolean
}

export interface StaffMember {
  id: string
  name: string
  role: 'owner' | 'manager' | 'stylist' | 'assistant'
  status: 'available' | 'busy' | 'break' | 'offline'
  currentCustomer?: string
  nextAppointment?: Date
}

export interface ServiceCategory {
  id: string
  name: string
  services: SalonService[]
}

export interface SalonService {
  id: string
  name: string
  duration: number // minutes
  price: number
  category: string
  description?: string
}

export interface InventoryItem {
  id: string
  name: string
  category: string
  currentStock: number
  minimumStock: number
  unit: string
  lastRestocked: Date
  lowStock: boolean
}

/**
 * Production Dashboard Data Service with Supabase Integration
 * Real-time data with <100ms query performance target
 * Automatic RLS filtering ensures perfect salon isolation
 */
class DashboardDataService {
  private salonId: string | null = null
  private realtimeChannels: Map<string, RealtimeChannel> = new Map()
  private queryCache: Map<string, { data: any; timestamp: number; ttl: number }> = new Map()
  private listeners: Map<string, Function[]> = new Map()
  private performanceMetrics: Map<string, number[]> = new Map()

  constructor() {
    this.initializeSalonContext()
    this.setupRealtimeSubscriptions()
  }

  /**
   * Initialize salon context from authenticated user
   * RLS policies automatically filter all queries to this salon
   */
  private async initializeSalonContext(): Promise<void> {
    try {
      const { salon_id } = await salonXClient.getCurrentUser()
      this.salonId = salon_id

      if (!this.salonId) {
        throw new Error('No salon context found in user session')
      }

      console.log(`Dashboard initialized for salon: ${this.salonId}`)
    } catch (error) {
      console.error('Failed to initialize salon context:', error)
      throw error
    }
  }

  /**
   * Setup real-time Supabase subscriptions with automatic reconnection
   * Performance target: Updates appear within 1 second
   */
  private async setupRealtimeSubscriptions(): Promise<void> {
    if (!this.salonId) {
      await this.initializeSalonContext()
    }

    // Appointments subscription - critical for dashboard updates
    const appointmentsChannel = supabaseClient
      .channel(`dashboard-appointments-${this.salonId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'appointments'
        // RLS automatically filters to user's salon
      }, (payload) => {
        this.handleAppointmentUpdate(payload)
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'transactions'
      }, (payload) => {
        this.handleTransactionUpdate(payload)
      })
      .subscribe((status) => {
        console.log('Appointments channel status:', status)
        if (status === 'SUBSCRIBED') {
          this.emit('realtime_connected', { channel: 'appointments' })
        }
      })

    this.realtimeChannels.set('appointments', appointmentsChannel)

    // Staff status subscription for real-time staff updates
    const staffChannel = supabaseClient
      .channel(`dashboard-staff-${this.salonId}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'staff'
      }, (payload) => {
        this.handleStaffUpdate(payload)
      })
      .subscribe()

    this.realtimeChannels.set('staff', staffChannel)
  }

  /**
   * Get current salon metrics with caching and performance monitoring
   * Performance target: <100ms query response
   */
  async getSalonMetrics(): Promise<SalonMetrics> {
    const startTime = performance.now()
    const cacheKey = 'salon_metrics'
    
    // Check cache first (5-minute TTL)
    const cached = this.getCachedData(cacheKey, 5 * 60 * 1000)
    if (cached) {
      this.recordPerformance('getSalonMetrics', performance.now() - startTime)
      return cached
    }

    try {
      const today = new Date().toISOString().split('T')[0]
      
      // Parallel queries for optimal performance
      const [
        todayTransactions,
        todayAppointments,
        todayNewClients,
        waitingAppointments,
        staffData,
        nextAppointment,
        inventoryAlerts,
        pendingPayments
      ] = await Promise.all([
        // Today's revenue from completed transactions
        supabaseClient
          .from('transactions')
          .select('total_amount')
          .gte('created_at', `${today}T00:00:00`)
          .lt('created_at', `${today}T23:59:59`)
          .eq('payment_status', 'completed'),

        // Today's appointments with status
        supabaseClient
          .from('appointments')
          .select('status, created_at')
          .gte('scheduled_start', `${today}T00:00:00`)
          .lt('scheduled_start', `${today}T23:59:59`),

        // New clients registered today
        supabaseClient
          .from('clients')
          .select('id')
          .gte('created_at', `${today}T00:00:00`)
          .lt('created_at', `${today}T23:59:59`),

        // Appointments with 'confirmed' status (waiting customers)
        supabaseClient
          .from('appointments')
          .select('id')
          .eq('status', 'confirmed')
          .gte('scheduled_start', new Date().toISOString()),

        // Staff count and status
        supabaseClient
          .from('staff')
          .select('id, is_active')
          .eq('is_active', true),

        // Next appointment with client and staff details
        supabaseClient
          .from('appointments')
          .select(`
            scheduled_start,
            clients (family_name, given_name),
            staff (name),
            services (name)
          `)
          .gte('scheduled_start', new Date().toISOString())
          .order('scheduled_start', { ascending: true })
          .limit(1),

        // Low stock inventory items
        supabaseClient
          .rpc('get_low_stock_count'),

        // Pending payments count
        supabaseClient
          .from('transactions')
          .select('id')
          .eq('payment_status', 'pending')
      ])

      // Process results with Japanese formatting
      const todayRevenue = todayTransactions.data
        ?.reduce((sum, t) => sum + t.total_amount, 0) || 0

      const appointmentCount = todayAppointments.data?.length || 0
      const completedAppointments = todayAppointments.data
        ?.filter(a => a.status === 'completed').length || 0

      const newCustomers = todayNewClients.data?.length || 0
      const waitingCustomers = waitingAppointments.data?.length || 0
      
      const totalStaff = staffData.data?.length || 0
      const activeStaff = staffData.data?.filter(s => s.is_active).length || 0

      // Format next appointment with Japanese cultural compliance
      let nextAppointmentData = undefined
      if (nextAppointment.data && nextAppointment.data.length > 0) {
        const next = nextAppointment.data[0]
        if (next) {
          nextAppointmentData = {
            okyakusamaName: formatCustomerName(
              next.clients?.[0]?.family_name || '',
              next.clients?.[0]?.given_name || ''
            ),
            serviceName: next.services?.[0]?.name || 'サービス未指定',
            scheduledTime: new Date(next.scheduled_start),
            staffName: `${next.staff?.[0]?.name || 'スタッフ'} スタイリスト`
          }
        }
      }

      const metrics: SalonMetrics = {
        todayRevenue,
        appointmentCount,
        completedAppointments,
        newCustomers,
        waitingCustomers,
        activeStaff,
        totalStaff,
        ...(nextAppointmentData && { nextAppointment: nextAppointmentData }),
        inventoryAlerts: inventoryAlerts.data || 0,
        paymentsPending: pendingPayments.data?.length || 0
      }

      // Cache the result
      this.setCachedData(cacheKey, metrics, 5 * 60 * 1000)
      
      const duration = performance.now() - startTime
      this.recordPerformance('getSalonMetrics', duration)
      
      // Log performance warning if over target
      if (duration > 100) {
        console.warn(`getSalonMetrics exceeded target: ${duration.toFixed(2)}ms`)
      }

      return metrics

    } catch (error) {
      console.error('Failed to fetch salon metrics:', error)
      
      // Return cached data if available, even if expired
      const staleCache = this.getCachedData(cacheKey, Infinity)
      if (staleCache) {
        console.log('Returning stale cached data due to error')
        return staleCache
      }
      
      throw new Error(JAPANESE_TERMS.networkError)
    }
  }

  /**
   * Cache management utilities
   * Optimized for tablet memory constraints
   */
  private getCachedData(key: string, maxAge: number): any | null {
    const cached = this.queryCache.get(key)
    if (!cached) return null
    
    const age = Date.now() - cached.timestamp
    if (age > maxAge) {
      this.queryCache.delete(key)
      return null
    }
    
    return cached.data
  }

  private setCachedData(key: string, data: any, ttl: number): void {
    // Prevent memory bloat - limit cache size
    if (this.queryCache.size > 20) {
      const oldestKey = Array.from(this.queryCache.keys())[0]
      if (oldestKey) {
        this.queryCache.delete(oldestKey)
      }
    }

    this.queryCache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    })
  }

  /**
   * Performance monitoring and metrics collection
   */
  private recordPerformance(operation: string, duration: number): void {
    if (!this.performanceMetrics.has(operation)) {
      this.performanceMetrics.set(operation, [])
    }
    
    const metrics = this.performanceMetrics.get(operation)!
    metrics.push(duration)
    
    // Keep only last 100 measurements
    if (metrics.length > 100) {
      metrics.shift()
    }
    
    // Log performance alerts
    const average = metrics.reduce((sum, val) => sum + val, 0) / metrics.length
    if (average > 200) { // 200ms threshold
      console.warn(`Performance alert: ${operation} average ${average.toFixed(2)}ms`)
    }
  }

  /**
   * Get performance metrics for monitoring
   */
  getPerformanceMetrics(): Record<string, { average: number; latest: number; count: number }> {
    const result: Record<string, { average: number; latest: number; count: number }> = {}
    
    this.performanceMetrics.forEach((values, operation) => {
      const average = values.reduce((sum, val) => sum + val, 0) / values.length
      const latest = values[values.length - 1] || 0
      
      result[operation] = {
        average: Math.round(average * 100) / 100,
        latest: Math.round(latest * 100) / 100,
        count: values.length
      }
    })
    
    return result
  }

  /**
   * Real-time event handlers
   */
  private handleAppointmentUpdate(payload: Record<string, any>): void {
    // Invalidate related caches
    this.queryCache.delete('salon_metrics')
    this.queryCache.delete('notifications')
    
    // Emit to subscribers
    this.emit('appointment_updated', payload)
    this.emit('metrics_updated', null) // Trigger metrics refresh
  }

  private handleTransactionUpdate(payload: Record<string, any>): void {
    // Revenue metrics need refresh
    this.queryCache.delete('salon_metrics')
    
    this.emit('transaction_updated', payload)
    this.emit('metrics_updated', null)
  }

  private handleStaffUpdate(payload: Record<string, any>): void {
    this.queryCache.delete('salon_metrics')
    this.queryCache.delete('staff_members')
    
    this.emit('staff_updated', payload)
  }

  /**
   * Get recent notifications with Japanese cultural compliance
   * Real-time updates via Supabase subscriptions
   */
  async getNotifications(): Promise<AppointmentNotification[]> {
    const startTime = performance.now()
    const cacheKey = 'notifications'
    
    // Check cache (30-second TTL for real-time feel)
    const cached = this.getCachedData(cacheKey, 30 * 1000)
    if (cached) {
      this.recordPerformance('getNotifications', performance.now() - startTime)
      return cached
    }

    try {
      const now = new Date()
      const tenMinutesFromNow = new Date(now.getTime() + 10 * 60 * 1000)
      
      // Get appointments that need notifications
      const { data: appointments, error } = await supabaseClient
        .from('appointments')
        .select(`
          id,
          scheduled_start,
          status,
          created_at,
          updated_at,
          clients (family_name, given_name),
          staff (name),
          services (name)
        `)
        .or(`
          and(status.eq.confirmed,scheduled_start.gte.${now.toISOString()},scheduled_start.lte.${tenMinutesFromNow.toISOString()}),
          and(status.eq.scheduled,created_at.gte.${new Date(now.getTime() - 30 * 60 * 1000).toISOString()}),
          status.eq.no_show
        `)
        .order('scheduled_start', { ascending: true })
        .limit(10)

      if (error) throw error

      const notifications: AppointmentNotification[] = []

      // Process appointments into notifications
      appointments?.forEach(apt => {
        const okyakusamaName = formatCustomerName(
          apt.clients[0]?.family_name || '',
          apt.clients[0]?.given_name || ''
        )
        const serviceName = apt.services[0]?.name || 'サービス未指定'
        const staffName = `${apt.staff[0]?.name || 'スタッフ'} スタイリスト`
        const scheduledTime = new Date(apt.scheduled_start)
        const minutesUntil = Math.floor((scheduledTime.getTime() - now.getTime()) / (1000 * 60))

        // Generate notification based on status and timing
        if (apt.status === 'confirmed' && minutesUntil <= 10 && minutesUntil > 0) {
          // Upcoming appointment reminder
          notifications.push({
            id: `reminder-${apt.id}`,
            type: 'reminder',
            okyakusamaName,
            serviceName,
            scheduledTime,
            staffName,
            message: `${minutesUntil}分後に予約開始予定です。準備をお願いします。`,
            priority: minutesUntil <= 5 ? 'high' : 'medium',
            timestamp: new Date(),
            acknowledged: false
          })
        } else if (apt.status === 'scheduled') {
          // New booking (created in last 30 minutes)
          const createdMinutesAgo = Math.floor((now.getTime() - new Date(apt.created_at).getTime()) / (1000 * 60))
          if (createdMinutesAgo <= 30) {
            notifications.push({
              id: `new-booking-${apt.id}`,
              type: 'new_booking',
              okyakusamaName,
              serviceName,
              scheduledTime,
              staffName,
              message: '新しい予約が入りました。',
              priority: 'medium',
              timestamp: new Date(apt.created_at),
              acknowledged: false
            })
          }
        } else if (apt.status === 'no_show') {
          // No-show notification
          notifications.push({
            id: `no-show-${apt.id}`,
            type: 'cancellation',
            okyakusamaName,
            serviceName,
            scheduledTime,
            staffName,
            message: `${JAPANESE_TERMS.customer}が来店されませんでした。`,
            priority: 'high',
            timestamp: new Date(),
            acknowledged: false
          })
        }
      })

      // Get walk-in お客様 (appointments created and started within 15 minutes)
      const { data: walkIns } = await supabaseClient
        .from('appointments')
        .select(`
          id,
          scheduled_start,
          actual_start,
          clients (family_name, given_name),
          staff (name),
          services (name)
        `)
        .eq('status', 'in_progress')
        .gte('created_at', new Date(now.getTime() - 15 * 60 * 1000).toISOString())
        .not('actual_start', 'is', null)

      walkIns?.forEach(apt => {
        const okyakusamaName = formatCustomerName(
          apt.clients[0]?.family_name || '',
          apt.clients[0]?.given_name || ''
        )
        const serviceName = apt.services[0]?.name || 'サービス未指定'
        const staffName = `${apt.staff[0]?.name || 'スタッフ'} スタイリスト`

        notifications.push({
          id: `checkin-${apt.id}`,
          type: 'check_in',
          customerName,
          serviceName,
          scheduledTime: new Date(apt.actual_start),
          staffName,
          message: `${JAPANESE_TERMS.customer}が来店されました。`,
          priority: 'medium',
          timestamp: new Date(apt.actual_start),
          acknowledged: false
        })
      })

      // Sort by priority and timestamp
      notifications.sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 }
        const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority]
        if (priorityDiff !== 0) return priorityDiff
        
        return b.timestamp.getTime() - a.timestamp.getTime()
      })

      // Cache and return
      this.setCachedData(cacheKey, notifications, 30 * 1000)
      this.recordPerformance('getNotifications', performance.now() - startTime)
      
      return notifications

    } catch (error) {
      console.error('Failed to fetch notifications:', error)
      
      // Return stale cache if available
      const staleCache = this.getCachedData(cacheKey, Infinity)
      if (staleCache) {
        return staleCache
      }
      
      // Return empty array rather than throwing
      return []
    }
  }

  /**
   * Get staff status with real-time availability tracking
   */
  async getStaffMembers(): Promise<StaffMember[]> {
    const startTime = performance.now()
    const cacheKey = 'staff_members'
    
    // Check cache (2-minute TTL)
    const cached = this.getCachedData(cacheKey, 2 * 60 * 1000)
    if (cached) {
      this.recordPerformance('getStaffMembers', performance.now() - startTime)
      return cached
    }

    try {
      const now = new Date()
      
      // Get staff with current appointment status
      const { data: staff, error } = await supabaseClient
        .from('staff')
        .select(`
          id,
          name,
          role,
          is_active
        `)
        .eq('is_active', true)
        .order('name')

      if (error) throw error

      // Get current appointments for each staff member
      const staffIds = staff?.map(s => s.id) || []
      const { data: currentAppointments } = await supabaseClient
        .from('appointments')
        .select(`
          staff_id,
          scheduled_start,
          scheduled_end,
          actual_start,
          status,
          clients (family_name, given_name)
        `)
        .in('staff_id', staffIds)
        .in('status', ['confirmed', 'in_progress'])
        .gte('scheduled_end', now.toISOString())
        .order('scheduled_start')

      // Get next appointments for each staff member
      const { data: nextAppointments } = await supabaseClient
        .from('appointments')
        .select(`
          staff_id,
          scheduled_start,
          clients (family_name, given_name)
        `)
        .in('staff_id', staffIds)
        .eq('status', 'scheduled')
        .gte('scheduled_start', now.toISOString())
        .order('scheduled_start')

      // Map staff members with their status
      const staffMembers: StaffMember[] = staff?.map(staffMember => {
        // Find current appointment (in progress or should have started)
        const currentAppt = currentAppointments?.find(apt => 
          apt.staff_id === staffMember.id && 
          (apt.status === 'in_progress' || 
           (apt.status === 'confirmed' && new Date(apt.scheduled_start) <= now))
        )

        // Find next scheduled appointment
        const nextAppt = nextAppointments?.find(apt => 
          apt.staff_id === staffMember.id
        )

        // Determine status
        let status: StaffMember['status'] = 'available'
        let currentCustomer: string | undefined

        if (currentAppt) {
          status = 'busy'
          currentCustomer = formatCustomerName(
            currentAppt.clients[0]?.family_name || '',
            currentAppt.clients[0]?.given_name || ''
          )
        } else {
          // Check if staff should be on break (no appointments for 30+ minutes)
          const hasUpcomingAppt = nextAppt && 
            new Date(nextAppt.scheduled_start).getTime() - now.getTime() > 30 * 60 * 1000
          
          if (!nextAppt || hasUpcomingAppt) {
            // Could be on break - this would be updated via real-time staff status updates
            // For now, default to available
            status = 'available'
          }
        }

        return {
          id: staffMember.id,
          name: staffMember.name,
          role: staffMember.role,
          status,
          ...(currentCustomer && { currentCustomer }),
          ...(nextAppt && { nextAppointment: new Date(nextAppt.scheduled_start) })
        }
      }) || []

      // Cache and return
      this.setCachedData(cacheKey, staffMembers, 2 * 60 * 1000)
      this.recordPerformance('getStaffMembers', performance.now() - startTime)
      
      return staffMembers

    } catch (error) {
      console.error('Failed to fetch staff members:', error)
      
      // Return stale cache if available
      const staleCache = this.getCachedData(cacheKey, Infinity)
      if (staleCache) {
        return staleCache
      }
      
      // Return empty array rather than throwing
      return []
    }
  }

  /**
   * Get available services grouped by category
   */
  async getServices(): Promise<ServiceCategory[]> {
    const startTime = performance.now()
    const cacheKey = 'services'
    
    // Check cache (10-minute TTL - services don't change often)
    const cached = this.getCachedData(cacheKey, 10 * 60 * 1000)
    if (cached) {
      this.recordPerformance('getServices', performance.now() - startTime)
      return cached
    }

    try {
      const { data: services, error } = await supabaseClient
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('category')
        .order('name')

      if (error) throw error

      // Group services by category
      const categoryMap = new Map<string, SalonService[]>()
      
      services?.forEach(service => {
        const salonService: SalonService = {
          id: service.id,
          name: service.name,
          duration: service.duration_minutes,
          price: service.price,
          category: service.category,
          description: service.description
        }

        if (!categoryMap.has(service.category)) {
          categoryMap.set(service.category, [])
        }
        categoryMap.get(service.category)!.push(salonService)
      })

      // Convert to ServiceCategory array
      const serviceCategories: ServiceCategory[] = Array.from(categoryMap.entries()).map(
        ([categoryName, categoryServices]) => ({
          id: `cat-${categoryName.toLowerCase().replace(/\s+/g, '-')}`,
          name: categoryName,
          services: categoryServices
        })
      )

      // Cache and return
      this.setCachedData(cacheKey, serviceCategories, 10 * 60 * 1000)
      this.recordPerformance('getServices', performance.now() - startTime)
      
      return serviceCategories

    } catch (error) {
      console.error('Failed to fetch services:', error)
      
      // Return stale cache if available
      const staleCache = this.getCachedData(cacheKey, Infinity)
      if (staleCache) {
        return staleCache
      }
      
      // Return empty array rather than throwing
      return []
    }
  }

  /**
   * Get inventory status with low-stock alerts
   */
  async getInventoryItems(): Promise<InventoryItem[]> {
    const startTime = performance.now()
    const cacheKey = 'inventory_items'
    
    // Check cache (5-minute TTL)
    const cached = this.getCachedData(cacheKey, 5 * 60 * 1000)
    if (cached) {
      this.recordPerformance('getInventoryItems', performance.now() - startTime)
      return cached
    }

    try {
      const { data: inventory, error } = await supabaseClient
        .from('inventory')
        .select('*')
        .order('category')
        .order('name')

      if (error) throw error

      const inventoryItems: InventoryItem[] = inventory?.map(item => ({
        id: item.id,
        name: item.name,
        category: item.category,
        currentStock: item.current_stock,
        minimumStock: item.minimum_stock,
        unit: item.unit,
        lastRestocked: new Date(item.last_restocked),
        lowStock: item.current_stock <= item.minimum_stock
      })) || []

      // Cache and return
      this.setCachedData(cacheKey, inventoryItems, 5 * 60 * 1000)
      this.recordPerformance('getInventoryItems', performance.now() - startTime)
      
      return inventoryItems

    } catch (error) {
      console.error('Failed to fetch inventory items:', error)
      
      // Return stale cache if available
      const staleCache = this.getCachedData(cacheKey, Infinity)
      if (staleCache) {
        return staleCache
      }
      
      // Return empty array rather than throwing
      return []
    }
  }

  /**
   * Subscribe to real-time updates
   * Events: 'metrics_updated', 'notification_received', 'staff_updated', 'appointment_updated', 'transaction_updated'
   */
  subscribe(event: string, callback: Function): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }
    this.listeners.get(event)!.push(callback)

    // Return unsubscribe function
    return () => {
      const callbacks = this.listeners.get(event)
      if (callbacks) {
        const index = callbacks.indexOf(callback)
        if (index > -1) {
          callbacks.splice(index, 1)
        }
      }
    }
  }

  /**
   * Emit event to subscribers
   */
  private emit(event: string, data: any): void {
    const callbacks = this.listeners.get(event)
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(data)
        } catch (error) {
          console.error(`Error in event callback for ${event}:`, error)
        }
      })
    }
  }

  /**
   * Action methods - Production implementations
   */
  async acknowledgeNotification(notificationId: string): Promise<boolean> {
    try {
      // Store acknowledgment in local storage for UI purposes
      const acknowledged = await AsyncStorage.getItem('acknowledged_notifications')
      const acknowledgedList = acknowledged ? JSON.parse(acknowledged) : []
      
      if (!acknowledgedList.includes(notificationId)) {
        acknowledgedList.push(notificationId)
        await AsyncStorage.setItem('acknowledged_notifications', JSON.stringify(acknowledgedList))
      }
      
      // Emit update to refresh UI
      this.emit('notification_acknowledged', { notificationId })
      return true
      
    } catch (error) {
      console.error('Failed to acknowledge notification:', error)
      return false
    }
  }

  async updateStaffStatus(staffId: string, status: StaffMember['status']): Promise<boolean> {
    try {
      // Update staff status in Supabase
      const { error } = await supabaseClient
        .from('staff')
        .update({ 
          status: status,
          updated_at: new Date().toISOString()
        })
        .eq('id', staffId)

      if (error) throw error

      // Clear staff cache to force refresh
      this.queryCache.delete('staff_members')
      
      // Emit real-time update
      this.emit('staff_status_changed', { 
        staffId, 
        newStatus: status, 
        timestamp: new Date() 
      })
      
      return true
      
    } catch (error) {
      console.error(`Failed to update staff ${staffId} status:`, error)
      return false
    }
  }

  /**
   * Offline support methods
   */
  async getOfflineData(): Promise<any> {
    try {
      const offlineData = await AsyncStorage.getItem('dashboard_offline_data')
      return offlineData ? JSON.parse(offlineData) : null
    } catch (error) {
      console.error('Failed to get offline data:', error)
      return null
    }
  }

  async saveOfflineData(data: Record<string, any>): Promise<void> {
    try {
      await AsyncStorage.setItem('dashboard_offline_data', JSON.stringify({
        ...data,
        timestamp: new Date().toISOString()
      }))
    } catch (error) {
      console.error('Failed to save offline data:', error)
    }
  }

  /**
   * Cleanup methods for memory management
   */
  async cleanup(): Promise<void> {
    console.log('Cleaning up dashboard data service...')
    
    // Unsubscribe from all real-time channels
    this.realtimeChannels.forEach((channel, name) => {
      console.log(`Unsubscribing from channel: ${name}`)
      supabaseClient.removeChannel(channel)
    })
    this.realtimeChannels.clear()
    
    // Clear all listeners
    this.listeners.clear()
    
    // Clear caches
    this.queryCache.clear()
    this.performanceMetrics.clear()
    
    console.log('Dashboard data service cleanup complete')
  }

  /**
   * Health check for monitoring
   */
  async healthCheck(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy'
    checks: Record<string, boolean>
    performance: Record<string, number>
  }> {
    const checks: Record<string, boolean> = {}
    
    try {
      // Test database connection
      const { error: dbError } = await supabaseClient
        .from('salons')
        .select('id')
        .limit(1)
      checks['database'] = !dbError
      
      // Test authentication
      const { data: { user } } = await supabaseClient.auth.getUser()
      checks['authentication'] = !!user
      
      // Check real-time connections
      checks['realtime'] = this.realtimeChannels.size > 0
      
      // Get performance metrics
      const performanceData = this.getPerformanceMetrics()
      
      const healthy = Object.values(checks).every(check => check)
      const degraded = Object.values(checks).some(check => !check)
      
      return {
        status: healthy ? 'healthy' : degraded ? 'degraded' : 'unhealthy',
        checks,
        performance: Object.fromEntries(
          Object.entries(performanceData).map(([key, value]) => [key, value.average])
        )
      }
      
    } catch (error) {
      console.error('Health check failed:', error)
      return {
        status: 'unhealthy',
        checks: { error: false },
        performance: {}
      }
    }
  }
}

// Singleton instance - automatically detects salon from authentication
let dataServiceInstance: DashboardDataService | null = null

/**
 * Get the dashboard data service singleton
 * Automatically detects salon context from authenticated user
 */
export const getDashboardDataService = (): DashboardDataService => {
  if (!dataServiceInstance) {
    dataServiceInstance = new DashboardDataService()
  }
  return dataServiceInstance
}

/**
 * Reset the data service instance (useful for testing or switching salons)
 */
export const resetDashboardDataService = (): void => {
  if (dataServiceInstance) {
    dataServiceInstance.cleanup()
    dataServiceInstance = null
  }
}

/**
 * Performance monitoring utilities
 */
export const getDashboardPerformanceMetrics = () => {
  const service = getDashboardDataService()
  return service.getPerformanceMetrics()
}

/**
 * Health check for system monitoring
 */
export const getDashboardHealth = async () => {
  const service = getDashboardDataService()
  return service.healthCheck()
}

// Export the service class for testing
export { DashboardDataService }

// Default export for backward compatibility
export default getDashboardDataService