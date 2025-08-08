/**
 * POS Cache Manager
 * Specialized caching for salon POS operations with smart prefetching
 * 
 * Cache Strategies:
 * - Products/Services: High priority, long TTL
 * - Client data: Medium priority, moderate TTL
 * - Transaction history: Low priority, short TTL
 * - Images: Separate cache with size limits
 * - Calculation results: Memory-only, fast access
 */

import AsyncStorage from '@react-native-async-storage/async-storage'
import { memoryCache } from './memoryOptimization'

interface CacheConfig {
  maxMemorySize: number // MB
  maxDiskSize: number // MB
  defaultTTL: number // seconds
  prefetchOnIdle: boolean
  enableCompression: boolean
}

interface CacheEntry {
  data: any
  timestamp: number
  ttl: number
  accessCount: number
  lastAccess: number
  priority: 'low' | 'medium' | 'high'
  size: number
  isCompressed?: boolean
}

interface PrefetchConfig {
  products: boolean
  services: boolean
  clients: boolean
  staff: boolean
  recentTransactions: boolean
}

interface CacheStats {
  hitRate: number
  totalRequests: number
  totalHits: number
  totalMisses: number
  memoryCacheSize: number
  diskCacheSize: number
  lastCleanup: Date
  prefetchStatus: Record<string, boolean>
}

const DEFAULT_CONFIG: CacheConfig = {
  maxMemorySize: 30, // MB - Conservative for 8+ hour sessions
  maxDiskSize: 100, // MB - Persistent storage
  defaultTTL: 3600, // 1 hour
  prefetchOnIdle: true,
  enableCompression: true
}

// Cache TTL configurations for different data types
const CACHE_TTL_CONFIG = {
  products: 24 * 60 * 60, // 24 hours
  services: 24 * 60 * 60, // 24 hours
  clients: 8 * 60 * 60, // 8 hours
  staff: 12 * 60 * 60, // 12 hours
  transactions: 2 * 60 * 60, // 2 hours
  calculations: 5 * 60, // 5 minutes
  images: 24 * 60 * 60, // 24 hours
  menu_items: 24 * 60 * 60, // 24 hours
  pricing: 12 * 60 * 60, // 12 hours
  settings: 30 * 60 // 30 minutes
} as const

/**
 * POS-Specific Cache Manager
 * Optimized for salon workflows with intelligent prefetching
 */
class POSCacheManager {
  private config: CacheConfig
  private stats: CacheStats
  private prefetchConfig: PrefetchConfig
  private prefetchTimer?: NodeJS.Timeout
  private lastActivity = Date.now()
  private compressionWorker?: Worker

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
    this.stats = {
      hitRate: 0,
      totalRequests: 0,
      totalHits: 0,
      totalMisses: 0,
      memoryCacheSize: 0,
      diskCacheSize: 0,
      lastCleanup: new Date(),
      prefetchStatus: {}
    }
    this.prefetchConfig = {
      products: true,
      services: true,
      clients: true,
      staff: true,
      recentTransactions: false
    }

    this.initialize()
  }

  /**
   * Initialize cache manager
   */
  private async initialize(): Promise<void> {
    await this.loadStats()
    this.setupIdlePrefetch()
    this.setupPeriodicCleanup()
  }

  /**
   * Get data from cache with fallback to disk and network
   */
  async get<T>(
    key: string,
    dataType: keyof typeof CACHE_TTL_CONFIG,
    fallbackFn?: () => Promise<T>
  ): Promise<T | null> {
    this.updateActivity()
    this.stats.totalRequests++

    // Try memory cache first
    const memoryResult = this.getFromMemory<T>(key, dataType)
    if (memoryResult !== null) {
      this.stats.totalHits++
      this.updateHitRate()
      return memoryResult
    }

    // Try disk cache
    const diskResult = await this.getFromDisk<T>(key, dataType)
    if (diskResult !== null) {
      // Promote to memory cache
      this.setInMemory(key, diskResult, dataType, 'medium')
      this.stats.totalHits++
      this.updateHitRate()
      return diskResult
    }

    // Fallback to network/computation
    if (fallbackFn) {
      try {
        const networkResult = await fallbackFn()
        
        // Cache the result
        await this.set(key, networkResult, dataType)
        
        this.stats.totalHits++
        this.updateHitRate()
        return networkResult
      } catch (error) {
        console.warn(`Failed to fetch data for key ${key}:`, error)
      }
    }

    this.stats.totalMisses++
    this.updateHitRate()
    return null
  }

  /**
   * Set data in cache with appropriate storage tier
   */
  async set<T>(
    key: string,
    data: T,
    dataType: keyof typeof CACHE_TTL_CONFIG,
    priority: CacheEntry['priority'] = 'medium'
  ): Promise<void> {
    this.updateActivity()

    const ttl = CACHE_TTL_CONFIG[dataType]
    
    // Always store in memory cache for fast access
    this.setInMemory(key, data, dataType, priority, ttl)

    // Store in disk cache for persistence (except temporary data)
    if (dataType !== 'calculations' && dataType !== 'settings') {
      await this.setOnDisk(key, data, dataType, priority, ttl)
    }
  }

  /**
   * Get from memory cache
   */
  private getFromMemory<T>(
    key: string,
    dataType: keyof typeof CACHE_TTL_CONFIG
  ): T | null {
    const cacheKey = `${dataType}:${key}`
    const result = memoryCache.get<T>(cacheKey)
    
    if (result) {
      // Check if expired
      const entry = memoryCache.get<CacheEntry>(`meta:${cacheKey}`)
      if (entry && this.isExpired(entry)) {
        memoryCache.delete(cacheKey)
        memoryCache.delete(`meta:${cacheKey}`)
        return null
      }
    }

    return result
  }

  /**
   * Set in memory cache
   */
  private setInMemory<T>(
    key: string,
    data: T,
    dataType: keyof typeof CACHE_TTL_CONFIG,
    priority: CacheEntry['priority'],
    ttl?: number
  ): void {
    const cacheKey = `${dataType}:${key}`
    const actualTTL = ttl || CACHE_TTL_CONFIG[dataType]
    
    // Store data
    memoryCache.set(cacheKey, data, priority)
    
    // Store metadata
    const metadata: CacheEntry = {
      data: null, // Not stored in metadata
      timestamp: Date.now(),
      ttl: actualTTL * 1000, // Convert to milliseconds
      accessCount: 1,
      lastAccess: Date.now(),
      priority,
      size: this.calculateSize(data)
    }
    
    memoryCache.set(`meta:${cacheKey}`, metadata, 'high')
  }

  /**
   * Get from disk cache
   */
  private async getFromDisk<T>(
    key: string,
    dataType: keyof typeof CACHE_TTL_CONFIG
  ): Promise<T | null> {
    try {
      const cacheKey = `pos_cache:${dataType}:${key}`
      const stored = await AsyncStorage.getItem(cacheKey)
      
      if (!stored) return null

      const parsed = JSON.parse(stored)
      const { data, metadata } = parsed

      // Check if expired
      if (this.isExpired(metadata)) {
        await AsyncStorage.removeItem(cacheKey)
        return null
      }

      // Decompress if needed
      return this.config.enableCompression && metadata.isCompressed ? 
        await this.decompress(data) : data
    } catch (error) {
      console.warn(`Failed to get from disk cache: ${key}`, error)
      return null
    }
  }

  /**
   * Set on disk cache
   */
  private async setOnDisk<T>(
    key: string,
    data: T,
    dataType: keyof typeof CACHE_TTL_CONFIG,
    priority: CacheEntry['priority'],
    ttl: number
  ): Promise<void> {
    try {
      const cacheKey = `pos_cache:${dataType}:${key}`
      
      // Compress large data
      const shouldCompress = this.config.enableCompression && 
        this.calculateSize(data) > 1024 // 1KB threshold
      
      const processedData = shouldCompress ? await this.compress(data) : data

      const metadata: CacheEntry = {
        data: null,
        timestamp: Date.now(),
        ttl: ttl * 1000,
        accessCount: 1,
        lastAccess: Date.now(),
        priority,
        size: this.calculateSize(processedData),
        isCompressed: shouldCompress
      }

      const cacheEntry = {
        data: processedData,
        metadata
      }

      await AsyncStorage.setItem(cacheKey, JSON.stringify(cacheEntry))
    } catch (error) {
      console.warn(`Failed to set disk cache: ${key}`, error)
    }
  }

  /**
   * Prefetch commonly used data during idle periods
   */
  async prefetchData(salonId: string, APIs: {
    getProducts?: () => Promise<any[]>
    getServices?: () => Promise<any[]>
    getClients?: () => Promise<any[]>
    getStaff?: () => Promise<any[]>
    getRecentTransactions?: () => Promise<any[]>
  }): Promise<void> {
    const prefetchPromises: Promise<void>[] = []

    if (this.prefetchConfig.products && APIs.getProducts) {
      prefetchPromises.push(
        this.prefetchWithErrorHandling('products', APIs.getProducts, 'high')
      )
    }

    if (this.prefetchConfig.services && APIs.getServices) {
      prefetchPromises.push(
        this.prefetchWithErrorHandling('services', APIs.getServices, 'high')
      )
    }

    if (this.prefetchConfig.clients && APIs.getClients) {
      prefetchPromises.push(
        this.prefetchWithErrorHandling('clients', APIs.getClients, 'medium')
      )
    }

    if (this.prefetchConfig.staff && APIs.getStaff) {
      prefetchPromises.push(
        this.prefetchWithErrorHandling('staff', APIs.getStaff, 'medium')
      )
    }

    if (this.prefetchConfig.recentTransactions && APIs.getRecentTransactions) {
      prefetchPromises.push(
        this.prefetchWithErrorHandling('recent_transactions', APIs.getRecentTransactions, 'low')
      )
    }

    await Promise.allSettled(prefetchPromises)
  }

  /**
   * Prefetch with error handling
   */
  private async prefetchWithErrorHandling(
    key: string,
    fetchFn: () => Promise<any[]>,
    priority: CacheEntry['priority']
  ): Promise<void> {
    try {
      this.stats.prefetchStatus[key] = false
      const data = await fetchFn()
      
      // Cache each item individually for better granularity
      for (let i = 0; i < data.length; i++) {
        const item = data[i]
        const itemKey = `${key}_${item.id || i}`
        await this.set(itemKey, item, key as keyof typeof CACHE_TTL_CONFIG, priority)
      }
      
      // Cache the full list as well
      await this.set(`${key}_list`, data, key as keyof typeof CACHE_TTL_CONFIG, priority)
      
      this.stats.prefetchStatus[key] = true
    } catch (error) {
      console.warn(`Prefetch failed for ${key}:`, error)
      this.stats.prefetchStatus[key] = false
    }
  }

  /**
   * Cache calculation results
   */
  cacheCalculation(
    operation: string,
    inputs: any,
    result: any,
    ttl: number = CACHE_TTL_CONFIG.calculations
  ): void {
    const key = this.generateCalculationKey(operation, inputs)
    this.setInMemory(key, result, 'calculations', 'low', ttl)
  }

  /**
   * Get cached calculation
   */
  getCachedCalculation(operation: string, inputs: any): any | null {
    const key = this.generateCalculationKey(operation, inputs)
    return this.getFromMemory(key, 'calculations')
  }

  /**
   * Generate cache key for calculations
   */
  private generateCalculationKey(operation: string, inputs: any): string {
    const inputsHash = this.hashObject(inputs)
    return `calc_${operation}_${inputsHash}`
  }

  /**
   * Smart cache warming for POS workflows
   */
  async warmCache(workflow: 'morning_prep' | 'peak_hours' | 'end_of_day', APIs: any): Promise<void> {
    switch (workflow) {
      case 'morning_prep':
        // Preload all essential data
        await this.prefetchData('salon', {
          getProducts: APIs.getProducts,
          getServices: APIs.getServices,
          getStaff: APIs.getStaff
        })
        break

      case 'peak_hours':
        // Focus on frequently accessed data
        await this.prefetchData('salon', {
          getClients: APIs.getClients,
          getProducts: APIs.getProducts
        })
        break

      case 'end_of_day':
        // Clear low-priority cache, keep essentials
        await this.cleanup('aggressive')
        break
    }
  }

  /**
   * Cleanup cache based on strategy
   */
  async cleanup(strategy: 'gentle' | 'moderate' | 'aggressive' = 'moderate'): Promise<void> {
    const now = Date.now()
    
    switch (strategy) {
      case 'gentle':
        // Remove only expired items
        await this.removeExpiredItems()
        break

      case 'moderate':
        // Remove expired + low priority old items
        await this.removeExpiredItems()
        await this.removeLowPriorityOldItems(60 * 60 * 1000) // 1 hour
        break

      case 'aggressive':
        // Remove expired + all low priority + old medium priority
        await this.removeExpiredItems()
        await this.removeLowPriorityOldItems(0) // All low priority
        await this.removeMediumPriorityOldItems(30 * 60 * 1000) // 30 minutes
        break
    }

    this.stats.lastCleanup = new Date()
  }

  /**
   * Setup idle prefetch
   */
  private setupIdlePrefetch(): void {
    if (!this.config.prefetchOnIdle) return

    const checkIdleAndPrefetch = () => {
      const timeSinceActivity = Date.now() - this.lastActivity
      
      if (timeSinceActivity > 30000) { // 30 seconds idle
        // Trigger prefetch if needed
        this.triggerIdlePrefetch()
      }
    }

    this.prefetchTimer = setInterval(checkIdleAndPrefetch, 30000)
  }

  /**
   * Setup periodic cleanup
   */
  private setupPeriodicCleanup(): void {
    setInterval(() => {
      this.cleanup('gentle')
    }, 10 * 60 * 1000) // Every 10 minutes
  }

  /**
   * Trigger idle prefetch
   */
  private triggerIdlePrefetch(): void {
    // This would be called with actual APIs in implementation
    console.log('Idle prefetch triggered')
  }

  /**
   * Remove expired items
   */
  private async removeExpiredItems(): Promise<void> {
    const keys = await AsyncStorage.getAllKeys()
    const posCacheKeys = keys.filter(key => key.startsWith('pos_cache:'))

    for (const key of posCacheKeys) {
      try {
        const stored = await AsyncStorage.getItem(key)
        if (stored) {
          const { metadata } = JSON.parse(stored)
          if (this.isExpired(metadata)) {
            await AsyncStorage.removeItem(key)
          }
        }
      } catch (error) {
        // Remove corrupted entries
        await AsyncStorage.removeItem(key)
      }
    }
  }

  /**
   * Remove low priority old items
   */
  private async removeLowPriorityOldItems(maxAge: number): Promise<void> {
    const keys = await AsyncStorage.getAllKeys()
    const posCacheKeys = keys.filter(key => key.startsWith('pos_cache:'))

    for (const key of posCacheKeys) {
      try {
        const stored = await AsyncStorage.getItem(key)
        if (stored) {
          const { metadata } = JSON.parse(stored)
          const age = Date.now() - metadata.timestamp
          
          if (metadata.priority === 'low' && age > maxAge) {
            await AsyncStorage.removeItem(key)
          }
        }
      } catch (error) {
        await AsyncStorage.removeItem(key)
      }
    }
  }

  /**
   * Remove medium priority old items
   */
  private async removeMediumPriorityOldItems(maxAge: number): Promise<void> {
    const keys = await AsyncStorage.getAllKeys()
    const posCacheKeys = keys.filter(key => key.startsWith('pos_cache:'))

    for (const key of posCacheKeys) {
      try {
        const stored = await AsyncStorage.getItem(key)
        if (stored) {
          const { metadata } = JSON.parse(stored)
          const age = Date.now() - metadata.timestamp
          
          if (metadata.priority === 'medium' && age > maxAge) {
            await AsyncStorage.removeItem(key)
          }
        }
      } catch (error) {
        await AsyncStorage.removeItem(key)
      }
    }
  }

  /**
   * Check if cache entry is expired
   */
  private isExpired(metadata: CacheEntry): boolean {
    return Date.now() - metadata.timestamp > metadata.ttl
  }

  /**
   * Calculate data size
   */
  private calculateSize(data: any): number {
    try {
      // React Native doesn't have Blob, so calculate string byte length
      const jsonString = JSON.stringify(data)
      return new TextEncoder().encode(jsonString).length
    } catch {
      return 1024 // Default 1KB
    }
  }

  /**
   * Compress data (placeholder - would use actual compression library)
   */
  private async compress(data: any): Promise<any> {
    // Placeholder for compression implementation
    return data
  }

  /**
   * Decompress data (placeholder)
   */
  private async decompress(data: any): Promise<any> {
    // Placeholder for decompression implementation
    return data
  }

  /**
   * Hash object for cache keys
   */
  private hashObject(obj: any): string {
    const str = JSON.stringify(obj, Object.keys(obj).sort())
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash // Convert to 32-bit integer
    }
    return hash.toString(36)
  }

  /**
   * Update activity timestamp
   */
  private updateActivity(): void {
    this.lastActivity = Date.now()
  }

  /**
   * Update hit rate statistics
   */
  private updateHitRate(): void {
    this.stats.hitRate = this.stats.totalHits / this.stats.totalRequests
  }

  /**
   * Load stats from storage
   */
  private async loadStats(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('pos_cache_stats')
      if (stored) {
        const loadedStats = JSON.parse(stored)
        this.stats = { ...this.stats, ...loadedStats }
        if (this.stats.lastCleanup) {
          this.stats.lastCleanup = new Date(this.stats.lastCleanup)
        }
      }
    } catch (error) {
      console.warn('Failed to load cache stats:', error)
    }
  }

  /**
   * Save stats to storage
   */
  async saveStats(): Promise<void> {
    try {
      await AsyncStorage.setItem('pos_cache_stats', JSON.stringify(this.stats))
    } catch (error) {
      console.warn('Failed to save cache stats:', error)
    }
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    return { ...this.stats }
  }

  /**
   * Clear all cache data
   */
  async clear(): Promise<void> {
    // Clear memory cache
    memoryCache.clear()

    // Clear disk cache
    const keys = await AsyncStorage.getAllKeys()
    const posCacheKeys = keys.filter(key => key.startsWith('pos_cache:'))
    await AsyncStorage.multiRemove(posCacheKeys)

    // Reset stats
    this.stats = {
      hitRate: 0,
      totalRequests: 0,
      totalHits: 0,
      totalMisses: 0,
      memoryCacheSize: 0,
      diskCacheSize: 0,
      lastCleanup: new Date(),
      prefetchStatus: {}
    }
  }

  /**
   * Update prefetch configuration
   */
  updatePrefetchConfig(config: Partial<PrefetchConfig>): void {
    this.prefetchConfig = { ...this.prefetchConfig, ...config }
  }
}

/**
 * Global POS cache manager instance
 */
export const posCacheManager = new POSCacheManager()

/**
 * POS Cache utilities
 */
export const POSCacheUtils = {
  /**
   * Cache decorator for functions
   */
  withCache<T extends (...args: any[]) => Promise<any>>(
    fn: T,
    dataType: keyof typeof CACHE_TTL_CONFIG,
    keyGenerator?: (...args: Parameters<T>) => string
  ): T {
    return (async (...args: Parameters<T>) => {
      const key = keyGenerator ? keyGenerator(...args) : JSON.stringify(args)
      
      return await posCacheManager.get(key, dataType, () => fn(...args))
    }) as T
  },

  /**
   * Memoize calculation results
   */
  memoizeCalculation<T extends (...args: any[]) => any>(
    fn: T,
    operation: string
  ): T {
    return ((...args: Parameters<T>) => {
      const cached = posCacheManager.getCachedCalculation(operation, args)
      if (cached !== null) return cached

      const result = fn(...args)
      posCacheManager.cacheCalculation(operation, args, result)
      return result
    }) as T
  }
}

export type { CacheConfig, CacheEntry, PrefetchConfig, CacheStats }
export { CACHE_TTL_CONFIG }