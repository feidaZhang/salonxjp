/**
 * Startup Performance Optimization Hook
 * Optimized for iPad POS cold start <3 seconds target
 * 
 * Key Optimizations:
 * - Lazy loading of non-critical components
 * - Progressive data loading with priority
 * - Background preloading during idle time
 * - Memory-efficient initialization
 * - Real-time performance monitoring
 */

import { useEffect, useRef, useCallback, useState } from 'react'
import { AppState, InteractionManager } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { performanceMonitor } from '../utils/performance/PerformanceMonitor'

interface StartupMetrics {
  coldStartTime: number
  firstScreenRender: number
  dataLoadComplete: number
  interactionReady: number
  memoryUsage: number
  cacheHitRate: number
  networkLatency: number
  overallStartupTime: number
}

interface StartupPhase {
  name: string
  startTime: number
  endTime?: number
  duration?: number
  status: 'pending' | 'in_progress' | 'completed' | 'failed'
  error?: string
}

interface StartupOptimizationOptions {
  enableBackgroundPreloading?: boolean
  enableProgressiveLoading?: boolean
  enableStartupMetrics?: boolean
  maxStartupTime?: number // Target max startup time in ms
  criticalDataTimeout?: number // Timeout for critical data loading
  preloadScheduleDelay?: number // Delay before starting preloading
}

interface PreloadTask {
  id: string
  priority: 'critical' | 'high' | 'medium' | 'low'
  task: () => Promise<void>
  description: string
  dependencies?: string[]
  timeout?: number
}

const DEFAULT_OPTIONS: StartupOptimizationOptions = {
  enableBackgroundPreloading: true,
  enableProgressiveLoading: true,
  enableStartupMetrics: true,
  maxStartupTime: 3000, // 3 seconds target
  criticalDataTimeout: 2000, // 2 seconds for critical data
  preloadScheduleDelay: 1000 // 1 second delay before preloading
}

/**
 * Startup Performance Optimization Hook
 * Manages cold start performance for iPad POS application
 */
export const useStartupOptimization = (options: StartupOptimizationOptions = {}) => {
  const config = { ...DEFAULT_OPTIONS, ...options }
  
  // Startup state management
  const [isStartupComplete, setIsStartupComplete] = useState(false)
  const [startupProgress, setStartupProgress] = useState(0)
  const [currentPhase, setCurrentPhase] = useState<string>('initializing')
  const [startupMetrics, setStartupMetrics] = useState<StartupMetrics | null>(null)
  const [startupError, setStartupError] = useState<string | null>(null)
  
  // Performance tracking references
  const startupStartTimeRef = useRef<number>(0)
  const phasesRef = useRef<StartupPhase[]>([])
  const preloadTasksRef = useRef<PreloadTask[]>([])
  const backgroundTasksRef = useRef<Set<string>>(new Set())
  const criticalDataLoadedRef = useRef<boolean>(false)
  const interactionReadyRef = useRef<boolean>(false)

  /**
   * Initialize startup optimization
   */
  useEffect(() => {
    initializeStartup()
    
    return () => {
      // Cleanup any pending background tasks
      backgroundTasksRef.current.clear()
    }
  }, [])

  /**
   * Initialize startup process with performance monitoring
   */
  const initializeStartup = useCallback(async () => {
    try {
      startupStartTimeRef.current = performance.now()
      
      // Start performance monitoring
      if (config.enableStartupMetrics) {
        performanceMonitor.startOperation('startup_cold_start', 'cold_start', {
          targetTime: config.maxStartupTime,
          device: 'iPad',
          phase: 'initialization'
        })
      }
      
      // Execute startup phases in sequence
      await executeStartupPhases()
      
    } catch (error) {
      handleStartupError(error as Error)
    }
  }, [config.enableStartupMetrics, config.maxStartupTime])

  /**
   * Execute startup phases with progress tracking
   */
  const executeStartupPhases = useCallback(async () => {
    const phases: StartupPhase[] = [
      { name: 'app_initialization', startTime: performance.now(), status: 'in_progress' },
      { name: 'critical_data_loading', startTime: 0, status: 'pending' },
      { name: 'ui_rendering', startTime: 0, status: 'pending' },
      { name: 'interaction_ready', startTime: 0, status: 'pending' },
      { name: 'background_preloading', startTime: 0, status: 'pending' }
    ]
    
    phasesRef.current = phases
    
    // Phase 1: App Initialization (critical path)
    await executePhase('app_initialization', async () => {
      setCurrentPhase('Initializing app...')
      setStartupProgress(20)
      
      // Load minimal critical configuration
      await loadCriticalConfiguration()
      
      // Initialize core services
      await initializeCoreServices()
    })
    
    // Phase 2: Critical Data Loading (parallel with UI prep)
    await Promise.all([
      executePhase('critical_data_loading', async () => {
        setCurrentPhase('Loading essential data...')
        setStartupProgress(40)
        
        await loadCriticalData()
        criticalDataLoadedRef.current = true
      }),
      
      executePhase('ui_rendering', async () => {
        setCurrentPhase('Preparing interface...')
        
        // Wait for React to complete initial render
        await waitForInitialRender()
      })
    ])
    
    setStartupProgress(70)
    
    // Phase 3: Interaction Ready
    await executePhase('interaction_ready', async () => {
      setCurrentPhase('Enabling interactions...')
      
      // Wait for all interactions to be ready
      await waitForInteractionReady()
      interactionReadyRef.current = true
    })
    
    setStartupProgress(90)
    
    // Phase 4: Background Preloading (non-blocking)
    if (config.enableBackgroundPreloading) {
      executePhase('background_preloading', async () => {
        setCurrentPhase('Optimizing performance...')
        
        // Schedule background preloading
        scheduleBackgroundPreloading()
      }).catch(error => {
        console.warn('Background preloading failed:', error)
      })
    }
    
    // Complete startup
    await completeStartup()
  }, [config.enableBackgroundPreloading])

  /**
   * Execute individual startup phase with tracking
   */
  const executePhase = useCallback(async (phaseName: string, phaseTask: () => Promise<void>) => {
    const phase = phasesRef.current.find(p => p.name === phaseName)
    if (!phase) return
    
    try {
      phase.startTime = performance.now()
      phase.status = 'in_progress'
      
      // Execute phase with timeout
      const timeout = phaseName === 'critical_data_loading' 
        ? config.criticalDataTimeout 
        : config.maxStartupTime
        
      await Promise.race([
        phaseTask(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error(`Phase ${phaseName} timeout`)), timeout)
        )
      ])
      
      phase.endTime = performance.now()
      phase.duration = phase.endTime - phase.startTime
      phase.status = 'completed'
      
      console.log(`Startup phase ${phaseName} completed in ${phase.duration.toFixed(2)}ms`)
      
    } catch (error) {
      phase.endTime = performance.now()
      phase.duration = phase.endTime - phase.startTime
      phase.status = 'failed'
      phase.error = error instanceof Error ? error.message : 'Unknown error'
      
      throw error
    }
  }, [config.criticalDataTimeout, config.maxStartupTime])

  /**
   * Load critical configuration (minimal data needed for app start)
   */
  const loadCriticalConfiguration = useCallback(async () => {
    const criticalConfig = await Promise.all([
      AsyncStorage.getItem('user_session'),
      AsyncStorage.getItem('app_theme'),
      AsyncStorage.getItem('language_preference')
    ])
    
    // Process critical config
    const [session, theme, language] = criticalConfig
    
    console.log('Critical configuration loaded:', {
      hasSession: !!session,
      theme,
      language
    })
  }, [])

  /**
   * Initialize core services required for basic functionality
   */
  const initializeCoreServices = useCallback(async () => {
    // Initialize only essential services for startup
    await Promise.all([
      // Performance monitoring
      Promise.resolve(performanceMonitor), // Already initialized
      
      // Error tracking
      Promise.resolve(), // Error service would be initialized here
      
      // Basic networking
      Promise.resolve() // Network service initialization
    ])
  }, [])

  /**
   * Load critical data required before user interaction
   */
  const loadCriticalData = useCallback(async () => {
    // Load only essential data for first screen
    const criticalData = await Promise.all([
      loadUserProfile(),
      loadBasicSalonInfo(),
      loadCachedProductInfo()
    ])
    
    console.log('Critical data loaded:', criticalData.map(Boolean))
  }, [])

  /**
   * Load user profile (mock implementation)
   */
  const loadUserProfile = useCallback(async (): Promise<any> => {
    // Simulate user profile loading
    await new Promise(resolve => setTimeout(resolve, 100))
    return { id: 'user-1', name: 'Test User', role: 'staff' }
  }, [])

  /**
   * Load basic salon information
   */
  const loadBasicSalonInfo = useCallback(async (): Promise<any> => {
    // Simulate salon info loading
    await new Promise(resolve => setTimeout(resolve, 150))
    return { id: 'salon-1', name: 'Test Salon', timezone: 'Asia/Tokyo' }
  }, [])

  /**
   * Load cached product information for immediate display
   */
  const loadCachedProductInfo = useCallback(async (): Promise<any> => {
    try {
      const cached = await AsyncStorage.getItem('cached_product_summary')
      if (cached) {
        return JSON.parse(cached)
      }
    } catch (error) {
      console.warn('Failed to load cached product info:', error)
    }
    
    // Return minimal fallback data
    return { serviceCount: 0, productCount: 0 }
  }, [])

  /**
   * Wait for initial React render to complete
   */
  const waitForInitialRender = useCallback(async (): Promise<void> => {
    return new Promise(resolve => {
      // Wait for React to complete current render cycle
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          resolve()
        })
      })
    })
  }, [])

  /**
   * Wait for all interactions to be ready
   */
  const waitForInteractionReady = useCallback(async (): Promise<void> => {
    return new Promise(resolve => {
      InteractionManager.runAfterInteractions(() => {
        // Ensure UI is fully interactive
        setTimeout(resolve, 50)
      })
    })
  }, [])

  /**
   * Schedule background preloading of non-critical data
   */
  const scheduleBackgroundPreloading = useCallback(() => {
    // Define preload tasks with priorities
    const preloadTasks: PreloadTask[] = [
      {
        id: 'full_product_catalog',
        priority: 'high',
        task: preloadProductCatalog,
        description: 'Load complete product catalog',
        timeout: 5000
      },
      {
        id: 'client_history',
        priority: 'medium',
        task: preloadClientHistory,
        description: 'Load recent client history',
        timeout: 3000
      },
      {
        id: 'appointment_templates',
        priority: 'medium',
        task: preloadAppointmentTemplates,
        description: 'Load appointment templates',
        timeout: 2000
      },
      {
        id: 'analytics_cache',
        priority: 'low',
        task: preloadAnalyticsCache,
        description: 'Cache analytics data',
        timeout: 10000
      }
    ]
    
    preloadTasksRef.current = preloadTasks
    
    // Schedule tasks by priority
    setTimeout(() => {
      executePreloadTasks(preloadTasks)
    }, config.preloadScheduleDelay)
  }, [config.preloadScheduleDelay])

  /**
   * Execute preload tasks in priority order
   */
  const executePreloadTasks = useCallback(async (tasks: PreloadTask[]) => {
    const tasksByPriority = {
      critical: tasks.filter(t => t.priority === 'critical'),
      high: tasks.filter(t => t.priority === 'high'),
      medium: tasks.filter(t => t.priority === 'medium'),
      low: tasks.filter(t => t.priority === 'low')
    }
    
    try {
      // Execute critical tasks first (blocking)
      await Promise.all(
        tasksByPriority.critical.map(task => executePreloadTask(task))
      )
      
      // Execute high priority tasks (parallel)
      Promise.all(
        tasksByPriority.high.map(task => executePreloadTask(task))
      ).catch(error => console.warn('High priority preload failed:', error))
      
      // Execute medium priority tasks (sequential, non-blocking)
      setTimeout(async () => {
        for (const task of tasksByPriority.medium) {
          try {
            await executePreloadTask(task)
          } catch (error) {
            console.warn(`Medium priority preload failed for ${task.id}:`, error)
          }
        }
      }, 2000)
      
      // Execute low priority tasks (background, idle)
      setTimeout(async () => {
        for (const task of tasksByPriority.low) {
          try {
            await executePreloadTask(task)
          } catch (error) {
            console.warn(`Low priority preload failed for ${task.id}:`, error)
          }
        }
      }, 5000)
      
    } catch (error) {
      console.error('Critical preload tasks failed:', error)
    }
  }, [])

  /**
   * Execute individual preload task with tracking
   */
  const executePreloadTask = useCallback(async (task: PreloadTask) => {
    if (backgroundTasksRef.current.has(task.id)) {
      return // Already running
    }
    
    backgroundTasksRef.current.add(task.id)
    
    try {
      console.log(`Starting preload task: ${task.description}`)
      
      const startTime = performance.now()
      
      // Execute with timeout
      await Promise.race([
        task.task(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error(`Preload timeout: ${task.id}`)), task.timeout || 5000)
        )
      ])
      
      const duration = performance.now() - startTime
      console.log(`Preload task ${task.id} completed in ${duration.toFixed(2)}ms`)
      
    } finally {
      backgroundTasksRef.current.delete(task.id)
    }
  }, [])

  /**
   * Preload complete product catalog
   */
  const preloadProductCatalog = useCallback(async () => {
    // Simulate loading full product catalog
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Cache loaded data
    await AsyncStorage.setItem('cached_product_catalog', JSON.stringify({
      timestamp: Date.now(),
      data: { products: [], services: [] }
    }))
  }, [])

  /**
   * Preload client history
   */
  const preloadClientHistory = useCallback(async () => {
    // Simulate loading client history
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // Cache recent clients
    await AsyncStorage.setItem('cached_recent_clients', JSON.stringify({
      timestamp: Date.now(),
      clients: []
    }))
  }, [])

  /**
   * Preload appointment templates
   */
  const preloadAppointmentTemplates = useCallback(async () => {
    // Simulate loading appointment templates
    await new Promise(resolve => setTimeout(resolve, 500))
  }, [])

  /**
   * Preload analytics cache
   */
  const preloadAnalyticsCache = useCallback(async () => {
    // Simulate analytics cache loading
    await new Promise(resolve => setTimeout(resolve, 2000))
  }, [])

  /**
   * Complete startup process
   */
  const completeStartup = useCallback(async () => {
    const totalStartupTime = performance.now() - startupStartTimeRef.current
    
    // Calculate final metrics
    const metrics: StartupMetrics = {
      coldStartTime: totalStartupTime,
      firstScreenRender: phasesRef.current.find(p => p.name === 'ui_rendering')?.duration || 0,
      dataLoadComplete: phasesRef.current.find(p => p.name === 'critical_data_loading')?.duration || 0,
      interactionReady: phasesRef.current.find(p => p.name === 'interaction_ready')?.duration || 0,
      memoryUsage: 0, // Would be measured from performance monitor
      cacheHitRate: 1.0, // Would be calculated
      networkLatency: 0, // Would be measured
      overallStartupTime: totalStartupTime
    }
    
    setStartupMetrics(metrics)
    setCurrentPhase('Ready')
    setStartupProgress(100)
    setIsStartupComplete(true)
    
    // End performance monitoring
    if (config.enableStartupMetrics) {
      performanceMonitor.endOperation('startup_cold_start', {
        totalTime: totalStartupTime,
        targetMet: totalStartupTime < config.maxStartupTime!,
        phases: phasesRef.current.reduce((acc, phase) => ({
          ...acc,
          [phase.name]: phase.duration
        }), {}),
        metrics
      })
    }
    
    console.log(`🚀 Startup completed in ${totalStartupTime.toFixed(2)}ms`, {
      targetMet: totalStartupTime < config.maxStartupTime!,
      phases: phasesRef.current.map(p => ({
        name: p.name,
        duration: p.duration,
        status: p.status
      }))
    })
    
    // Save startup performance for analysis
    await AsyncStorage.setItem('last_startup_performance', JSON.stringify({
      timestamp: Date.now(),
      metrics,
      phases: phasesRef.current
    }))
    
  }, [config.enableStartupMetrics, config.maxStartupTime])

  /**
   * Handle startup errors
   */
  const handleStartupError = useCallback((error: Error) => {
    const errorMessage = `Startup failed: ${error.message}`
    setStartupError(errorMessage)
    setCurrentPhase('Error')
    
    console.error('Startup optimization failed:', error)
    
    // Report error but don't block app
    if (config.enableStartupMetrics) {
      performanceMonitor.endOperation('startup_cold_start', {
        success: false,
        error: errorMessage,
        phases: phasesRef.current
      })
    }
  }, [config.enableStartupMetrics])

  /**
   * Reset startup state (for testing or retry)
   */
  const resetStartup = useCallback(() => {
    setIsStartupComplete(false)
    setStartupProgress(0)
    setCurrentPhase('initializing')
    setStartupMetrics(null)
    setStartupError(null)
    
    startupStartTimeRef.current = 0
    phasesRef.current = []
    criticalDataLoadedRef.current = false
    interactionReadyRef.current = false
    backgroundTasksRef.current.clear()
  }, [])

  /**
   * Get detailed startup analytics
   */
  const getStartupAnalytics = useCallback(() => ({
    metrics: startupMetrics,
    phases: phasesRef.current,
    backgroundTasks: Array.from(backgroundTasksRef.current),
    isComplete: isStartupComplete,
    hasError: !!startupError,
    criticalDataLoaded: criticalDataLoadedRef.current,
    interactionReady: interactionReadyRef.current
  }), [startupMetrics, isStartupComplete, startupError])

  return {
    // Startup state
    isStartupComplete,
    startupProgress,
    currentPhase,
    startupMetrics,
    startupError,
    
    // Control functions
    resetStartup,
    
    // Analytics
    getStartupAnalytics,
    
    // Status checks
    isCriticalDataLoaded: criticalDataLoadedRef.current,
    isInteractionReady: interactionReadyRef.current,
    hasBackgroundTasks: backgroundTasksRef.current.size > 0,
    
    // Performance indicators
    isPerformanceTarget: startupMetrics ? startupMetrics.overallStartupTime < config.maxStartupTime! : false
  }
}

export type { StartupMetrics, StartupPhase, StartupOptimizationOptions, PreloadTask }