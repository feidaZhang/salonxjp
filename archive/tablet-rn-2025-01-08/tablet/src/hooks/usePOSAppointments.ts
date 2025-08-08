/**
 * usePOSAppointments Hook
 * 
 * Specialized hook for POS appointment integration with real-time updates.
 * Handles active appointment loading, selection, and auto-population.
 * 
 * Features:
 * - Load only active/relevant appointments for POS
 * - Real-time updates for appointment status changes
 * - Auto-populate client, staff, and services from selected appointment
 * - Support walk-in transactions
 * - Performance optimized for tablet
 * - Japanese cultural compliance
 */

import { useState, useEffect, useCallback, useMemo } from 'react'
import { AppointmentService } from '../services/AppointmentService'
import { LoggingService } from '../services/LoggingService'
import { JAPANESE_TERMS, formatCustomerName } from '../utils/culturalCompliance'
import type { AppointmentForPOS } from '../components/pos/AppointmentIntegrationPanel'
import type { BusinessAppointment } from '@salonx/shared-types'

// ============================================
// TYPES & INTERFACES
// ============================================

interface POSCartItem {
  id: string
  name: string
  price: number
  quantity: number
  type: 'service' | 'product'
  serviceId?: string
  staffId?: string
  durationMinutes?: number
}

interface POSClientData {
  id: string
  salonId: string
  name: string
  nameKana?: string | null
  phone?: string | null
  email?: string | null
  displayName: string
  formalName: string
}

interface POSStaffData {
  id: string
  name: string
  role: string
}

interface UsePOSAppointmentsOptions {
  /** Auto-refresh interval in milliseconds */
  refreshInterval?: number
  
  /** Time window for active appointments (minutes before/after) */
  activeWindowBefore?: number
  activeWindowAfter?: number
}

interface UsePOSAppointmentsReturn {
  /** List of active appointments */
  appointments: AppointmentForPOS[]
  
  /** Currently selected appointment */
  selectedAppointment: AppointmentForPOS | null
  
  /** Loading state */
  loading: boolean
  
  /** Error state */
  error: string | null
  
  /** Refreshing state */
  refreshing: boolean
  
  /** Select an appointment */
  selectAppointment: (appointment: AppointmentForPOS) => void
  
  /** Clear appointment selection (for walk-ins) */
  clearAppointmentSelection: () => void
  
  /** Refresh appointments list */
  refreshAppointments: () => Promise<void>
  
  /** Get pre-populated cart items from selected appointment */
  getPrePopulatedCartItems: () => POSCartItem[]
  
  /** Get client data from selected appointment */
  getSelectedClient: () => POSClientData | null
  
  /** Get staff data from selected appointment */
  getSelectedStaff: () => POSStaffData | null
  
  /** Check if appointment is still valid/active */
  isAppointmentStillActive: (appointmentId: string) => boolean
}

// ============================================
// CONSTANTS
// ============================================

const DEFAULT_OPTIONS: Required<UsePOSAppointmentsOptions> = {
  refreshInterval: 30000, // 30 seconds
  activeWindowBefore: 30, // 30 minutes before appointment
  activeWindowAfter: 120  // 2 hours after appointment start
}

const POS_APPOINTMENT_TERMS = {
  loadingAppointments: '予約情報を読み込み中...',
  appointmentLoadError: '予約情報の取得に失敗しました',
  appointmentNotFound: '指定された予約が見つかりません',
  appointmentExpired: '予約の有効期限が切れました',
  noActiveAppointments: '現在進行中の予約はありません'
} as const

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Transform BusinessAppointment to AppointmentForPOS
 */
function transformToAppointmentForPOS(appointment: BusinessAppointment): AppointmentForPOS {
  const now = new Date()
  const minutesUntilStart = (appointment.startTime.getTime() - now.getTime()) / (1000 * 60)
  const minutesUntilEnd = (appointment.endTime.getTime() - now.getTime()) / (1000 * 60)
  
  // Determine if appointment is ongoing
  const isOngoing = minutesUntilStart <= 0 && minutesUntilEnd > 0

  return {
    id: appointment.id,
    salonId: appointment.salonId,
    clientId: appointment.clientId,
    staffId: appointment.staffId,
    startTime: appointment.startTime,
    endTime: appointment.endTime,
    status: isOngoing ? 'in_progress' : appointment.status,
    totalPrice: appointment.totalPrice,
    notes: appointment.notes,
    isWalkIn: appointment.isWalkIn,
    
    client: appointment.client ? {
      id: appointment.client.id,
      salonId: appointment.client.salonId,
      name: appointment.client.displayName,
      nameKana: appointment.client.nameKana,
      phone: appointment.client.phone,
      email: appointment.client.email,
      displayName: appointment.client.displayName,
      formalName: appointment.client.formalName
    } : undefined,
    
    staff: appointment.staff ? {
      id: appointment.staff.id,
      name: appointment.staff.name,
      role: appointment.staff.role || 'staff'
    } : undefined,
    
    services: appointment.services?.map(service => ({
      id: service.id,
      serviceId: service.serviceId,
      staffId: service.staffId,
      price: service.price,
      durationMinutes: service.durationMinutes,
      service: service.service ? {
        id: service.service.id,
        name: service.service.name,
        category: service.service.category
      } : undefined
    })),
    
    duration: appointment.duration,
    formattedTimeRange: appointment.formattedTimeRange,
    formattedDate: appointment.formattedDate,
    statusDisplay: appointment.statusDisplay,
    isOngoing,
    minutesUntilStart,
    minutesUntilEnd
  }
}

/**
 * Check if appointment is active for POS
 */
function isAppointmentActiveForPOS(
  appointment: BusinessAppointment, 
  options: Required<UsePOSAppointmentsOptions>
): boolean {
  const now = new Date()
  const minutesUntilStart = (appointment.startTime.getTime() - now.getTime()) / (1000 * 60)
  const minutesSinceStart = (now.getTime() - appointment.startTime.getTime()) / (1000 * 60)
  
  // Show if:
  // 1. Appointment is starting within activeWindowBefore minutes
  // 2. Appointment started within activeWindowAfter minutes ago and isn't completed
  // 3. Appointment is currently in progress
  
  return (
    (minutesUntilStart <= options.activeWindowBefore && minutesUntilStart >= 0) ||
    (minutesSinceStart >= 0 && minutesSinceStart <= options.activeWindowAfter && appointment.status !== 'completed') ||
    appointment.status === 'confirmed'
  )
}

// ============================================
// MAIN HOOK
// ============================================

export function usePOSAppointments(
  options: UsePOSAppointmentsOptions = {}
): UsePOSAppointmentsReturn {
  const config = { ...DEFAULT_OPTIONS, ...options }
  
  // State
  const [appointments, setAppointments] = useState<AppointmentForPOS[]>([])
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentForPOS | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  // Load appointments from service
  const loadAppointments = useCallback(async () => {
    try {
      setError(null)
      
      // Get today's appointments with extended window
      const now = new Date()
      const startDate = new Date(now.getTime() - config.activeWindowAfter * 60 * 1000)
      const endDate = new Date(now.getTime() + config.activeWindowBefore * 60 * 1000)
      
      const allAppointments = await AppointmentService.getAppointments(startDate, endDate, {
        status: ['confirmed', 'in_progress'],
        sortBy: 'start_time',
        sortOrder: 'asc'
      })

      // Filter to only active appointments
      const activeAppointments = allAppointments
        .filter(apt => isAppointmentActiveForPOS(apt, config))
        .map(apt => transformToAppointmentForPOS(apt))

      setAppointments(activeAppointments)

      LoggingService.logInfo('pos_appointments_loaded', {
        totalAppointments: allAppointments.length,
        activeAppointments: activeAppointments.length
      })

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : POS_APPOINTMENT_TERMS.appointmentLoadError
      setError(errorMessage)
      
      LoggingService.logError('load_pos_appointments_failed', err instanceof Error ? err : new Error(String(err)), {})
    }
  }, [config])

  // Select appointment
  const selectAppointment = useCallback((appointment: AppointmentForPOS) => {
    setSelectedAppointment(appointment)
    
    LoggingService.logInfo('pos_appointment_selected', {
      appointmentId: appointment.id,
      clientName: appointment.client?.name || 'Unknown',
      staffName: appointment.staff?.name || 'Unknown',
      serviceCount: appointment.services?.length || 0
    })
  }, [])

  // Clear appointment selection (for walk-ins)
  const clearAppointmentSelection = useCallback(() => {
    setSelectedAppointment(null)
    
    LoggingService.logInfo('pos_appointment_cleared', {})
  }, [])

  // Refresh appointments
  const refreshAppointments = useCallback(async () => {
    setRefreshing(true)
    await loadAppointments()
    setRefreshing(false)
  }, [loadAppointments])

  // Get pre-populated cart items
  const getPrePopulatedCartItems = useCallback((): POSCartItem[] => {
    if (!selectedAppointment?.services) {
      return []
    }

    return selectedAppointment.services.map(service => ({
      id: service.id,
      name: service.service?.name || 'サービス',
      price: service.price,
      quantity: 1,
      type: 'service' as const,
      serviceId: service.serviceId,
      staffId: service.staffId,
      durationMinutes: service.durationMinutes
    }))
  }, [selectedAppointment])

  // Get selected client data
  const getSelectedClient = useCallback((): POSClientData | null => {
    if (!selectedAppointment?.client) {
      return null
    }

    return {
      id: selectedAppointment.client.id,
      salonId: selectedAppointment.client.salonId,
      name: selectedAppointment.client.name,
      nameKana: selectedAppointment.client.nameKana,
      phone: selectedAppointment.client.phone,
      email: selectedAppointment.client.email,
      displayName: selectedAppointment.client.displayName,
      formalName: selectedAppointment.client.formalName
    }
  }, [selectedAppointment])

  // Get selected staff data
  const getSelectedStaff = useCallback((): POSStaffData | null => {
    if (!selectedAppointment?.staff) {
      return null
    }

    return {
      id: selectedAppointment.staff.id,
      name: selectedAppointment.staff.name,
      role: selectedAppointment.staff.role
    }
  }, [selectedAppointment])

  // Check if appointment is still active
  const isAppointmentStillActive = useCallback((appointmentId: string): boolean => {
    const appointment = appointments.find(apt => apt.id === appointmentId)
    if (!appointment) return false
    
    const now = new Date()
    const minutesUntilEnd = (appointment.endTime.getTime() - now.getTime()) / (1000 * 60)
    
    return minutesUntilEnd > -config.activeWindowAfter
  }, [appointments, config.activeWindowAfter])

  // Initial load
  useEffect(() => {
    const initializeAppointments = async () => {
      setLoading(true)
      await loadAppointments()
      setLoading(false)
    }

    initializeAppointments()
  }, [loadAppointments])

  // Setup refresh interval
  useEffect(() => {
    if (config.refreshInterval <= 0) return

    const interval = setInterval(() => {
      refreshAppointments()
    }, config.refreshInterval)

    return () => clearInterval(interval)
  }, [refreshAppointments, config.refreshInterval])

  // Setup real-time subscriptions
  useEffect(() => {
    const subscriptions = AppointmentService.subscribeToAppointments({
      onAppointmentCreated: (appointment) => {
        if (isAppointmentActiveForPOS(appointment, config)) {
          const posAppointment = transformToAppointmentForPOS(appointment)
          setAppointments(prev => [...prev, posAppointment].sort((a, b) => 
            a.startTime.getTime() - b.startTime.getTime()
          ))
        }
      },
      onAppointmentUpdated: (appointment) => {
        const posAppointment = transformToAppointmentForPOS(appointment)
        
        setAppointments(prev => {
          const index = prev.findIndex(apt => apt.id === appointment.id)
          if (index >= 0) {
            if (isAppointmentActiveForPOS(appointment, config)) {
              // Update existing appointment
              const updated = [...prev]
              updated[index] = posAppointment
              return updated
            } else {
              // Remove if no longer active
              return prev.filter(apt => apt.id !== appointment.id)
            }
          } else if (isAppointmentActiveForPOS(appointment, config)) {
            // Add new active appointment
            return [...prev, posAppointment].sort((a, b) => 
              a.startTime.getTime() - b.startTime.getTime()
            )
          }
          return prev
        })
        
        // Update selected appointment if it's the same one
        if (selectedAppointment?.id === appointment.id) {
          if (isAppointmentActiveForPOS(appointment, config)) {
            setSelectedAppointment(posAppointment)
          } else {
            setSelectedAppointment(null)
          }
        }
      },
      onAppointmentCancelled: (appointmentId) => {
        setAppointments(prev => prev.filter(apt => apt.id !== appointmentId))
        
        if (selectedAppointment?.id === appointmentId) {
          setSelectedAppointment(null)
        }
      },
      onAppointmentCompleted: (appointment) => {
        // Remove completed appointments from POS view
        setAppointments(prev => prev.filter(apt => apt.id !== appointment.id))
        
        if (selectedAppointment?.id === appointment.id) {
          setSelectedAppointment(null)
        }
      }
    })

    return () => {
      AppointmentService.unsubscribeFromAppointments()
    }
  }, [selectedAppointment, config])

  // Cleanup selected appointment if it becomes inactive
  useEffect(() => {
    if (selectedAppointment && !isAppointmentStillActive(selectedAppointment.id)) {
      setSelectedAppointment(null)
      LoggingService.logInfo('pos_appointment_auto_cleared', {
        appointmentId: selectedAppointment.id,
        reason: 'appointment_inactive'
      })
    }
  }, [selectedAppointment, isAppointmentStillActive])

  // Memoized return value
  const returnValue = useMemo<UsePOSAppointmentsReturn>(() => ({
    appointments,
    selectedAppointment,
    loading,
    error,
    refreshing,
    selectAppointment,
    clearAppointmentSelection,
    refreshAppointments,
    getPrePopulatedCartItems,
    getSelectedClient,
    getSelectedStaff,
    isAppointmentStillActive
  }), [
    appointments,
    selectedAppointment,
    loading,
    error,
    refreshing,
    selectAppointment,
    clearAppointmentSelection,
    refreshAppointments,
    getPrePopulatedCartItems,
    getSelectedClient,
    getSelectedStaff,
    isAppointmentStillActive
  ])

  return returnValue
}

export default usePOSAppointments