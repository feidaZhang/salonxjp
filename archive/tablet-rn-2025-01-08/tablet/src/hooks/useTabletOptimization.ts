/**
 * Tablet-Specific Performance Optimization Hook
 * Optimized for iPad 9th/10th generation with A13/A14 chips
 * 
 * Key Optimizations:
 * - Touch responsiveness <50ms target
 * - Battery-efficient operations
 * - iPad-specific gesture handling
 * - Orientation-aware performance tuning
 * - Memory management for long sessions
 */

import { useEffect, useRef, useCallback, useState } from 'react'
import { 
  Dimensions, 
  DeviceEventEmitter,
  PanResponder,
  Vibration,
  AppState
} from 'react-native'
import * as Haptics from 'expo-haptics'
import * as ScreenOrientation from 'expo-screen-orientation'
import { performanceMonitor } from '../utils/performance/PerformanceMonitor'

interface TabletMetrics {
  touchResponseTime: number
  batteryLevel: number
  isLowPowerMode: boolean
  thermalState: 'nominal' | 'fair' | 'serious' | 'critical'
  memoryPressure: number
  networkType: string
  orientation: 'portrait' | 'landscape'
  screenDensity: number
  refreshRate: number
}

interface TouchMetrics {
  averageResponseTime: number
  slowResponses: number
  totalTouches: number
  lastTouchTime: number
  touchAccuracy: number
}

interface TabletOptimizationOptions {
  enableTouchOptimization?: boolean
  enableBatteryOptimization?: boolean
  enableThermalMonitoring?: boolean
  enableOrientationOptimization?: boolean
  touchResponseThreshold?: number // Target touch response time in ms
  memoryPressureThreshold?: number // MB
  thermalThrottleThreshold?: 'fair' | 'serious' | 'critical'
  lowBatteryThreshold?: number // Percentage
}

interface GestureOptimization {
  enableHapticFeedback: boolean
  touchSensitivity: 'low' | 'normal' | 'high'
  scrollAcceleration: number
  tapAccuracy: number
}

const DEFAULT_OPTIONS: TabletOptimizationOptions = {
  enableTouchOptimization: true,
  enableBatteryOptimization: true,
  enableThermalMonitoring: true,
  enableOrientationOptimization: true,
  touchResponseThreshold: 50, // 50ms target
  memoryPressureThreshold: 150, // 150MB
  thermalThrottleThreshold: 'serious',
  lowBatteryThreshold: 20 // 20%
}

/**
 * Tablet-Specific Performance Optimization Hook
 * Handles iPad-specific performance optimizations and monitoring
 */
export const useTabletOptimization = (options: TabletOptimizationOptions = {}) => {
  const config = { ...DEFAULT_OPTIONS, ...options }
  
  // Tablet metrics state
  const [tabletMetrics, setTabletMetrics] = useState<TabletMetrics>({
    touchResponseTime: 0,
    batteryLevel: 100,
    isLowPowerMode: false,
    thermalState: 'nominal',
    memoryPressure: 0,
    networkType: 'wifi',
    orientation: 'landscape',
    screenDensity: 2.0,
    refreshRate: 60
  })
  
  const [touchMetrics, setTouchMetrics] = useState<TouchMetrics>({
    averageResponseTime: 0,
    slowResponses: 0,
    totalTouches: 0,
    lastTouchTime: 0,
    touchAccuracy: 100
  })
  
  const [gestureOptimization, setGestureOptimization] = useState<GestureOptimization>({
    enableHapticFeedback: true,
    touchSensitivity: 'normal',
    scrollAcceleration: 1.0,
    tapAccuracy: 95
  })
  
  const [isOptimizationActive, setIsOptimizationActive] = useState(true)
  const [performanceAlerts, setPerformanceAlerts] = useState<string[]>([])
  
  // Performance tracking references
  const touchStartTimesRef = useRef<Map<number, number>>(new Map())
  const touchResponseHistoryRef = useRef<number[]>([])
  const thermalHistoryRef = useRef<string[]>([])
  const batteryHistoryRef = useRef<number[]>([])
  const orientationRef = useRef<'portrait' | 'landscape'>('landscape')
  const performanceIntervalRef = useRef<NodeJS.Timeout>()
  const touchPanResponderRef = useRef<any>()

  /**
   * Initialize tablet optimizations
   */
  useEffect(() => {
    initializeTabletOptimizations()
    
    return () => {
      cleanup()
    }
  }, [])

  /**
   * Initialize all tablet-specific optimizations
   */
  const initializeTabletOptimizations = useCallback(async () => {
    console.log('🎯 Initializing iPad-specific optimizations...')
    
    try {
      // Detect device capabilities
      await detectDeviceCapabilities()
      
      // Setup touch optimization
      if (config.enableTouchOptimization) {
        setupTouchOptimization()
      }
      
      // Setup battery monitoring
      if (config.enableBatteryOptimization) {
        setupBatteryOptimization()
      }
      
      // Setup thermal monitoring
      if (config.enableThermalMonitoring) {
        setupThermalMonitoring()
      }
      
      // Setup orientation optimization
      if (config.enableOrientationOptimization) {
        setupOrientationOptimization()
      }
      
      // Start performance monitoring
      startPerformanceMonitoring()
      
      setIsOptimizationActive(true)
      console.log('✅ iPad optimizations initialized successfully')
      
    } catch (error) {
      console.error('❌ Failed to initialize tablet optimizations:', error)
      setIsOptimizationActive(false)
    }
  }, [config])

  /**
   * Detect iPad device capabilities
   */
  const detectDeviceCapabilities = useCallback(async () => {
    const { width, height } = Dimensions.get('screen')
    const isLandscape = width > height
    
    // Detect screen density (iPad specific)
    const screenDensity = Dimensions.get('screen').scale
    
    // Estimate refresh rate (most iPads are 60Hz, Pro models can be 120Hz)
    const refreshRate = screenDensity > 2.5 ? 120 : 60
    
    setTabletMetrics(prev => ({
      ...prev,
      orientation: isLandscape ? 'landscape' : 'portrait',
      screenDensity,
      refreshRate
    }))
    
    orientationRef.current = isLandscape ? 'landscape' : 'portrait'
    
    console.log('📱 Device capabilities detected:', {
      screenSize: `${width}x${height}`,
      density: screenDensity,
      refreshRate,
      orientation: isLandscape ? 'landscape' : 'portrait'
    })
  }, [])

  /**
   * Setup touch responsiveness optimization
   */
  const setupTouchOptimization = useCallback(() => {
    // Create pan responder for touch monitoring
    touchPanResponderRef.current = PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: () => false,
      onPanResponderGrant: (evt) => {
        const touchId = evt.nativeEvent.identifier
        const startTime = performance.now()
        touchStartTimesRef.current.set(touchId, startTime)
        
        // Track touch start
        setTouchMetrics(prev => ({
          ...prev,
          totalTouches: prev.totalTouches + 1,
          lastTouchTime: Date.now()
        }))
      },
      onPanResponderRelease: (evt) => {
        const touchId = evt.nativeEvent.identifier
        const startTime = touchStartTimesRef.current.get(touchId)
        
        if (startTime) {
          const responseTime = performance.now() - startTime
          recordTouchResponse(responseTime)
          touchStartTimesRef.current.delete(touchId)
        }
      },
      onPanResponderTerminate: (evt) => {
        const touchId = evt.nativeEvent.identifier
        touchStartTimesRef.current.delete(touchId)
      }
    })
    
    console.log('👆 Touch optimization enabled')
  }, [])

  /**
   * Record touch response time
   */
  const recordTouchResponse = useCallback((responseTime: number) => {
    // Add to history (keep last 100)
    touchResponseHistoryRef.current.push(responseTime)
    if (touchResponseHistoryRef.current.length > 100) {
      touchResponseHistoryRef.current = touchResponseHistoryRef.current.slice(-100)
    }
    
    // Calculate metrics
    const history = touchResponseHistoryRef.current
    const averageResponseTime = history.reduce((sum, time) => sum + time, 0) / history.length
    const slowResponses = history.filter(time => time > config.touchResponseThreshold!).length
    
    setTouchMetrics(prev => ({
      ...prev,
      averageResponseTime,
      slowResponses,
      touchAccuracy: Math.max(0, 100 - (slowResponses / history.length) * 100)
    }))
    
    setTabletMetrics(prev => ({
      ...prev,
      touchResponseTime: responseTime
    }))
    
    // Alert on slow touch response
    if (responseTime > config.touchResponseThreshold! * 1.5) {
      addPerformanceAlert(`Slow touch response: ${responseTime.toFixed(1)}ms`)
      
      // Trigger optimization
      optimizeTouchPerformance()
    }
    
    // Track with performance monitor
    performanceMonitor.logEvent('touch_response', responseTime, {
      threshold: config.touchResponseThreshold,
      touchId: Date.now()
    })
  }, [config.touchResponseThreshold])

  /**
   * Setup battery optimization
   */
  const setupBatteryOptimization = useCallback(() => {
    // Monitor app state for battery optimization
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'background') {
        optimizeForBattery(true)
      } else if (nextAppState === 'active') {
        optimizeForBattery(false)
      }
    }
    
    const appStateSubscription = AppState.addEventListener('change', handleAppStateChange)
    
    // Periodic battery level check (mock - would use actual battery API)
    const checkBatteryLevel = () => {
      // Mock battery level detection
      const mockBatteryLevel = 85 - (Date.now() % 100000) / 1000
      const isLowPowerMode = mockBatteryLevel < config.lowBatteryThreshold!
      
      setBatteryLevel(Math.max(10, Math.min(100, mockBatteryLevel)))
      setLowPowerMode(isLowPowerMode)
      
      if (isLowPowerMode && gestureOptimization.enableHapticFeedback) {
        // Disable haptics to save battery
        setGestureOptimization(prev => ({
          ...prev,
          enableHapticFeedback: false
        }))
        
        addPerformanceAlert('Low power mode: Haptics disabled')
      }
    }
    
    // Check battery every 30 seconds
    const batteryInterval = setInterval(checkBatteryLevel, 30000)
    checkBatteryLevel() // Initial check
    
    // Cleanup function
    return () => {
      appStateSubscription?.remove()
      clearInterval(batteryInterval)
    }
  }, [config.lowBatteryThreshold, gestureOptimization.enableHapticFeedback])

  /**
   * Setup thermal monitoring
   */
  const setupThermalMonitoring = useCallback(() => {
    // Mock thermal state monitoring (would use actual thermal API)
    const checkThermalState = () => {
      // Mock thermal states based on time and usage
      const thermalStates: TabletMetrics['thermalState'][] = ['nominal', 'fair', 'serious', 'critical']
      const mockThermalIndex = Math.floor((Date.now() / 60000) % 4) // Change every minute for demo
      const thermalState = thermalStates[mockThermalIndex] || 'nominal'
      
      setTabletMetrics(prev => ({
        ...prev,
        thermalState
      }))
      
      // Record thermal history
      thermalHistoryRef.current.push(thermalState)
      if (thermalHistoryRef.current.length > 60) {
        thermalHistoryRef.current = thermalHistoryRef.current.slice(-60)
      }
      
      // Handle thermal throttling
      if (thermalState === config.thermalThrottleThreshold || thermalState === 'critical') {
        handleThermalThrottling(thermalState)
      }
    }
    
    // Check thermal state every 10 seconds
    const thermalInterval = setInterval(checkThermalState, 10000)
    checkThermalState() // Initial check
    
    return () => clearInterval(thermalInterval)
  }, [config.thermalThrottleThreshold])

  /**
   * Handle thermal throttling
   */
  const handleThermalThrottling = useCallback((thermalState: string) => {
    console.warn(`🌡️ Thermal throttling activated: ${thermalState}`)
    
    if (thermalState === 'serious' || thermalState === 'critical') {
      // Reduce performance to cool down
      setGestureOptimization(prev => ({
        ...prev,
        enableHapticFeedback: false,
        scrollAcceleration: 0.5,
        touchSensitivity: 'low'
      }))
      
      // Reduce refresh operations
      if (performanceIntervalRef.current) {
        clearInterval(performanceIntervalRef.current)
        // Restart with longer interval
        startPerformanceMonitoring(30000) // 30 second intervals instead of 10
      }
      
      addPerformanceAlert(`Thermal throttling: ${thermalState} - Performance reduced`)
      
      // Trigger memory cleanup to reduce heat
      performanceMonitor.triggerOptimization()
    }
  }, [])

  /**
   * Setup orientation-aware optimization
   */
  const setupOrientationOptimization = useCallback(() => {
    const handleOrientationChange = ({ orientation }: any) => {
      const newOrientation = orientation.includes('landscape') ? 'landscape' : 'portrait'
      
      if (orientationRef.current !== newOrientation) {
        console.log(`📱 Orientation changed to ${newOrientation}`)
        
        orientationRef.current = newOrientation
        setTabletMetrics(prev => ({
          ...prev,
          orientation: newOrientation
        }))
        
        // Optimize for new orientation
        optimizeForOrientation(newOrientation)
      }
    }
    
    // Subscribe to orientation changes
    const subscription = ScreenOrientation.addOrientationChangeListener(handleOrientationChange)
    
    return () => subscription?.remove()
  }, [])

  /**
   * Optimize for specific orientation
   */
  const optimizeForOrientation = useCallback((orientation: 'portrait' | 'landscape') => {
    if (orientation === 'landscape') {
      // Landscape optimizations for POS usage
      setGestureOptimization(prev => ({
        ...prev,
        touchSensitivity: 'high',
        scrollAcceleration: 1.2,
        tapAccuracy: 98
      }))
    } else {
      // Portrait optimizations
      setGestureOptimization(prev => ({
        ...prev,
        touchSensitivity: 'normal',
        scrollAcceleration: 1.0,
        tapAccuracy: 95
      }))
    }
    
    console.log(`🔄 Optimized for ${orientation} mode`)
  }, [])

  /**
   * Start performance monitoring
   */
  const startPerformanceMonitoring = useCallback((interval: number = 10000) => {
    if (performanceIntervalRef.current) {
      clearInterval(performanceIntervalRef.current)
    }
    
    performanceIntervalRef.current = setInterval(() => {
      monitorPerformanceMetrics()
    }, interval)
    
    console.log(`📊 Performance monitoring started (${interval}ms interval)`)
  }, [])

  /**
   * Monitor performance metrics
   */
  const monitorPerformanceMetrics = useCallback(() => {
    // Mock memory pressure monitoring
    const mockMemoryUsage = 100 + Math.random() * 50 // 100-150MB
    
    setTabletMetrics(prev => ({
      ...prev,
      memoryPressure: mockMemoryUsage
    }))
    
    // Check memory pressure
    if (mockMemoryUsage > config.memoryPressureThreshold!) {
      addPerformanceAlert(`High memory usage: ${mockMemoryUsage.toFixed(1)}MB`)
      
      // Trigger memory optimization
      performanceMonitor.triggerOptimization()
    }
    
    // Emit performance event
    DeviceEventEmitter.emit('tabletPerformanceUpdate', {
      tabletMetrics,
      touchMetrics,
      gestureOptimization,
      timestamp: Date.now()
    })
  }, [config.memoryPressureThreshold, tabletMetrics, touchMetrics, gestureOptimization])

  /**
   * Optimize touch performance
   */
  const optimizeTouchPerformance = useCallback(() => {
    // Reduce touch sensitivity to improve response time
    setGestureOptimization(prev => ({
      ...prev,
      touchSensitivity: prev.touchSensitivity === 'high' ? 'normal' : 'low'
    }))
    
    // Disable haptics temporarily if needed
    if (touchMetrics.averageResponseTime > config.touchResponseThreshold! * 2) {
      setGestureOptimization(prev => ({
        ...prev,
        enableHapticFeedback: false
      }))
      
      // Re-enable after 30 seconds
      setTimeout(() => {
        setGestureOptimization(prev => ({
          ...prev,
          enableHapticFeedback: true
        }))
      }, 30000)
    }
    
    console.log('👆 Touch performance optimized')
  }, [config.touchResponseThreshold, touchMetrics.averageResponseTime])

  /**
   * Optimize for battery usage
   */
  const optimizeForBattery = useCallback((isBackground: boolean) => {
    if (isBackground) {
      // Background optimizations
      setGestureOptimization(prev => ({
        ...prev,
        enableHapticFeedback: false,
        scrollAcceleration: 0.8
      }))
      
      // Reduce monitoring frequency
      if (performanceIntervalRef.current) {
        clearInterval(performanceIntervalRef.current)
        startPerformanceMonitoring(60000) // 1 minute intervals
      }
      
    } else {
      // Restore active optimizations
      setGestureOptimization(prev => ({
        ...prev,
        enableHapticFeedback: !tabletMetrics.isLowPowerMode,
        scrollAcceleration: 1.0
      }))
      
      // Restore normal monitoring
      if (performanceIntervalRef.current) {
        clearInterval(performanceIntervalRef.current)
        startPerformanceMonitoring(10000) // 10 second intervals
      }
    }
    
    console.log(`🔋 Battery optimization: ${isBackground ? 'background' : 'active'} mode`)
  }, [tabletMetrics.isLowPowerMode])

  /**
   * Set battery level with validation
   */
  const setBatteryLevel = useCallback((level: number) => {
    const validLevel = Math.max(0, Math.min(100, level))
    
    setTabletMetrics(prev => ({
      ...prev,
      batteryLevel: validLevel
    }))
    
    // Record battery history
    batteryHistoryRef.current.push(validLevel)
    if (batteryHistoryRef.current.length > 100) {
      batteryHistoryRef.current = batteryHistoryRef.current.slice(-100)
    }
  }, [])

  /**
   * Set low power mode
   */
  const setLowPowerMode = useCallback((isLowPower: boolean) => {
    setTabletMetrics(prev => ({
      ...prev,
      isLowPowerMode: isLowPower
    }))
    
    if (isLowPower) {
      optimizeForBattery(false) // Apply battery optimizations
    }
  }, [])

  /**
   * Add performance alert
   */
  const addPerformanceAlert = useCallback((alert: string) => {
    setPerformanceAlerts(prev => [...prev.slice(-9), alert]) // Keep last 10 alerts
    
    console.warn(`⚠️ Performance Alert: ${alert}`)
    
    // Emit alert event
    DeviceEventEmitter.emit('tabletPerformanceAlert', {
      alert,
      timestamp: Date.now(),
      metrics: tabletMetrics
    })
  }, [tabletMetrics])

  /**
   * Clear performance alerts
   */
  const clearPerformanceAlerts = useCallback(() => {
    setPerformanceAlerts([])
  }, [])

  /**
   * Force performance optimization
   */
  const forceOptimization = useCallback(() => {
    console.log('🚀 Forcing tablet performance optimization...')
    
    // Reset to optimal settings
    setGestureOptimization({
      enableHapticFeedback: !tabletMetrics.isLowPowerMode && tabletMetrics.thermalState !== 'critical',
      touchSensitivity: 'high',
      scrollAcceleration: 1.2,
      tapAccuracy: 98
    })
    
    // Trigger system optimization
    performanceMonitor.triggerOptimization()
    
    // Clear performance history
    touchResponseHistoryRef.current = []
    thermalHistoryRef.current = []
    
    addPerformanceAlert('Manual optimization triggered')
  }, [tabletMetrics.isLowPowerMode, tabletMetrics.thermalState])

  /**
   * Get comprehensive tablet analytics
   */
  const getTabletAnalytics = useCallback(() => ({
    metrics: tabletMetrics,
    touchMetrics,
    gestureOptimization,
    performanceAlerts,
    isOptimizationActive,
    history: {
      touchResponses: touchResponseHistoryRef.current,
      thermalStates: thermalHistoryRef.current,
      batteryLevels: batteryHistoryRef.current
    },
    capabilities: {
      refreshRate: tabletMetrics.refreshRate,
      screenDensity: tabletMetrics.screenDensity,
      orientation: tabletMetrics.orientation
    }
  }), [tabletMetrics, touchMetrics, gestureOptimization, performanceAlerts, isOptimizationActive])

  /**
   * Cleanup function
   */
  const cleanup = useCallback(() => {
    if (performanceIntervalRef.current) {
      clearInterval(performanceIntervalRef.current)
    }
    
    // Clear references
    touchStartTimesRef.current.clear()
    touchResponseHistoryRef.current = []
    thermalHistoryRef.current = []
    batteryHistoryRef.current = []
    
    console.log('🧹 Tablet optimizations cleaned up')
  }, [])

  return {
    // Metrics
    tabletMetrics,
    touchMetrics,
    gestureOptimization,
    performanceAlerts,
    
    // Status
    isOptimizationActive,
    
    // Controls
    forceOptimization,
    clearPerformanceAlerts,
    
    // Analytics
    getTabletAnalytics,
    
    // Touch responder for monitoring
    touchPanResponder: touchPanResponderRef.current,
    
    // Performance indicators
    isTouchResponsive: touchMetrics.averageResponseTime < config.touchResponseThreshold!,
    isThermalOptimal: tabletMetrics.thermalState === 'nominal' || tabletMetrics.thermalState === 'fair',
    isBatteryOptimal: tabletMetrics.batteryLevel > config.lowBatteryThreshold!,
    isMemoryOptimal: tabletMetrics.memoryPressure < config.memoryPressureThreshold!
  }
}

export type { 
  TabletMetrics, 
  TouchMetrics, 
  GestureOptimization, 
  TabletOptimizationOptions 
}