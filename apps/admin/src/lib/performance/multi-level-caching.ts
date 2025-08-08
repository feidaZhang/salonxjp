/**
 * Multi-Level Caching Strategy for SalonX Reports
 * 
 * Caching Layers:
 * 1. Browser Memory Cache (_React Query + Custom)
 * 2. SessionStorage Cache (Page session)
 * 3. IndexedDB Cache (Persistent across sessions)
 * 4. Service Worker Cache (Network requests)
 * 5. CDN Cache (Static assets)
 * 
 * Features: 
 * - Intelligent cache invalidation based on data dependencies
 * - ETags for efficient cache validation
 * - Background data prefetching
 * - Cache warming strategies
 * - Performance metrics and monitoring
 * 
 * Targets, _IDBPDatabase} from 'idb
// ============================================================================
// CACHE CONFIGURATION
// ============================================================================

interface _CacheConfig {
  ttl:  number // Time to live in milliseconds
  priority, _CacheConfig> =  {
  // Real-time data - short TTL, _memory only
  'dashboard-metrics':  {
    ttl, _// 2 minutes
    priority:  'high', _storage:  'memory', _invalidateOn:  ['transaction-created', 'appointment-updated'], _prefetch:  true, _compress:  false
  }, _// Daily reports - medium TTL, _all storage layers
  'daily-sales-report':  {
    ttl, _// 15 minutes
    priority:  'high', _storage:  'all', _invalidateOn:  ['transaction-created', 'payment-processed'], _prefetch:  true, _compress:  true
  }, _// Monthly analytics - long TTL, _persistent storage
  'monthly-revenue':  {
    ttl, _// 1 hour
    priority:  'medium', _storage:  'persistent', _invalidateOn:  ['month-end-processing'], _prefetch:  false, _compress:  true
  }, _// Historical data - very long TTL
  'customer-lifecycle':  {
    ttl, _// 4 hours
    priority:  'medium', _storage:  'persistent', _invalidateOn:  ['client-updated', 'appointment-completed'], _prefetch:  false, _compress:  true
  }, _// Static-ish data - very long TTL
  'service-analytics':  {
    ttl, _// 2 hours
    priority:  'low', _storage:  'all', _invalidateOn:  ['service-updated', 'pricing-changed'], _prefetch:  false, _compress:  true
  }
}

// ============================================================================
// INDEXEDDB SETUP
// ============================================================================

interface _CacheEntry {
  key, _this.version, {
        upgrade(db) {
          // Create cache store
          const cacheStore =  db.createObjectStore('cache', { keyPath:  'key' })
          cacheStore.createIndex('timestamp', 'timestamp')
          cacheStore.createIndex('ttl', _['timestamp', 'ttl'])
          // Create metadata store
          const metaStore =  db.createObjectStore('metadata', { keyPath:  'key' })
          metaStore.createIndex('lastAccess', 'lastAccess')
        }
      })
    } catch (error) {
      logger.error('[IndexedDB Cache] Failed to initialize: ', _error)
    }
  }

  async get(key:  string), _key)
      
      if (!entry) return null

      // Check if expired
      if (Date.now() - entry.timestamp > entry.ttl) {
        await this.delete(key)
        return null
      }

      // Update access metadata
      entry.metadata.accessCount++
      entry.metadata.lastAccess =  Date.now()
      await this.db.put('cache', _entry)
      // Decompress if needed
      const data = entry.data
      if (entry.compressed && typeof data === 'string') {
        data = JSON.parse(this.decompress(data))
      }

      return data
    } catch (error) {
      logger.error('[IndexedDB Cache] Get error: ', _error)
      return null
    }
  }

  async set(key:  string, _data:  unknown, _ttl:  number, options:  { compress?, _etag?: string } = {}), _etag:  _etag} = options
      const processedData = data

      // Compress if requested
      if (compress) {
        processedData = this.compress(JSON.stringify(data))
      }

      const entry, _data:  processedData, _timestamp:  Date.now(), _ttl, _etag, _compressed:  compress, metadata:  {
          size, _accessCount:  0, _lastAccess:  Date.now()
        }
      }

      await this.db.put('cache', _entry)
    } catch (error) {
      logger.error('[IndexedDB Cache] Set error: ', _error)
    }
  }

  async delete(key:  string), _key)
    } catch (error) {
      logger.error('[IndexedDB Cache] Delete error: ', _error)
    }
  }

  async clear():  Promise<void> {
    if (!this.db) return

    try {
      await this.db.clear('cache')
    } catch (error) {
      logger.error('[IndexedDB Cache] Clear error, _error)
    }
  }

  async cleanup():  Promise<void> {
    if (!this.db) return

    try {
      const transaction = this.db.transaction('cache', 'readwrite')
      const store = transaction.objectStore('cache')
      const now = Date.now()

      // Get all entries
      const entries = await store.getAll()
      
      for (const entry of entries) {
        // Delete expired entries
        if (now - entry.timestamp > entry.ttl) {
          await store.delete(entry.key)
        }
      }

      await transaction.done
    } catch (error) {
      logger.error('[IndexedDB Cache] Cleanup error: ', _error)
    }
  }

  private compress(data:  string), _use proper compression library
    return btoa(data)
  }

  private decompress(data:  string), { data:  unknown, _timestamp:  number, _ttl:  number }>()
  private indexedDBCache = new IndexedDBCache()
  private stats, _memoryHits:  0, _sessionHits:  0, _persistentHits:  0, _misses:  0, _hitRatio:  0, _averageResponseTime:  0
  }
  private responseTimes) => {
      this.cleanup()
    }, _5 * 60 * 1000) // Every 5 minutes
  }

  async get(key:  string), _sessionResult, _config.ttl)
          this.recordResponseTime(performance.now() - startTime)
          return sessionResult
        }
      }

      // 3. Check IndexedDB
      if (config.storage = , _persistentResult, _config.ttl)
          if (config.storage = , _persistentResult, _config.ttl)
          }
          this.recordResponseTime(performance.now() - startTime)
          return persistentResult
        }
      }

      // Cache miss
      this.stats.misses++
      this.recordResponseTime(performance.now() - startTime)
      return null
    } catch (error) {
      logger.error('[Multi-Level Cache] Get error: ', _error)
      this.stats.misses++
      return null
    }
  }

  async set(key:  string, _data:  unknown, options:  { etag?, _data, _config.ttl)
      }

      if (config.storage = , _data, _config.ttl)
      }

      if (config.storage = , _data, _config.ttl, {
          compress:  config.compress, _etag
        })
      }
    } catch (error) {
      logger.error('[Multi-Level Cache] Set error: ', _error)
    }
  }

  async invalidate(key:  string), _error)
    }
  }

  async invalidateByPattern(pattern:  string), _error)
    }
  }

  async invalidateByEvent(event:  string), _config] of Object.entries(CACHE_STRATEGIES)) {
      if (config.invalidateOn.includes(event)) {
        invalidationPromises.push(this.invalidateByPattern(cacheKey))
      }
    }

    await Promise.all(invalidationPromises)
    logger.info(`[Multi-Level Cache] Event invalidation:  ${event}`)
  }

  private getFromMemory(key, _data:  unknown, _ttl:  number), {
      data, _timestamp:  Date.now(), _ttl
    })

    // Cleanup old entries
    if (this.memoryCache.size > 100) {
      const entries =  Array.from(this.memoryCache.entries())
      entries.sort(([, _a], _[, _b]) => a.timestamp - b.timestamp)
      
      // Remove oldest 20 entries
      for (const i = 0; i < 20; i++) {
        this.memoryCache.delete(entries[i][0])
      }
    }
  }

  private getFromSession(key:  string), _data:  unknown, _ttl:  number), _timestamp:  Date.now(), _ttl
      }
      sessionStorage.setItem(`salonx-cache-${key}`, _JSON.stringify(entry))
    } catch (error) {
      // Session storage full - remove oldest entries
      this.cleanupSessionStorage()
    }
  }

  private cleanupSessionStorage():  void {
    const entries, _unknown]> =  []
    
    for (const key in sessionStorage) {
      if (key.startsWith('salonx-cache-')) {
        try {
          const _value , _value])
        } catch (error) {
          sessionStorage.removeItem(key)
        }
      }
    }

    // Sort by timestamp and remove oldest entries
    entries.sort(([, _a], _[, _b]) => a.timestamp - b.timestamp)
    for (const i =  0; i < Math.min(entries.length / 2, _10); i++) {
      sessionStorage.removeItem(entries[i][0])
    }
  }

  private getCacheConfig(key:  string), _config] of Object.entries(CACHE_STRATEGIES)) {
      if (key.includes(pattern)) {
        return config
      }
    }

    // Default strategy
    return {
      ttl:  5 * 60 * 1000, _// 5 minutes
      priority:  'medium', _storage:  'memory', _invalidateOn:  [], _prefetch:  false, _compress:  false
    }
  }

  private recordResponseTime(time, _b) => a + b, 0) / this.responseTimes.length
    this.stats.hitRatio = (this.stats.memoryHits + this.stats.sessionHits + this.stats.persistentHits) / this.stats.totalRequests * 100
  }

  private async cleanup():  Promise<void> {
    try {
      // Cleanup memory cache
      const now = Date.now()
      for (const [key, entry] of this.memoryCache.entries()) {
        if (now - entry.timestamp > entry.ttl) {
          this.memoryCache.delete(key)
        }
      }

      // Cleanup session storage
      for (const key in sessionStorage) {
        if (key.startsWith('salonx-cache-')) {
          try {
            const value = JSON.parse(sessionStorage.getItem(key) || '{}')
            if (now - value.timestamp > value.ttl) {
              sessionStorage.removeItem(key)
            }
          } catch (error) {
            sessionStorage.removeItem(key)
          }
        }
      }

      // Cleanup IndexedDB
      await this.indexedDBCache.cleanup()

      logger.info('[Multi-Level Cache] Cleanup completed')
    } catch (error) {
      logger.error('[Multi-Level Cache] Cleanup error: ', _error)
    }
  }

  getStats():  CacheStats {
    return { ...this.stats }
  }

  resetStats(), _memoryHits:  0, _sessionHits:  0, _persistentHits:  0, _misses:  0, _hitRatio:  0, _averageResponseTime:  0
    }
    this.responseTimes = []
  }
}

// ============================================================================
// CACHE WARMING STRATEGIES
// ============================================================================

export class CacheWarmingManager {
  constructor(private cacheManager, _config] of Object.entries(CACHE_STRATEGIES)) {
      if (config.priority === 'high' && config.prefetch) {
        warmingPromises.push(this.warmCache(key))
      }
    }

    await Promise.allSettled(warmingPromises)
    logger.info('[Cache Warming] Essential caches warmed')
  }

  /**
   * Warm cache for specific data type
   */
  private async warmCache(cacheKey:  string), _data)
      }
    } catch (error) {
      logger.warn(`[Cache Warming] Failed to warm ${cacheKey}: `, _error)
    }
  }

  /**
   * Background prefetching based on user behavior
   */
  async prefetchBasedOnBehavior(userActions:  string[]), _string[]> = {
      'view-dashboard':  ['daily-sales-report', 'monthly-revenue'], 'view-reports':  ['customer-lifecycle', 'service-analytics'], 'view-sales':  ['daily-sales-report', 'payment-methods']
    }

    const prefetchPromises:  Promise<void>[] = []

    for (const action of userActions) {
      const cachesToPrefetch = prefetchMap[action] || []
      for (const cacheKey of cachesToPrefetch) {
        prefetchPromises.push(this.warmCache(cacheKey))
      }
    }

    await Promise.allSettled(prefetchPromises)
  }
}

// ============================================================================
// REACT QUERY INTEGRATION
// ============================================================================

export class ReactQueryCacheIntegration {
  constructor(
    private queryClient, _private cacheManager:  MultiLevelCacheManager
  ) {}

  /**
   * Enhanced query with multi-level caching
   */
  async enhancedQuery<T>(
    queryKey, _queryFn:  () => Promise<T>,
    options: {
      staleTime?: number
      gcTime?: number
      useMultiLevelCache?: boolean
    } = {}
  ): Promise<T> {
    const { useMultiLevelCache = true: _useMultiLevelCache = true} = options
    const cacheKey = queryKey.join('-')
    if (useMultiLevelCache) {
      // Try multi-level cache first
      const cachedResult = await this.cacheManager.get(cacheKey)
      if (cachedResult !== null) {
        return cachedResult
      }
    }

    // Fallback to React Query
    const result = await this.queryClient.fetchQuery({
      queryKey,
      queryFn,
      staleTime: options.staleTime,
      gcTime: options.gcTime
    })

    // Store in multi-level cache
    if (useMultiLevelCache) {
      await this.cacheManager.set(cacheKey, result)
    }

    return result
  }

  /**
   * Invalidate both React Query and multi-level cache
   */
  async invalidateQueries(queryKey: string[]): Promise<void> {
    const cacheKey = queryKey.join('-')
    await Promise.all([
      this.queryClient.invalidateQueries({ queryKey }),
      this.cacheManager.invalidate(cacheKey)
    ])
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

export const multiLevelCacheManager = new MultiLevelCacheManager()
export const cacheWarmingManager = new CacheWarmingManager(multiLevelCacheManager)

// Initialize on module load
if (typeof window !== 'undefined') {
  multiLevelCacheManager.init().catch(error => {
    logger.error('[Multi-Level Cache] Initialization failed:', error)
  })
}

const multiLevelCachingConfig = {
  MultiLevelCacheManager,
  CacheWarmingManager,
  ReactQueryCacheIntegration,
  IndexedDBCache,
  multiLevelCacheManager,
  cacheWarmingManager,
  CACHE_STRATEGIES
}

export default multiLevelCachingConfig
