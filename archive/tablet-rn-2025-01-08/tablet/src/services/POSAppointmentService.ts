/**
 * POSAppointmentService
 * 
 * Extension service for appointment-POS integration functionality.
 * Provides specialized methods for POS workflow with appointments.
 * 
 * Features:
 * - Active appointment filtering for POS
 * - Auto-population of cart items from appointments
 * - Staff and client data extraction for POS
 * - Real-time appointment status updates
 * - Performance optimized for tablet
 */

import { AppointmentService } from './AppointmentService'
import { LoggingService } from './LoggingService'
import { JAPANESE_TERMS, formatCustomerName } from '../utils/culturalCompliance'
import type { BusinessAppointment } from '@salonx/shared-types'

// ============================================
// TYPES & INTERFACES
// ============================================

interface POSAppointmentFilter {
  /** Minutes before appointment start to consider active */
  activeWindowBefore?: number
  
  /** Minutes after appointment start to consider active */
  activeWindowAfter?: number
  
  /** Include specific statuses */
  includeStatuses?: ('confirmed' | 'in_progress')[]
}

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

// ============================================
// CONSTANTS
// ============================================

const DEFAULT_FILTER: Required<POSAppointmentFilter> = {
  activeWindowBefore: 30, // 30 minutes before
  activeWindowAfter: 120, // 2 hours after
  includeStatuses: ['confirmed', 'in_progress']
}

// ============================================
// POS APPOINTMENT SERVICE
// ============================================

class POSAppointmentServiceImpl {
  
  /**
   * Get active appointments for POS integration
   */
  async getActiveAppointmentsForPOS(
    filter: POSAppointmentFilter = {}
  ): Promise<BusinessAppointment[]> {
    try {
      const config = { ...DEFAULT_FILTER, ...filter }
      
      // Calculate time window
      const now = new Date()
      const startTime = new Date(now.getTime() - config.activeWindowAfter * 60 * 1000)
      const endTime = new Date(now.getTime() + config.activeWindowBefore * 60 * 1000)
      
      // Get appointments in time window
      const appointments = await AppointmentService.getAppointments(startTime, endTime, {
        status: config.includeStatuses,
        sortBy: 'start_time',
        sortOrder: 'asc'
      })
      
      // Filter to only truly active appointments
      const activeAppointments = appointments.filter(appointment => 
        this.isAppointmentActiveForPOS(appointment, config)
      )
      
      LoggingService.logInfo('pos_active_appointments_loaded', {
        totalAppointments: appointments.length,
        activeAppointments: activeAppointments.length,
        timeWindow: { startTime, endTime }
      })
      
      return activeAppointments
      
    } catch (error) {
      LoggingService.logError('get_pos_active_appointments_failed', error instanceof Error ? error : new Error(String(error)), {
        filter
      })
      return []
    }
  }
  
  /**
   * Extract cart items from appointment services
   */
  extractCartItemsFromAppointment(appointment: BusinessAppointment): POSCartItem[] {
    try {
      if (!appointment.services || appointment.services.length === 0) {
        return []
      }
      
      const cartItems = appointment.services.map(service => ({
        id: service.id,
        name: service.service?.name || 'サービス',
        price: service.price,
        quantity: 1,
        type: 'service' as const,
        serviceId: service.serviceId,
        staffId: service.staffId,
        durationMinutes: service.durationMinutes
      }))
      
      LoggingService.logInfo('cart_items_extracted_from_appointment', {
        appointmentId: appointment.id,
        itemCount: cartItems.length,
        totalValue: cartItems.reduce((sum, item) => sum + item.price, 0)
      })
      
      return cartItems
      
    } catch (error) {
      LoggingService.logError('extract_cart_items_failed', error instanceof Error ? error : new Error(String(error)), {
        appointmentId: appointment.id
      })
      return []
    }
  }
  
  /**
   * Extract client data for POS
   */
  extractClientDataFromAppointment(appointment: BusinessAppointment): POSClientData | null {
    try {
      if (!appointment.client) {
        return null
      }
      
      const clientData: POSClientData = {
        id: appointment.client.id,
        salonId: appointment.client.salonId,
        name: appointment.client.displayName,
        nameKana: appointment.client.nameKana,
        phone: appointment.client.phone,
        email: appointment.client.email,
        displayName: appointment.client.displayName,
        formalName: appointment.client.formalName
      }
      
      LoggingService.logInfo('client_data_extracted_from_appointment', {
        appointmentId: appointment.id,
        clientId: clientData.id,
        clientName: clientData.name
      })
      
      return clientData
      
    } catch (error) {
      LoggingService.logError('extract_client_data_failed', error instanceof Error ? error : new Error(String(error)), {
        appointmentId: appointment.id
      })
      return null
    }
  }
  
  /**
   * Extract staff data for POS
   */
  extractStaffDataFromAppointment(appointment: BusinessAppointment): POSStaffData | null {
    try {
      if (!appointment.staff) {
        return null
      }
      
      const staffData: POSStaffData = {
        id: appointment.staff.id,
        name: appointment.staff.name,
        role: appointment.staff.role || 'staff'
      }
      
      LoggingService.logInfo('staff_data_extracted_from_appointment', {
        appointmentId: appointment.id,
        staffId: staffData.id,
        staffName: staffData.name
      })
      
      return staffData
      
    } catch (error) {
      LoggingService.logError('extract_staff_data_failed', error instanceof Error ? error : new Error(String(error)), {
        appointmentId: appointment.id
      })
      return null
    }
  }
  
  /**
   * Complete appointment checkout process
   */
  async completeAppointmentCheckout(
    appointmentId: string,
    paymentDetails: {
      method: string
      amount: number
      paidAmount?: number
      changeAmount?: number
    }
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Mark appointment as completed
      const result = await AppointmentService.completeAppointment(
        appointmentId,
        `POS決済完了 - 支払い方法: ${paymentDetails.method}, 金額: ¥${paymentDetails.amount.toLocaleString()}`
      )
      
      if (!result.success) {
        return { success: false, error: result.error }
      }
      
      LoggingService.logInfo('appointment_checkout_completed', {
        appointmentId,
        paymentMethod: paymentDetails.method,
        amount: paymentDetails.amount
      })
      
      return { success: true }
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'チェックアウト処理に失敗しました'
      
      LoggingService.logError('appointment_checkout_failed', error instanceof Error ? error : new Error(String(error)), {
        appointmentId,
        paymentDetails
      })
      
      return { success: false, error: errorMessage }
    }
  }
  
  /**
   * Check if appointment is active for POS purposes
   */
  private isAppointmentActiveForPOS(
    appointment: BusinessAppointment,
    config: Required<POSAppointmentFilter>
  ): boolean {
    const now = new Date()
    const minutesUntilStart = (appointment.startTime.getTime() - now.getTime()) / (1000 * 60)
    const minutesSinceStart = (now.getTime() - appointment.startTime.getTime()) / (1000 * 60)
    
    // Check status filter
    if (!config.includeStatuses.includes(appointment.status as any)) {
      return false
    }
    
    // Check time window
    const inTimeWindow = (
      (minutesUntilStart <= config.activeWindowBefore && minutesUntilStart >= 0) ||
      (minutesSinceStart >= 0 && minutesSinceStart <= config.activeWindowAfter)
    )
    
    return inTimeWindow
  }
  
  /**
   * Subscribe to appointment changes relevant to POS
   */
  subscribeToPOSAppointments(callbacks: {
    onAppointmentUpdated?: (appointment: BusinessAppointment) => void
    onAppointmentCompleted?: (appointmentId: string) => void
    onAppointmentCancelled?: (appointmentId: string) => void
  }): void {
    // Delegate to main appointment service with POS-specific filtering
    AppointmentService.subscribeToAppointments({
      onAppointmentUpdated: (appointment) => {
        if (this.isAppointmentActiveForPOS(appointment, DEFAULT_FILTER)) {
          callbacks.onAppointmentUpdated?.(appointment)
        }
      },
      onAppointmentCompleted: (appointment) => {
        callbacks.onAppointmentCompleted?.(appointment.id)
      },
      onAppointmentCancelled: (appointmentId) => {
        callbacks.onAppointmentCancelled?.(appointmentId)
      }
    })
  }
  
  /**
   * Unsubscribe from POS appointment updates
   */
  unsubscribeFromPOSAppointments(): void {
    AppointmentService.unsubscribeFromAppointments()
  }
}

/**
 * Singleton instance
 */
export const POSAppointmentService = new POSAppointmentServiceImpl()
export default POSAppointmentService

// Type exports for convenience
export type {
  POSAppointmentFilter,
  POSCartItem,
  POSClientData,
  POSStaffData
}