/**
 * Memory Optimization Utilities
 * Specialized for iPad 9th/10th generation with 8+ hour salon sessions
 * 
 * Key Strategies:
 * - Aggressive cache management for product/service data
 * - Automatic memory cleanup during idle periods
 * - Image optimization and lazy loading
 * - State management optimization
 */

import AsyncStorage from '@react-native-async-storage/async-storage'
import { AppState } from 'react-native'

interface MemoryOptimizationConfig {
  maxCacheSize: number // MB
  maxImageCacheSize: number // MB
  idleCleanupDelay: number // ms
  lowMemoryThreshold: number // MB
  enableAggressiveCleanup: boolean
}

interface CacheEntry<T = any> {
  data: T
  timestamp: number
  accessCount: number
  lastAccess: number
  size: number // bytes
  priority: 'low' | 'medium' | 'high'
}

interface ImageCacheEntry {
  uri: string
  data: string // Base64 or cached data
  timestamp: number
  lastAccess: number
  size: number
}

interface MemoryStats {
  totalCacheSize: number
  imageCacheSize: number
  entryCount: number
  hitRate: number
  lastCleanup: Date
}

// Optimized for iPad A13/A14 with conservative memory usage
const DEFAULT_CONFIG: MemoryOptimizationConfig = {
  maxCacheSize: 50, // MB - Conservative for 8+ hour sessions
  maxImageCacheSize: 30, // MB - Profile images, service photos
  idleCleanupDelay: 300000, // 5 minutes of inactivity
  lowMemoryThreshold: 150, // MB - Trigger aggressive cleanup
  enableAggressiveCleanup: true
}

/**
 * Advanced Memory Cache Manager
 * LRU cache with priority-based eviction and memory pressure awareness
 */
class MemoryCacheManager {
  private cache = new Map<string, CacheEntry>()
  private imageCache = new Map<string, ImageCacheEntry>()
  private config: MemoryOptimizationConfig
  private stats: MemoryStats
  private cleanupTimer?: NodeJS.Timeout
  private lastActivity = Date.now()
  private memoryPressureHandlers = new Set<() => void>()

  constructor(config: Partial<MemoryOptimizationConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
    this.stats = {
      totalCacheSize: 0,
      imageCacheSize: 0,
      entryCount: 0,
      hitRate: 0,
      lastCleanup: new Date()
    }

    this.setupMemoryPressureMonitoring()
    this.setupIdleCleanup()
  }

  /**
   * Store data in cache with automatic size calculation
   */
  set<T>(key: string, data: T, priority: CacheEntry['priority'] = 'medium'): void {
    this.updateActivity()

    const size = this.calculateDataSize(data)
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      accessCount: 1,
      lastAccess: Date.now(),
      size,
      priority
    }

    // Remove existing entry if it exists
    if (this.cache.has(key)) {
      const existing = this.cache.get(key)!
      this.stats.totalCacheSize -= existing.size
      this.stats.entryCount--
    }

    this.cache.set(key, entry)
    this.stats.totalCacheSize += size
    this.stats.entryCount++

    // Check if we need to evict entries
    this.enforceMemoryLimits()
  }

  /**
   * Get data from cache
   */
  get<T>(key: string): T | null {
    this.updateActivity()

    const entry = this.cache.get(key) as CacheEntry<T> | undefined
    if (!entry) {
      return null
    }

    // Update access statistics
    entry.accessCount++
    entry.lastAccess = Date.now()

    return entry.data
  }

  /**
   * Check if key exists in cache
   */
  has(key: string): boolean {
    return this.cache.has(key)
  }

  /**
   * Remove specific entry
   */
  delete(key: string): boolean {
    const entry = this.cache.get(key)
    if (entry) {
      this.stats.totalCacheSize -= entry.size
      this.stats.entryCount--
      return this.cache.delete(key)
    }
    return false
  }

  /**
   * Store image with data optimization
   */
  async setImage(uri: string, imageData: string): Promise<void> {
    this.updateActivity()

    const size = new TextEncoder().encode(imageData).length
    const entry: ImageCacheEntry = {
      uri,
      data: imageData,
      timestamp: Date.now(),
      lastAccess: Date.now(),
      size
    }

    // Remove existing if present
    if (this.imageCache.has(uri)) {
      const existing = this.imageCache.get(uri)!
      this.stats.imageCacheSize -= existing.size
    }

    this.imageCache.set(uri, entry)
    this.stats.imageCacheSize += size

    // Enforce image cache limits
    this.enforceImageCacheLimits()
  }

  /**
   * Get cached image
   */
  getImage(uri: string): Blob | null {
    this.updateActivity()

    const entry = this.imageCache.get(uri)
    if (!entry) {
      return null
    }

    entry.lastAccess = Date.now()
    return entry.data
  }

  /**
   * Calculate approximate data size in bytes
   */
  private calculateDataSize(data: any): number {
    try {
      const jsonString = JSON.stringify(data)
      // React Native doesn't have Blob, calculate string byte length
      return new TextEncoder().encode(jsonString).length
    } catch {
      // Fallback for non-serializable data
      return 1024 // 1KB default
    }
  }

  /**
   * Enforce memory limits with intelligent eviction
   */
  private enforceMemoryLimits(): void {
    const maxBytes = this.config.maxCacheSize * 1024 * 1024

    while (this.stats.totalCacheSize > maxBytes && this.cache.size > 0) {
      // Find best candidate for eviction using weighted scoring
      let evictionCandidate: string | null = null
      let lowestScore = Infinity

      for (const [key, entry] of this.cache.entries()) {
        const score = this.calculateEvictionScore(entry)
        if (score < lowestScore) {
          lowestScore = score
          evictionCandidate = key
        }
      }

      if (evictionCandidate) {
        this.delete(evictionCandidate)
      } else {
        break
      }
    }
  }

  /**
   * Calculate eviction score (lower = more likely to evict)
   * Factors: priority, access frequency, recency, size
   */
  private calculateEvictionScore(entry: CacheEntry): number {
    const now = Date.now()
    const age = now - entry.timestamp
    const recency = now - entry.lastAccess

    // Priority weights
    const priorityWeight = entry.priority === 'high' ? 3 : entry.priority === 'medium' ? 2 : 1

    // Frequency score (more accesses = higher score)
    const frequencyScore = Math.log(entry.accessCount + 1)

    // Recency score (more recent = higher score)
    const recencyScore = Math.max(0, 1 - (recency / (24 * 60 * 60 * 1000))) // Decay over 24 hours

    // Size penalty (larger = lower score)
    const sizePenalty = Math.log(entry.size / 1024 + 1) // Log of KB

    return (priorityWeight * frequencyScore * recencyScore) / sizePenalty
  }

  /**
   * Enforce image cache limits
   */
  private enforceImageCacheLimits(): void {
    const maxBytes = this.config.maxImageCacheSize * 1024 * 1024

    // Sort by last access time (oldest first)
    const entries = Array.from(this.imageCache.entries())
      .sort(([, a], [, b]) => a.lastAccess - b.lastAccess)

    while (this.stats.imageCacheSize > maxBytes && entries.length > 0) {
      const [uri] = entries.shift()!
      const entry = this.imageCache.get(uri)!
      
      this.stats.imageCacheSize -= entry.size
      this.imageCache.delete(uri)
    }
  }

  /**
   * Setup memory pressure monitoring
   */
  private setupMemoryPressureMonitoring(): void {
    // Monitor memory every 30 seconds
    setInterval(() => {
      this.checkMemoryPressure()
    }, 30000)

    // React to app state changes
    AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'background') {
        this.performBackgroundCleanup()
      }
    })
  }

  /**
   * Check for memory pressure and trigger cleanup if needed
   */
  private checkMemoryPressure(): void {
    if ('memory' in performance) {
      const memoryInfo = (performance as any).memory
      const usedMB = memoryInfo.usedJSHeapSize / (1024 * 1024)

      if (usedMB > this.config.lowMemoryThreshold) {
        this.performAggressiveCleanup()
      }
    }
  }

  /**
   * Setup idle cleanup timer
   */
  private setupIdleCleanup(): void {
    const checkIdleAndCleanup = () => {
      const timeSinceActivity = Date.now() - this.lastActivity
      
      if (timeSinceActivity > this.config.idleCleanupDelay) {
        this.performIdleCleanup()
      }
    }

    setInterval(checkIdleAndCleanup, this.config.idleCleanupDelay / 2)
  }

  /**
   * Update activity timestamp
   */
  private updateActivity(): void {
    this.lastActivity = Date.now()
  }

  /**
   * Perform cleanup during idle periods
   */
  private performIdleCleanup(): void {
    const now = Date.now()
    const maxAge = 30 * 60 * 1000 // 30 minutes

    // Remove old entries during idle time
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.lastAccess > maxAge && entry.priority === 'low') {
        this.delete(key)
      }
    }

    // Clean old images
    for (const [uri, entry] of this.imageCache.entries()) {
      if (now - entry.lastAccess > maxAge) {
        this.stats.imageCacheSize -= entry.size
        this.imageCache.delete(uri)
      }
    }

    this.stats.lastCleanup = new Date()
  }

  /**
   * Perform background cleanup when app goes to background
   */
  private performBackgroundCleanup(): void {
    const now = Date.now()
    
    // More aggressive cleanup in background
    // Keep only high priority and recently accessed items
    for (const [key, entry] of this.cache.entries()) {
      const isOld = now - entry.lastAccess > 10 * 60 * 1000 // 10 minutes
      const isLowPriority = entry.priority === 'low'
      
      if (isOld || isLowPriority) {
        this.delete(key)
      }
    }

    // Clear most images except very recent ones
    for (const [uri, entry] of this.imageCache.entries()) {
      if (now - entry.lastAccess > 5 * 60 * 1000) { // 5 minutes
        this.stats.imageCacheSize -= entry.size
        this.imageCache.delete(uri)
      }
    }
  }

  /**
   * Perform aggressive cleanup under memory pressure
   */
  private performAggressiveCleanup(): void {
    // Clear all low priority entries
    for (const [key, entry] of this.cache.entries()) {
      if (entry.priority === 'low') {
        this.delete(key)
      }
    }

    // Clear half of medium priority entries (keep most recently accessed)
    const mediumEntries = Array.from(this.cache.entries())
      .filter(([, entry]) => entry.priority === 'medium')
      .sort(([, a], [, b]) => a.lastAccess - b.lastAccess)

    const toRemove = mediumEntries.slice(0, Math.floor(mediumEntries.length / 2))
    toRemove.forEach(([key]) => this.delete(key))

    // Clear most images
    const imageEntries = Array.from(this.imageCache.entries())
      .sort(([, a], [, b]) => a.lastAccess - b.lastAccess)
    
    const imagesToRemove = imageEntries.slice(0, Math.floor(imageEntries.length * 0.7))
    imagesToRemove.forEach(([uri, entry]) => {
      this.stats.imageCacheSize -= entry.size
      this.imageCache.delete(uri)
    })

    // Notify registered handlers
    this.memoryPressureHandlers.forEach(handler => handler())
  }

  /**
   * Register memory pressure handler
   */
  onMemoryPressure(handler: () => void): () => void {
    this.memoryPressureHandlers.add(handler)
    
    return () => {
      this.memoryPressureHandlers.delete(handler)
    }
  }

  /**
   * Get cache statistics
   */
  getStats(): MemoryStats {
    return { ...this.stats }
  }

  /**
   * Clear all caches
   */
  clear(): void {
    this.cache.clear()
    this.imageCache.clear()
    this.stats = {
      totalCacheSize: 0,
      imageCacheSize: 0,
      entryCount: 0,
      hitRate: 0,
      lastCleanup: new Date()
    }
  }

  /**
   * Get cache keys by priority
   */
  getKeysByPriority(priority: CacheEntry['priority']): string[] {
    return Array.from(this.cache.entries())
      .filter(([, entry]) => entry.priority === priority)
      .map(([key]) => key)
  }
}

/**
 * Global memory cache instance
 */
export const memoryCache = new MemoryCacheManager()

/**
 * Memory optimization utilities
 */
export const MemoryOptimizer = {
  /**
   * Optimize React component for memory efficiency
   */
  optimizeComponent<T extends Record<string, any>>(
    component: React.ComponentType<T>,
    options: { 
      shouldUpdate?: (prevProps: T, nextProps: T) => boolean
      memoryPriority?: 'low' | 'medium' | 'high'
    } = {}
  ): React.ComponentType<T> {
    const { shouldUpdate, memoryPriority = 'medium' } = options

    return React.memo(component, shouldUpdate ? 
      (prevProps, nextProps) => !shouldUpdate(prevProps, nextProps) : 
      undefined
    )
  },

  /**
   * Create optimized image loader with caching
   */
  createOptimizedImageLoader() {
    return {
      async loadImage(uri: string, priority: 'low' | 'medium' | 'high' = 'medium'): Promise<Blob> {
        // Check cache first
        const cached = memoryCache.getImage(uri)
        if (cached) {
          return cached
        }

        // Load and cache for React Native
        const response = await fetch(uri)
        const data = await response.text() // Use text for React Native compatibility
        
        if (priority !== 'low') {
          await memoryCache.setImage(uri, data)
        }

        return data
      },

      preloadImages(uris: string[], priority: 'low' | 'medium' | 'high' = 'low') {
        // Preload in batches to avoid memory pressure
        const batchSize = 5
        const batches = []
        
        for (let i = 0; i < uris.length; i += batchSize) {
          batches.push(uris.slice(i, i + batchSize))
        }

        batches.forEach((batch, index) => {
          setTimeout(() => {
            batch.forEach(uri => {
              this.loadImage(uri, priority).catch(() => {
                // Ignore preload failures
              })
            })
          }, index * 1000) // Stagger batches
        })
      }
    }
  },

  /**
   * Force garbage collection (development only)
   */
  forceGarbageCollection(): void {
    if (__DEV__ && global.gc) {
      global.gc()
    }
  },

  /**
   * Get current memory usage
   */
  getMemoryUsage(): { used: number; total: number } | null {
    if ('memory' in performance) {
      const memoryInfo = (performance as any).memory
      return {
        used: memoryInfo.usedJSHeapSize / (1024 * 1024), // MB
        total: memoryInfo.totalJSHeapSize / (1024 * 1024) // MB
      }
    }
    return null
  },

  /**
   * Optimize object for memory efficiency
   */
  optimizeObject<T extends Record<string, any>>(obj: T): T {
    // Remove undefined properties
    const optimized = {} as T
    
    for (const [key, value] of Object.entries(obj)) {
      if (value !== undefined && value !== null) {
        optimized[key as keyof T] = value
      }
    }

    return optimized
  }
}

export type { MemoryOptimizationConfig, CacheEntry, ImageCacheEntry, MemoryStats }