/**
 * Remote Telemetry System
 * Silent performance monitoring for production iPad POS systems
 * 
 * Features:
 * - Background telemetry collection
 * - Batch upload with retry logic
 * - Offline queue for intermittent connectivity
 * - Zero user impact design
 * - Privacy-focused data collection
 */

import AsyncStorage from '@react-native-async-storage/async-storage'
import NetInfo from '@react-native-community/netinfo'
import { AppState } from 'react-native'

interface TelemetryEvent {
  eventType: 'performance' | 'error' | 'usage' | 'system'
  eventId: string
  timestamp: Date
  salonId: string
  staffId: string
  deviceId: string
  sessionId: string
  data: Record<string, any>
  severity: 'info' | 'warning' | 'error' | 'critical'
}

interface TelemetryConfig {
  apiEndpoint: string
  apiKey: string
  batchSize: number
  uploadInterval: number // ms
  maxQueueSize: number
  enableInProduction: boolean
  enableOfflineQueue: boolean
  retryAttempts: number
  retryDelay: number // ms
}

interface TelemetryStats {
  eventsSent: number
  eventsQueued: number
  uploadSuccesses: number
  uploadFailures: number
  lastUpload: Date | null
  queueSize: number
}

interface PerformanceTelemetryData {
  operationType: string
  duration: number
  memoryUsage: number
  frameRate: number
  networkLatency: number
  success: boolean
  errorCode?: string | undefined
  operationData?: Record<string, any> | undefined
}

interface SystemTelemetryData {
  deviceModel: string
  osVersion: string
  appVersion: string
  availableMemory: number
  batteryLevel?: number
  networkType: string
  sessionDuration: number
  activeFeatures: string[]
}

interface UsageTelemetryData {
  featureName: string
  actionType: string
  duration: number
  interactionCount: number
  completionStatus: 'success' | 'abandoned' | 'error'
  context?: Record<string, any> | undefined
}

const DEFAULT_CONFIG: TelemetryConfig = {
  apiEndpoint: 'https://telemetry.salonx.app/api/events',
  apiKey: '',
  batchSize: 50,
  uploadInterval: 300000, // 5 minutes
  maxQueueSize: 1000,
  enableInProduction: true,
  enableOfflineQueue: true,
  retryAttempts: 3,
  retryDelay: 5000 // 5 seconds
}

/**
 * Remote Telemetry Manager
 * Handles secure, background collection and transmission of performance data
 */
class RemoteTelemetryManager {
  private config: TelemetryConfig
  private eventQueue: TelemetryEvent[] = []
  private uploadTimer?: NodeJS.Timeout
  private sessionId: string
  private stats: TelemetryStats
  private isOnline: boolean = true
  private uploadInProgress: boolean = false

  constructor(config: Partial<TelemetryConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
    this.sessionId = this.generateSessionId()
    this.stats = {
      eventsSent: 0,
      eventsQueued: 0,
      uploadSuccesses: 0,
      uploadFailures: 0,
      lastUpload: null,
      queueSize: 0
    }

    this.initialize()
  }

  /**
   * Initialize telemetry system
   */
  private async initialize(): Promise<void> {
    // Load persisted queue
    await this.loadPersistedQueue()

    // Setup network monitoring
    this.setupNetworkMonitoring()

    // Setup app state monitoring
    this.setupAppStateMonitoring()

    // Start upload timer
    this.startUploadTimer()

    // Load stats
    await this.loadStats()
  }

  /**
   * Track performance event
   */
  trackPerformance(data: PerformanceTelemetryData, salonId: string, staffId: string): void {
    if (!this.shouldCollectTelemetry()) return

    const event: TelemetryEvent = {
      eventType: 'performance',
      eventId: this.generateEventId(),
      timestamp: new Date(),
      salonId,
      staffId,
      deviceId: this.getDeviceId(),
      sessionId: this.sessionId,
      data: this.sanitizeData(data),
      severity: data.success ? 'info' : data.duration > 1000 ? 'warning' : 'error'
    }

    this.queueEvent(event)
  }

  /**
   * Track system event
   */
  trackSystem(data: SystemTelemetryData, salonId: string, staffId: string): void {
    if (!this.shouldCollectTelemetry()) return

    const event: TelemetryEvent = {
      eventType: 'system',
      eventId: this.generateEventId(),
      timestamp: new Date(),
      salonId,
      staffId,
      deviceId: this.getDeviceId(),
      sessionId: this.sessionId,
      data: this.sanitizeData(data),
      severity: 'info'
    }

    this.queueEvent(event)
  }

  /**
   * Track usage event
   */
  trackUsage(data: UsageTelemetryData, salonId: string, staffId: string): void {
    if (!this.shouldCollectTelemetry()) return

    const event: TelemetryEvent = {
      eventType: 'usage',
      eventId: this.generateEventId(),
      timestamp: new Date(),
      salonId,
      staffId,
      deviceId: this.getDeviceId(),
      sessionId: this.sessionId,
      data: this.sanitizeData(data),
      severity: data.completionStatus === 'error' ? 'warning' : 'info'
    }

    this.queueEvent(event)
  }

  /**
   * Track error event
   */
  trackError(error: Error, context: Record<string, any>, salonId: string, staffId: string): void {
    if (!this.shouldCollectTelemetry()) return

    const event: TelemetryEvent = {
      eventType: 'error',
      eventId: this.generateEventId(),
      timestamp: new Date(),
      salonId,
      staffId,
      deviceId: this.getDeviceId(),
      sessionId: this.sessionId,
      data: this.sanitizeData({
        message: error.message,
        stack: error.stack?.split('\n').slice(0, 10).join('\n'), // Limit stack trace
        name: error.name,
        context: this.sanitizeData(context)
      }),
      severity: 'error'
    }

    this.queueEvent(event)
  }

  /**
   * Queue event for upload
   */
  private queueEvent(event: TelemetryEvent): void {
    this.eventQueue.push(event)
    this.stats.eventsQueued++

    // Enforce queue size limit
    if (this.eventQueue.length > this.config.maxQueueSize) {
      this.eventQueue = this.eventQueue.slice(-this.config.maxQueueSize)
    }

    this.stats.queueSize = this.eventQueue.length

    // Persist queue periodically
    if (this.eventQueue.length % 10 === 0) {
      this.persistQueue()
    }

    // Upload immediately if queue is full or critical event
    if (this.eventQueue.length >= this.config.batchSize || event.severity === 'critical') {
      this.uploadEvents()
    }
  }

  /**
   * Upload events to remote endpoint
   */
  private async uploadEvents(): Promise<void> {
    if (!this.isOnline || this.uploadInProgress || this.eventQueue.length === 0) {
      return
    }

    if (!this.config.apiKey || !this.config.apiEndpoint) {
      console.warn('Telemetry: API key or endpoint not configured')
      return
    }

    this.uploadInProgress = true

    try {
      const eventsToUpload = this.eventQueue.splice(0, this.config.batchSize)
      
      const payload = {
        events: eventsToUpload,
        metadata: {
          uploadTimestamp: new Date(),
          batchSize: eventsToUpload.length,
          appVersion: this.getAppVersion(),
          deviceInfo: await this.getDeviceInfo()
        }
      }

      const response = await this.sendTelemetryBatch(payload)

      if (response.ok) {
        this.stats.eventsSent += eventsToUpload.length
        this.stats.uploadSuccesses++
        this.stats.lastUpload = new Date()
        this.stats.queueSize = this.eventQueue.length
      } else {
        // Return events to queue for retry
        this.eventQueue.unshift(...eventsToUpload)
        this.stats.uploadFailures++
        
        // Retry with exponential backoff
        setTimeout(() => {
          this.uploadEvents()
        }, this.config.retryDelay * Math.pow(2, this.stats.uploadFailures % 5))
      }
    } catch (error) {
      this.stats.uploadFailures++
      console.warn('Telemetry upload failed:', error)
    } finally {
      this.uploadInProgress = false
      await this.saveStats()
    }
  }

  /**
   * Send telemetry batch to server
   */
  private async sendTelemetryBatch(payload: any): Promise<Response> {
    return fetch(this.config.apiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
        'X-Client-Type': 'salonx-tablet',
        'X-Client-Version': this.getAppVersion()
      },
      body: JSON.stringify(payload)
    })
  }

  /**
   * Setup network monitoring
   */
  private setupNetworkMonitoring(): void {
    NetInfo.addEventListener((state: any) => {
      const wasOnline = this.isOnline
      this.isOnline = state.isConnected === true

      // Upload queued events when coming back online
      if (!wasOnline && this.isOnline && this.eventQueue.length > 0) {
        setTimeout(() => {
          this.uploadEvents()
        }, 2000) // Wait 2 seconds after connectivity restored
      }
    })
  }

  /**
   * Setup app state monitoring
   */
  private setupAppStateMonitoring(): void {
    AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'background') {
        // Upload remaining events before going to background
        this.uploadEvents()
        this.persistQueue()
      } else if (nextAppState === 'active') {
        // Resume upload timer
        this.startUploadTimer()
      }
    })
  }

  /**
   * Start upload timer
   */
  private startUploadTimer(): void {
    if (this.uploadTimer) {
      clearInterval(this.uploadTimer)
    }

    this.uploadTimer = setInterval(() => {
      this.uploadEvents()
    }, this.config.uploadInterval)
  }

  /**
   * Persist event queue to storage
   */
  private async persistQueue(): Promise<void> {
    try {
      const queueData = {
        events: this.eventQueue.slice(-500), // Keep last 500 events
        timestamp: new Date()
      }
      await AsyncStorage.setItem('telemetry_queue', JSON.stringify(queueData))
    } catch (error) {
      console.warn('Failed to persist telemetry queue:', error)
    }
  }

  /**
   * Load persisted queue from storage
   */
  private async loadPersistedQueue(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('telemetry_queue')
      if (stored) {
        const queueData = JSON.parse(stored)
        this.eventQueue = queueData.events || []
        this.stats.queueSize = this.eventQueue.length
      }
    } catch (error) {
      console.warn('Failed to load persisted telemetry queue:', error)
    }
  }

  /**
   * Save telemetry stats
   */
  private async saveStats(): Promise<void> {
    try {
      await AsyncStorage.setItem('telemetry_stats', JSON.stringify(this.stats))
    } catch (error) {
      console.warn('Failed to save telemetry stats:', error)
    }
  }

  /**
   * Load telemetry stats
   */
  private async loadStats(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('telemetry_stats')
      if (stored) {
        const loadedStats = JSON.parse(stored)
        this.stats = { ...this.stats, ...loadedStats }
        if (this.stats.lastUpload) {
          this.stats.lastUpload = new Date(this.stats.lastUpload)
        }
      }
    } catch (error) {
      console.warn('Failed to load telemetry stats:', error)
    }
  }

  /**
   * Check if telemetry should be collected
   */
  private shouldCollectTelemetry(): boolean {
    return this.config.enableInProduction && this.config.apiKey.length > 0
  }

  /**
   * Sanitize data to remove sensitive information
   */
  private sanitizeData(data: any): any {
    if (!data || typeof data !== 'object') {
      return data
    }

    const sanitized = { ...data }
    const sensitiveKeys = ['password', 'token', 'key', 'secret', 'auth', 'credentials']

    // Remove sensitive keys
    for (const key of Object.keys(sanitized)) {
      if (sensitiveKeys.some(sensitive => key.toLowerCase().includes(sensitive))) {
        sanitized[key] = '[REDACTED]'
      } else if (typeof sanitized[key] === 'object') {
        sanitized[key] = this.sanitizeData(sanitized[key])
      }
    }

    return sanitized
  }

  /**
   * Generate unique session ID
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  /**
   * Generate unique event ID
   */
  private generateEventId(): string {
    return `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  /**
   * Get device ID (anonymized)
   */
  private getDeviceId(): string {
    // Use a hash of device characteristics for privacy
    return 'device_' + Math.random().toString(36).substr(2, 16)
  }

  /**
   * Get app version
   */
  private getAppVersion(): string {
    // This would typically come from package.json or native module
    return '1.0.0'
  }

  /**
   * Get device information
   */
  private async getDeviceInfo(): Promise<Record<string, any>> {
    return {
      platform: 'ios',
      model: 'iPad',
      osVersion: '17.0',
      appVersion: this.getAppVersion(),
      timestamp: new Date()
    }
  }

  /**
   * Get current telemetry statistics
   */
  getStats(): TelemetryStats {
    return { ...this.stats }
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<TelemetryConfig>): void {
    this.config = { ...this.config, ...newConfig }
    
    // Restart timer if interval changed
    if (newConfig.uploadInterval) {
      this.startUploadTimer()
    }
  }

  /**
   * Force upload all queued events
   */
  async forceUpload(): Promise<void> {
    await this.uploadEvents()
  }

  /**
   * Clear all telemetry data
   */
  async clearData(): Promise<void> {
    this.eventQueue = []
    this.stats = {
      eventsSent: 0,
      eventsQueued: 0,
      uploadSuccesses: 0,
      uploadFailures: 0,
      lastUpload: null,
      queueSize: 0
    }
    
    await AsyncStorage.removeItem('telemetry_queue')
    await AsyncStorage.removeItem('telemetry_stats')
  }

  /**
   * Destroy telemetry manager
   */
  destroy(): void {
    if (this.uploadTimer) {
      clearInterval(this.uploadTimer)
    }
    
    // Upload remaining events
    this.uploadEvents()
    this.persistQueue()
  }
}

/**
 * Global telemetry manager instance
 */
export const telemetryManager = new RemoteTelemetryManager()

/**
 * Telemetry utilities
 */
export const TelemetryUtils = {
  /**
   * Track POS operation performance
   */
  trackPOSOperation(
    operationType: string,
    duration: number,
    success: boolean,
    salonId: string,
    staffId: string,
    additionalData?: Record<string, any>
  ): void {
    telemetryManager.trackPerformance({
      operationType,
      duration,
      memoryUsage: 0, // Will be filled by performance monitor
      frameRate: 0,
      networkLatency: 0,
      success,
      operationData: additionalData
    }, salonId, staffId)
  },

  /**
   * Track feature usage
   */
  trackFeatureUsage(
    featureName: string,
    actionType: string,
    duration: number,
    success: boolean,
    salonId: string,
    staffId: string,
    context?: Record<string, any>
  ): void {
    telemetryManager.trackUsage({
      featureName,
      actionType,
      duration,
      interactionCount: 1,
      completionStatus: success ? 'success' : 'error',
      context
    }, salonId, staffId)
  },

  /**
   * Track system health
   */
  trackSystemHealth(
    memoryUsage: number,
    frameRate: number,
    networkLatency: number,
    salonId: string,
    staffId: string
  ): void {
    telemetryManager.trackSystem({
      deviceModel: 'iPad',
      osVersion: '17.0',
      appVersion: '1.0.0',
      availableMemory: memoryUsage,
      networkType: 'wifi',
      sessionDuration: Date.now(),
      activeFeatures: ['pos', 'appointments']
    }, salonId, staffId)
  },

  /**
   * Initialize telemetry with configuration
   */
  initialize(config: Partial<TelemetryConfig>): void {
    telemetryManager.updateConfig(config)
  }
}

export type { 
  TelemetryEvent, 
  TelemetryConfig, 
  TelemetryStats,
  PerformanceTelemetryData,
  SystemTelemetryData,
  UsageTelemetryData
}