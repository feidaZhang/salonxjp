/**
 * Structured Logging Hook - Application-wide Logging Setup
 * 
 * Initializes and manages structured logging throughout the tablet app
 * Automatically configures logging with salon context and user information
 */

import { useEffect, useRef } from 'react'
import { Logger, LogContext } from '../services/LoggingService'
import { initializeApplicationLogging, systemLog } from '../utils/loggingMigration'
import { useAuth } from '../contexts/AuthContext' // Assuming auth hook exists

/**
 * Hook to initialize and manage structured logging
 */
export const useStructuredLogging = () => {
  const isInitialized = useRef(false)
  const { user, salonId } = useAuth() // Get current user and salon context
  
  useEffect(() => {
    const initializeLogging = async () => {
      if (isInitialized.current) {
        return
      }
      
      try {
        const startTime = Date.now()
        
        // Initialize logging service with current context
        await initializeApplicationLogging(salonId, user?.id)
        
        // Update salon context if user changes
        if (salonId && user?.id) {
          Logger.setSalonContext(salonId, user.id)
        }
        
        const duration = Date.now() - startTime
        
        await systemLog.startup('StructuredLoggingService', duration, {
          salonId,
          userId: user?.id,
          userRole: user?.role,
          appVersion: '1.0.0',
          platform: 'tablet',
          environment: __DEV__ ? 'development' : 'production'
        })
        
        isInitialized.current = true
        
      } catch (error) {
        // Fallback to console if structured logging fails to initialize
        console.error('Failed to initialize structured logging:', error)
      }
    }
    
    initializeLogging()
  }, [salonId, user?.id])
  
  // Update context when salon or user changes
  useEffect(() => {
    if (isInitialized.current && salonId) {
      Logger.setSalonContext(salonId, user?.id)
    }
  }, [salonId, user?.id])
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isInitialized.current) {
        Logger.cleanup().catch(console.error)
      }
    }
  }, [])
  
  return {
    isLoggingInitialized: isInitialized.current,
    salonId,
    userId: user?.id
  }
}

/**
 * Development-only hook to access logging utilities
 */
export const useLoggingDevTools = () => {
  if (!__DEV__) {
    return null
  }
  
  return {
    getCurrentLogs: () => Logger.getCurrentLogs(),
    clearLogs: () => Logger.clearLogs(),
    testLog: async (message: string) => {
      await Logger.info(LogContext.SYSTEM, `テストログ: ${message}`, {
        timestamp: new Date().toISOString(),
        testMode: true
      })
    }
  }
}