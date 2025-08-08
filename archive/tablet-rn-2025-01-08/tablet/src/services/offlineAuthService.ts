/**
 * Offline Authentication Service for SalonX Tablet
 * Handles authentication state preservation and sync for offline scenarios
 */

import AsyncStorage from '@react-native-async-storage/async-storage'
import NetInfo from '@react-native-netinfo'
import { supabase } from './supabase'
import { 
  AuthSession, 
  UserProfile, 
  DeviceSession, 
  StaffMember,
  PinAuth,
  AuthEvent,
  AuthError 
} from '../types/auth'
import { securityService } from './securityService'
import * as Crypto from 'expo-crypto'

/**
 * Offline authentication data structure
 */
interface OfflineAuthData {
  lastSync: string
  cachedSessions: AuthSession[]
  cachedStaff: StaffMember[]
  cachedPins: Array<{
    staff_id: string
    pin_hash: string
    salt: string
  }>
  pendingEvents: AuthEvent[]
  offlineCapabilities: {
    canValidatePins: boolean
    canSwitchStaff: boolean
    canPreserveSession: boolean
  }
}

/**
 * Network connectivity status
 */
interface ConnectivityStatus {
  isConnected: boolean
  connectionType: string
  isInternetReachable: boolean
  lastCheck: string
}

/**
 * Offline sync result
 */
interface SyncResult {
  success: boolean
  eventsProcessed: number
  errors: string[]
  lastSync: string
}

/**
 * Offline authentication service
 */
export class OfflineAuthService {
  private isOnline: boolean = true
  private connectivityStatus: ConnectivityStatus | null = null
  private offlineData: OfflineAuthData | null = null
  private syncTimer: NodeJS.Timeout | null = null

  constructor() {
    this.initializeNetworkMonitoring()
    this.loadOfflineData()
    this.startSyncTimer()
  }

  /**
   * Initialize network connectivity monitoring
   */
  private async initializeNetworkMonitoring(): Promise<void> {
    try {
      // Get initial connectivity status
      const state = await NetInfo.fetch()
      this.updateConnectivityStatus(state)

      // Subscribe to connectivity changes
      NetInfo.addEventListener(state => {
        this.updateConnectivityStatus(state)
        this.handleConnectivityChange(state.isConnected || false)
      })

    } catch (error) {
      console.error('Failed to initialize network monitoring:', error)
    }
  }

  /**
   * Update connectivity status
   */
  private updateConnectivityStatus(state: any): void {
    this.connectivityStatus = {
      isConnected: state.isConnected || false,
      connectionType: state.type || 'unknown',
      isInternetReachable: state.isInternetReachable || false,
      lastCheck: new Date().toISOString()
    }

    this.isOnline = state.isConnected && state.isInternetReachable
  }

  /**
   * Handle connectivity changes
   */
  private async handleConnectivityChange(isConnected: boolean): Promise<void> {
    if (isConnected && !this.isOnline) {
      // Just came back online - sync pending data
      console.log('Connection restored, syncing offline data...')
      await this.syncOfflineData()
    } else if (!isConnected && this.isOnline) {
      // Just went offline - prepare for offline mode
      console.log('Connection lost, preparing offline mode...')
      await this.prepareOfflineMode()
    }
  }

  /**
   * Load offline authentication data from storage
   */
  private async loadOfflineData(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('offline_auth_data')
      if (stored) {
        this.offlineData = JSON.parse(stored)
      } else {
        this.offlineData = {
          lastSync: new Date().toISOString(),
          cachedSessions: [],
          cachedStaff: [],
          cachedPins: [],
          pendingEvents: [],
          offlineCapabilities: {
            canValidatePins: false,
            canSwitchStaff: false,
            canPreserveSession: true
          }
        }
      }
    } catch (error) {
      console.error('Failed to load offline data:', error)
      this.offlineData = {
        lastSync: new Date().toISOString(),
        cachedSessions: [],
        cachedStaff: [],
        cachedPins: [],
        pendingEvents: [],
        offlineCapabilities: {
          canValidatePins: false,
          canSwitchStaff: false,
          canPreserveSession: true
        }
      }
    }
  }

  /**
   * Save offline data to storage
   */
  private async saveOfflineData(): Promise<void> {
    try {
      if (this.offlineData) {
        await AsyncStorage.setItem('offline_auth_data', JSON.stringify(this.offlineData))
      }
    } catch (error) {
      console.error('Failed to save offline data:', error)
    }
  }

  /**
   * Prepare for offline mode
   */
  private async prepareOfflineMode(): Promise<void> {
    try {
      if (!this.offlineData) return

      // Cache current session data
      const currentSession = await AsyncStorage.getItem('auth_session')
      if (currentSession) {
        const session: AuthSession = JSON.parse(currentSession)
        
        // Update cached sessions
        const existingIndex = this.offlineData.cachedSessions.findIndex(s => s.user.id === session.user.id)
        if (existingIndex >= 0) {
          this.offlineData.cachedSessions[existingIndex] = session
        } else {
          this.offlineData.cachedSessions.push(session)
        }
      }

      // Cache device session
      const deviceSession = await AsyncStorage.getItem('salonx_device_session')
      if (deviceSession) {
        // Device session is already cached in device storage
      }

      // Update offline capabilities
      this.offlineData.offlineCapabilities = {
        canValidatePins: this.offlineData.cachedPins.length > 0,
        canSwitchStaff: this.offlineData.cachedStaff.length > 0,
        canPreserveSession: this.offlineData.cachedSessions.length > 0
      }

      await this.saveOfflineData()

      // Log offline mode activation
      await this.queueOfflineEvent('session_timeout', '', true, 'Offline mode activated')

    } catch (error) {
      console.error('Failed to prepare offline mode:', error)
    }
  }

  /**
   * Cache staff data for offline access
   */
  async cacheStaffData(staff: StaffMember[]): Promise<void> {
    try {
      if (!this.offlineData) return

      this.offlineData.cachedStaff = staff
      this.offlineData.lastSync = new Date().toISOString()
      this.offlineData.offlineCapabilities.canSwitchStaff = staff.length > 0

      await this.saveOfflineData()

    } catch (error) {
      console.error('Failed to cache staff data:', error)
    }
  }

  /**
   * Cache PIN data for offline validation
   */
  async cachePinData(staffId: string, pinHash: string): Promise<void> {
    try {
      if (!this.offlineData) return

      // Generate salt for additional security
      const salt = await Crypto.randomUUID()
      const saltedHash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256, 
        pinHash + salt
      )

      // Update or add PIN cache
      const existingIndex = this.offlineData.cachedPins.findIndex(p => p.staff_id === staffId)
      const pinData = {
        staff_id: staffId,
        pin_hash: saltedHash,
        salt
      }

      if (existingIndex >= 0) {
        this.offlineData.cachedPins[existingIndex] = pinData
      } else {
        this.offlineData.cachedPins.push(pinData)
      }

      this.offlineData.offlineCapabilities.canValidatePins = true
      await this.saveOfflineData()

    } catch (error) {
      console.error('Failed to cache PIN data:', error)
    }
  }

  /**
   * Validate PIN offline
   */
  async validatePinOffline(staffId: string, pin: string): Promise<{ valid: boolean; error?: AuthError }> {
    try {
      if (!this.offlineData || this.isOnline) {
        return { valid: false, error: 'network_error' }
      }

      const cachedPin = this.offlineData.cachedPins.find(p => p.staff_id === staffId)
      if (!cachedPin) {
        return { valid: false, error: 'pin_required' }
      }

      // Hash provided PIN with cached salt
      const hashedPin = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        pin + cachedPin.salt
      )

      const isValid = hashedPin === cachedPin.pin_hash

      // Queue event for sync when online
      await this.queueOfflineEvent(
        'pin_verify',
        staffId,
        isValid,
        isValid ? 'PIN validation successful (offline)' : 'PIN validation failed (offline)'
      )

      return { valid: isValid }

    } catch (error) {
      console.error('Offline PIN validation error:', error)
      return { valid: false, error: 'network_error' }
    }
  }

  /**
   * Get cached staff for offline access
   */
  getCachedStaff(): StaffMember[] {
    return this.offlineData?.cachedStaff || []
  }

  /**
   * Check if offline authentication is available
   */
  isOfflineAuthAvailable(): boolean {
    return !this.isOnline && (this.offlineData?.offlineCapabilities.canPreserveSession || false)
  }

  /**
   * Check if offline PIN validation is available
   */
  isOfflinePinValidationAvailable(): boolean {
    return !this.isOnline && (this.offlineData?.offlineCapabilities.canValidatePins || false)
  }

  /**
   * Check if offline staff switching is available
   */
  isOfflineStaffSwitchAvailable(): boolean {
    return !this.isOnline && (this.offlineData?.offlineCapabilities.canSwitchStaff || false)
  }

  /**
   * Queue authentication event for later sync
   */
  private async queueOfflineEvent(
    eventType: AuthEvent['event_type'],
    staffId: string,
    success: boolean,
    errorMessage?: string
  ): Promise<void> {
    try {
      if (!this.offlineData) return

      const event: Omit<AuthEvent, 'id'> = {
        salon_id: '', // Will be populated during sync
        staff_id: staffId,
        event_type: eventType,
        device_id: securityService.getDeviceFingerprint()?.id || 'unknown',
        success,
        error_message: errorMessage,
        created_at: new Date().toISOString()
      }

      this.offlineData.pendingEvents.push(event as AuthEvent)
      await this.saveOfflineData()

    } catch (error) {
      console.error('Failed to queue offline event:', error)
    }
  }

  /**
   * Sync offline data when connection is restored
   */
  async syncOfflineData(): Promise<SyncResult> {
    const result: SyncResult = {
      success: false,
      eventsProcessed: 0,
      errors: [],
      lastSync: new Date().toISOString()
    }

    try {
      if (!this.isOnline || !this.offlineData) {
        result.errors.push('Not online or no offline data')
        return result
      }

      // Sync pending authentication events
      if (this.offlineData.pendingEvents.length > 0) {
        for (const event of this.offlineData.pendingEvents) {
          try {
            // Get current salon_id from active session
            const currentSession = await AsyncStorage.getItem('auth_session')
            if (currentSession) {
              const session: AuthSession = JSON.parse(currentSession)
              event.salon_id = session.profile.salon_id
            }

            // Insert event to database
            const { error } = await supabase.from('auth_events').insert(event)
            if (error) {
              result.errors.push(`Failed to sync event: ${error.message}`)
            } else {
              result.eventsProcessed++
            }
          } catch (error) {
            result.errors.push(`Event sync error: ${error}`)
          }
        }

        // Clear processed events
        this.offlineData.pendingEvents = []
      }

      // Update sync timestamp
      this.offlineData.lastSync = result.lastSync
      await this.saveOfflineData()

      result.success = result.errors.length === 0
      console.log(`Offline sync completed: ${result.eventsProcessed} events processed`)

      return result

    } catch (error) {
      console.error('Offline sync error:', error)
      result.errors.push(`Sync failed: ${error}`)
      return result
    }
  }

  /**
   * Start periodic sync timer
   */
  private startSyncTimer(): void {
    // Sync every 5 minutes when online
    this.syncTimer = setInterval(async () => {
      if (this.isOnline) {
        await this.syncOfflineData()
      }
    }, 5 * 60 * 1000)
  }

  /**
   * Clear offline data
   */
  async clearOfflineData(): Promise<void> {
    try {
      await AsyncStorage.removeItem('offline_auth_data')
      this.offlineData = null
      
      if (this.syncTimer) {
        clearInterval(this.syncTimer)
        this.syncTimer = null
      }

    } catch (error) {
      console.error('Failed to clear offline data:', error)
    }
  }

  /**
   * Get offline status summary
   */
  getOfflineStatus(): {
    isOnline: boolean
    connectivity: ConnectivityStatus | null
    capabilities: OfflineAuthData['offlineCapabilities'] | null
    pendingEvents: number
    lastSync: string | null
  } {
    return {
      isOnline: this.isOnline,
      connectivity: this.connectivityStatus,
      capabilities: this.offlineData?.offlineCapabilities || null,
      pendingEvents: this.offlineData?.pendingEvents.length || 0,
      lastSync: this.offlineData?.lastSync || null
    }
  }

  /**
   * Force sync offline data
   */
  async forceSyncOfflineData(): Promise<SyncResult> {
    return await this.syncOfflineData()
  }

  /**
   * Cleanup old cached data
   */
  async cleanupOldData(): Promise<void> {
    try {
      if (!this.offlineData) return

      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - 7) // Keep 7 days

      // Remove old cached sessions
      this.offlineData.cachedSessions = this.offlineData.cachedSessions.filter(
        session => new Date(session.created_at) > cutoffDate
      )

      // Remove old events (keep for sync)
      const recentEvents = this.offlineData.pendingEvents.filter(
        event => new Date(event.created_at) > cutoffDate
      )
      this.offlineData.pendingEvents = recentEvents

      await this.saveOfflineData()

    } catch (error) {
      console.error('Failed to cleanup old data:', error)
    }
  }
}

/**
 * Singleton instance
 */
export const offlineAuthService = new OfflineAuthService()
export default offlineAuthService