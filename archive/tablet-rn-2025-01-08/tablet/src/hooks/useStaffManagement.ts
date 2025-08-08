/**
 * useStaffManagement Hook
 * 
 * Comprehensive hook for staff management with session persistence for POS.
 * Handles staff selection, session management, and real-time updates.
 * 
 * Features:
 * - Staff list management with real-time updates
 * - Selected staff session persistence
 * - Appointment-based staff auto-selection
 * - Staff availability and capacity tracking
 * - Japanese cultural compliance
 * - Performance optimized for tablet
 */

import { useState, useEffect, useCallback, useMemo } from 'react'
import { Alert } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { supabase } from '../services/supabase'
import { LoggingService } from '../services/LoggingService'
import { JAPANESE_TERMS } from '../utils/culturalCompliance'
import type { StaffMember } from '../components/pos/StaffSelectionModal'
import type { Database } from '../../../../supabase/database.types'

// ============================================
// TYPES & INTERFACES
// ============================================

type DatabaseUser = Database['public']['Tables']['users']['Row']

interface StaffAvailability {
  staffId: string
  isAvailable: boolean
  currentBookings: number
  capacity: number
  nextAvailableSlot?: string
}

interface UseStaffManagementOptions {
  /** Auto-refresh interval in milliseconds */
  refreshInterval?: number
  
  /** Enable session persistence */
  enablePersistence?: boolean
  
  /** Storage key for persistence */
  storageKey?: string
}

interface UseStaffManagementReturn {
  /** List of all staff members */
  staffList: StaffMember[]
  
  /** Currently selected staff member */
  selectedStaff: StaffMember | null
  
  /** Loading state */
  loading: boolean
  
  /** Error state */
  error: string | null
  
  /** Refreshing state */
  refreshing: boolean
  
  /** Select a staff member */
  selectStaff: (staff: StaffMember) => Promise<void>
  
  /** Clear staff selection */
  clearStaffSelection: () => Promise<void>
  
  /** Refresh staff list */
  refreshStaffList: () => Promise<void>
  
  /** Set staff based on appointment */
  setStaffFromAppointment: (appointmentStaffId: string) => Promise<void>
  
  /** Get staff by ID */
  getStaffById: (staffId: string) => StaffMember | null
  
  /** Get available staff */
  getAvailableStaff: () => StaffMember[]
}

// ============================================
// CONSTANTS
// ============================================

const DEFAULT_OPTIONS: Required<UseStaffManagementOptions> = {
  refreshInterval: 30000, // 30 seconds
  enablePersistence: true,
  storageKey: 'pos_selected_staff'
}

const STAFF_MANAGEMENT_TERMS = {
  loadingStaff: 'スタッフ情報を読み込み中...',
  staffLoadError: 'スタッフ情報の取得に失敗しました',
  staffSelectionError: 'スタッフの選択に失敗しました',
  staffNotFound: '指定されたスタッフが見つかりません',
  sessionRestored: 'スタッフ選択を復元しました',
  sessionSaved: 'スタッフ選択を保存しました'
} as const

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Transform database user to staff member
 */
function transformToStaffMember(
  user: DatabaseUser, 
  availability?: StaffAvailability
): StaffMember {
  return {
    id: user.id,
    salonId: user.salon_id,
    name: user.name,
    nameKana: user.name_kana,
    role: user.role,
    isActive: user.is_active,
    isAvailable: availability?.isAvailable ?? true,
    avatarUrl: user.avatar_url,
    capacity: user.capacity,
    currentBookings: availability?.currentBookings ?? 0,
    phone: user.phone,
    email: user.email,
    commission: user.commission_rate,
    shift: user.shift_start && user.shift_end ? {
      start: user.shift_start,
      end: user.shift_end
    } : undefined,
    specialties: [] // Could be derived from services or stored separately
  }
}

/**
 * Get staff availability from current appointments
 */
async function getStaffAvailability(staffIds: string[]): Promise<Record<string, StaffAvailability>> {
  try {
    const today = new Date()
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59)

    const { data: appointments, error } = await supabase
      .from('appointments')
      .select('staff_id')
      .in('staff_id', staffIds)
      .gte('start_time', startOfDay.toISOString())
      .lte('start_time', endOfDay.toISOString())
      .in('status', ['confirmed', 'in_progress'])

    if (error) {
      throw error
    }

    // Count current bookings per staff
    const bookingCounts = appointments?.reduce((acc, apt) => {
      acc[apt.staff_id] = (acc[apt.staff_id] || 0) + 1
      return acc
    }, {} as Record<string, number>) || {}

    // Create availability map
    const availability: Record<string, StaffAvailability> = {}
    for (const staffId of staffIds) {
      const currentBookings = bookingCounts[staffId] || 0
      
      availability[staffId] = {
        staffId,
        isAvailable: true, // This could be enhanced with actual availability logic
        currentBookings,
        capacity: 5, // Default capacity, should come from staff record
        nextAvailableSlot: undefined // Could be calculated
      }
    }

    return availability

  } catch (error) {
    LoggingService.logError('get_staff_availability_failed', error instanceof Error ? error : new Error(String(error)), {
      staffIds
    })
    return {}
  }
}

// ============================================
// MAIN HOOK
// ============================================

export function useStaffManagement(
  options: UseStaffManagementOptions = {}
): UseStaffManagementReturn {
  const config = { ...DEFAULT_OPTIONS, ...options }
  
  // State
  const [staffList, setStaffList] = useState<StaffMember[]>([])
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  // Load staff list from database
  const loadStaffList = useCallback(async () => {
    try {
      setError(null)
      
      const { data: users, error: usersError } = await supabase
        .from('users')
        .select('*')
        .eq('is_active', true)
        .order('name')

      if (usersError) {
        throw usersError
      }

      if (!users || users.length === 0) {
        setStaffList([])
        return
      }

      // Get staff availability
      const staffIds = users.map(user => user.id)
      const availability = await getStaffAvailability(staffIds)

      // Transform to staff members
      const staffMembers = users.map(user => 
        transformToStaffMember(user, availability[user.id])
      )

      setStaffList(staffMembers)

      LoggingService.logInfo('staff_list_loaded', {
        staffCount: staffMembers.length,
        availableCount: staffMembers.filter(s => s.isAvailable).length
      })

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : STAFF_MANAGEMENT_TERMS.staffLoadError
      setError(errorMessage)
      
      LoggingService.logError('load_staff_list_failed', err instanceof Error ? err : new Error(String(err)), {})
      
      Alert.alert(
        'エラー',
        errorMessage,
        [{ text: 'OK', style: 'default' }]
      )
    }
  }, [])

  // Load selected staff from storage
  const loadSelectedStaffFromStorage = useCallback(async () => {
    if (!config.enablePersistence) return

    try {
      const storedStaffId = await AsyncStorage.getItem(config.storageKey)
      if (!storedStaffId) return

      // Wait for staff list to be loaded
      if (staffList.length === 0) return

      const staff = staffList.find(s => s.id === storedStaffId)
      if (staff && staff.isActive && staff.isAvailable) {
        setSelectedStaff(staff)
        LoggingService.logInfo('staff_session_restored', {
          staffId: staff.id,
          staffName: staff.name
        })
      } else {
        // Clear invalid selection
        await AsyncStorage.removeItem(config.storageKey)
      }

    } catch (err) {
      LoggingService.logError('load_staff_session_failed', err instanceof Error ? err : new Error(String(err)), {})
    }
  }, [staffList, config.enablePersistence, config.storageKey])

  // Save selected staff to storage
  const saveSelectedStaffToStorage = useCallback(async (staff: StaffMember | null) => {
    if (!config.enablePersistence) return

    try {
      if (staff) {
        await AsyncStorage.setItem(config.storageKey, staff.id)
      } else {
        await AsyncStorage.removeItem(config.storageKey)
      }

      LoggingService.logInfo('staff_session_saved', {
        staffId: staff?.id || null,
        staffName: staff?.name || null
      })

    } catch (err) {
      LoggingService.logError('save_staff_session_failed', err instanceof Error ? err : new Error(String(err)), {
        staffId: staff?.id || null
      })
    }
  }, [config.enablePersistence, config.storageKey])

  // Select staff
  const selectStaff = useCallback(async (staff: StaffMember) => {
    try {
      if (!staff.isActive || !staff.isAvailable) {
        throw new Error('選択されたスタッフは現在利用できません')
      }

      setSelectedStaff(staff)
      await saveSelectedStaffToStorage(staff)

      LoggingService.logInfo('staff_selected', {
        staffId: staff.id,
        staffName: staff.name,
        role: staff.role
      })

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : STAFF_MANAGEMENT_TERMS.staffSelectionError
      setError(errorMessage)
      
      LoggingService.logError('staff_selection_failed', err instanceof Error ? err : new Error(String(err)), {
        staffId: staff.id
      })
      
      Alert.alert(
        'エラー',
        errorMessage,
        [{ text: 'OK', style: 'default' }]
      )
    }
  }, [saveSelectedStaffToStorage])

  // Clear staff selection
  const clearStaffSelection = useCallback(async () => {
    try {
      setSelectedStaff(null)
      await saveSelectedStaffToStorage(null)

      LoggingService.logInfo('staff_selection_cleared', {})

    } catch (err) {
      LoggingService.logError('clear_staff_selection_failed', err instanceof Error ? err : new Error(String(err)), {})
    }
  }, [saveSelectedStaffToStorage])

  // Refresh staff list
  const refreshStaffList = useCallback(async () => {
    setRefreshing(true)
    await loadStaffList()
    setRefreshing(false)
  }, [loadStaffList])

  // Set staff from appointment
  const setStaffFromAppointment = useCallback(async (appointmentStaffId: string) => {
    try {
      const staff = staffList.find(s => s.id === appointmentStaffId)
      if (!staff) {
        throw new Error(STAFF_MANAGEMENT_TERMS.staffNotFound)
      }

      await selectStaff(staff)

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : STAFF_MANAGEMENT_TERMS.staffSelectionError
      setError(errorMessage)
      
      LoggingService.logError('set_staff_from_appointment_failed', err instanceof Error ? err : new Error(String(err)), {
        appointmentStaffId
      })
    }
  }, [staffList, selectStaff])

  // Get staff by ID
  const getStaffById = useCallback((staffId: string): StaffMember | null => {
    return staffList.find(s => s.id === staffId) || null
  }, [staffList])

  // Get available staff
  const getAvailableStaff = useCallback((): StaffMember[] => {
    return staffList.filter(s => s.isActive && s.isAvailable)
  }, [staffList])

  // Initial load
  useEffect(() => {
    const initializeStaffManagement = async () => {
      setLoading(true)
      await loadStaffList()
      setLoading(false)
    }

    initializeStaffManagement()
  }, [loadStaffList])

  // Load selected staff from storage after staff list is loaded
  useEffect(() => {
    if (staffList.length > 0 && !selectedStaff) {
      loadSelectedStaffFromStorage()
    }
  }, [staffList, selectedStaff, loadSelectedStaffFromStorage])

  // Setup refresh interval
  useEffect(() => {
    if (config.refreshInterval <= 0) return

    const interval = setInterval(() => {
      refreshStaffList()
    }, config.refreshInterval)

    return () => clearInterval(interval)
  }, [refreshStaffList, config.refreshInterval])

  // Setup real-time subscriptions
  useEffect(() => {
    const channel = supabase
      .channel('staff_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'users'
        },
        () => {
          // Refresh staff list when users table changes
          refreshStaffList()
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments'
        },
        () => {
          // Refresh availability when appointments change
          refreshStaffList()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [refreshStaffList])

  // Memoized return value
  const returnValue = useMemo<UseStaffManagementReturn>(() => ({
    staffList,
    selectedStaff,
    loading,
    error,
    refreshing,
    selectStaff,
    clearStaffSelection,
    refreshStaffList,
    setStaffFromAppointment,
    getStaffById,
    getAvailableStaff
  }), [
    staffList,
    selectedStaff,
    loading,
    error,
    refreshing,
    selectStaff,
    clearStaffSelection,
    refreshStaffList,
    setStaffFromAppointment,
    getStaffById,
    getAvailableStaff
  ])

  return returnValue
}

export default useStaffManagement