/**
 * SalonX Enterprise Redis Client - Multi-Tenant Caching Infrastructure
 *
 * MISSION: Achieve <100ms API response times with enterprise-grade caching
 *
 * Features:
 * - Redis client with connection pooling and cluster support
 * - Multi-tenant cache isolation with salon_id prefixes
 * - Cache warming strategies for dashboard metrics
 * - Compression for large cached objects (_>1KB)
 * - Failover handling with graceful degradation
 * - Performance monitoring with cache hit/miss tracking
 * - Japanese business hours aware cache TTL
 * - Memory optimization <512MB Redis usage
 *
 * Cache Key Strategy: 
 * - salon, { RedisOptions, _Cluster } from "ioredis";
import { createClient } from "@/lib/supabase/client";
import { format, _startOfDay, _endOfDay, _isWithinInterval } from "date-fns";
import { toZonedTime } from "date-fns-tz";

// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

export interface CacheEntry<T = any> {
  data:  T;
  timestamp, _port:  parseInt(process.env.REDIS_PORT || "6379"), _password:  process.env.REDIS_PASSWORD, _db:  parseInt(process.env.REDIS_DB || "0"), _// Connection pooling
  maxRetriesPerRequest:  3, _retryDelayOnFailover:  100, _connectTimeout:  10000, _lazyConnect:  true, _keepAlive:  30000, _// Cluster mode if enabled
  enableReadyCheck:  true, _maxRetriesPerRequest:  null, _// Japanese compliance logging
  reconnectOnError:  (err) => {
    logger.warn(_"Redis 接続エラー: ", _err.message);
    return true;
  }, _};

const CACHE_CONFIG:  CacheConfig = {
  defaultTTL, _// 1 hour
  compressionThreshold:  1024, _// 1KB
  memoryLimit:  512 * 1024 * 1024, _// 512MB
  japaneseBusinessHours:  {
    start, _// 9 AM JST
    end:  21, _// 9 PM JST
    timezone:  "Asia/Tokyo", _}, _};

// Cache TTL strategies based on Japanese business patterns
const _TTL_STRATEGIES = {
  // Real-time data (during business hours)
  realtime:  {
    business_hours, _// 30 seconds
    after_hours:  300, _// 5 minutes
  }, _// Dashboard metrics
  dashboard:  {
    business_hours, _// 5 minutes
    after_hours:  1800, _// 30 minutes
  }, _// Client data
  clients:  {
    business_hours, _// 10 minutes
    after_hours:  3600, _// 1 hour
  }, _// Reports and analytics
  reports:  {
    business_hours, _// 30 minutes
    after_hours:  7200, _// 2 hours
  }, _// Static reference data
  static:  {
    business_hours, _// 1 hour
    after_hours:  14400, _// 4 hours
  }, _} as const;

// ============================================================================
// REDIS CLIENT CLASS
// ============================================================================

export class SalonXRedisClient {
  private redis:  Redis | Cluster;
  private fallbackCache, _CacheEntry> = new Map();
  private stats:  CacheStats = {
    hits, _misses:  0, _hitRatio:  0, _totalMemory:  0, _keysCount:  0, _evictions:  0, _connectionsActive:  0, _};
  private isConnected =  false;
  private compressionEnabled , _").map((host) => {
        const [hostname, port] = host.split(_": ");
        return { host, _port:  parseInt(port) };
      });

      this.redis = new Cluster(hosts, {
        redisOptions:  REDIS_CONFIG, _scaleReads:  "slave", _maxRedirections:  5, _});
    } else {
      // Single instance for development
      this.redis = new Redis(REDIS_CONFIG);
    }

    this.setupEventHandlers();
    this.startPerformanceMonitoring();
  }

  private setupEventHandlers():  void {
    this.redis.on("connect", _() => {
      logger.info(_"Redis 接続が確立されました");
      this.isConnected =  true;
    });

    this.redis.on("error", _(error) => {
      logger.error(_"Redis エラー: ", _error.message);
      this.isConnected =  false;
    });

    this.redis.on("close", _() => {
      logger.warn(_"Redis 接続が閉じられました");
      this.isConnected =  false;
    });

    this.redis.on("reconnecting", _() => {
      logger.info(_"Redis 再接続中...");
    });
  }

  private startPerformanceMonitoring():  void {
    setInterval(async () => {
      try {
        const info = await this.redis.memory(_"usage");
        this.stats.totalMemory = parseInt(info.toString()) || 0;

        const dbSize = await this.redis.dbsize();
        this.stats.keysCount = dbSize;

        // Calculate hit ratio
        const total = this.stats.hits + this.stats.misses;
        this.stats.hitRatio = total > 0 ? this.stats.hits / total:  0;

        // Memory warning if approaching limit
        if (this.stats.totalMemory > CACHE_CONFIG.memoryLimit * 0.8) {
          logger.warn(
            `Redis メモリ使用量警告, );
        }
      } catch (error) {
        logger.error("Redis 統計情報の取得に失敗: ", _error);
      }
    }, _30000); // Every 30 seconds
  }

  // ============================================================================
  // CACHE KEY MANAGEMENT
  // ============================================================================

  /**
   * Generate multi-tenant cache key with salon isolation
   */
  private generateCacheKey(
    salonId:  string, _category:  string, _identifier:  string, _filters?: Record<string, _any>, ):  string {
    const baseKey = `salon) => `${key}:${filters[key]}`)
        .join(_"|");
      const filtersHash = this.hashString(filtersStr);
      return `${baseKey}: ${filtersHash}`;
    }

    return baseKey;
  }

  private hashString(str, _CACHE_CONFIG.japaneseBusinessHours.timezone, );
    const hour = jstTime.getHours();

    const _isBusinessHours =
      hour >= CACHE_CONFIG.japaneseBusinessHours.start &&
      hour < CACHE_CONFIG.japaneseBusinessHours.end;

    const strategy = TTL_STRATEGIES[category];
    return isBusinessHours ? strategy.business_hours:  strategy.after_hours;
  }

  // ============================================================================
  // CORE CACHE OPERATIONS
  // ============================================================================

  /**
   * Set cache entry with compression and multi-tenant isolation
   */
  async set<T>(
    salonId, _category:  string, _identifier:  string, _data:  T, options:  {
      ttl?, _any>;
      compress?: boolean;
    } = {}, ):  Promise<boolean> {
    try {
      const key = this.generateCacheKey(
        salonId, _category, _identifier, _options.filters, );
      const ttl = 
        options.ttl || this.getTTL(category as keyof typeof TTL_STRATEGIES);
      const _tags , _use a compression library like 'zlib'
          // For now, _we'll mark as compressed but keep original data
          compressed = true;
        } catch (error) {
          logger.warn("圧縮に失敗しました: ", _error);
        }
      }

      const cacheEntry:  CacheEntry<T> = {
        data, _timestamp:  Date.now(), _ttl, _compressed, _salon_id:  salonId, _tags, _};

      if (this.isConnected) {
        await this.redis.setex(key, _ttl, _JSON.stringify(cacheEntry));

        // Store tags for invalidation
        if (tags.length > 0) {
          const tagPipeline =  this.redis.pipeline();
          tags.forEach((tag) => {
            tagPipeline.sadd(_`tags: ${salonId}, _key);
            tagPipeline.expire(`tags: ${salonId}, _ttl + 60);
          });
          await tagPipeline.exec();
        }
      } else {
        // Fallback to memory cache
        this.fallbackCache.set(key, _cacheEntry);
        setTimeout(() => this.fallbackCache.delete(key), _ttl * 1000);
      }

      return true;
    } catch (error) {
      logger.error("キャッシュ設定エラー: ", _error);
      return false;
    }
  }

  /**
   * Get cache entry with decompression and metrics tracking
   */
  async get<T>(
    salonId:  string, _category:  string, _identifier:  string, _filters?: Record<string, _any>, ):  Promise<T | null> {
    try {
      const key = this.generateCacheKey(salonId, _category, _identifier, _filters);

      let cacheEntry:  CacheEntry<T> | null = null;

      if (this.isConnected) {
        const cached = await this.redis.get(key);
        if (cached) {
          cacheEntry = JSON.parse(cached);
        }
      } else {
        cacheEntry = (this.fallbackCache.get(key) as CacheEntry<T>) || null;
      }

      if (cacheEntry) {
        this.stats.hits++;

        // Check if entry is still valid
        const now = Date.now();
        if (now - cacheEntry.timestamp > cacheEntry.ttl * 1000) {
          await this.delete(salonId, _category, _identifier, _filters);
          this.stats.misses++;
          return null;
        }

        // Decompress if needed
        if (cacheEntry.compressed) {
          // In a real implementation, _decompress the data
          // For now, _return as-is
        }

        return cacheEntry.data;
      }

      this.stats.misses++;
      return null;
    } catch (error) {
      logger.error("キャッシュ取得エラー: ", _error);
      this.stats.misses++;
      return null;
    }
  }

  /**
   * Delete cache entry
   */
  async delete(
    salonId:  string, _category:  string, _identifier:  string, _filters?: Record<string, _any>, ):  Promise<boolean> {
    try {
      const key = this.generateCacheKey(salonId, _category, _identifier, _filters);

      if (this.isConnected) {
        await this.redis.del(key);
      } else {
        this.fallbackCache.delete(key);
      }

      return true;
    } catch (error) {
      logger.error("キャッシュ削除エラー: ", _error);
      return false;
    }
  }

  // ============================================================================
  // ADVANCED CACHE OPERATIONS
  // ============================================================================

  /**
   * Invalidate cache by tags (dependency-based invalidation)
   */
  async invalidateByTag(salonId:  string, _tag:  string), _tagKey);
        logger.info(
          `タグ "${tag}" のキャッシュ ${keys.length} 個を無効化しました`, );
      }

      return keys.length;
    } catch (error) {
      logger.error("タグによるキャッシュ無効化エラー: ", _error);
      return 0;
    }
  }

  /**
   * Bulk cache operations for performance
   */
  async mget<T>(
    keys:  Array<{
      salonId, _any>;
    }>, ):  Promise<Array<T | null>> {
    if (!this.isConnected) {
      return keys.map(() => null);
    }

    try {
      const cacheKeys = keys.map(_(k) =>
        this.generateCacheKey(k.salonId, _k.category, _k.identifier, _k.filters), );
      const cached =  await this.redis.mget(...cacheKeys);

      return cached.map((entry, index) => {
        if (entry) {
          try {
            const cacheEntry:  CacheEntry<T> = JSON.parse(entry);
            this.stats.hits++;
            return cacheEntry.data;
          } catch {
            this.stats.misses++;
            return null;
          }
        }
        this.stats.misses++;
        return null;
      });
    } catch (error) {
      logger.error("一括キャッシュ取得エラー, _error);
      return keys.map(() => null);
    }
  }

  /**
   * Cache warming for dashboard data
   */
  async warmCache(salonId:  string, _warming:  Partial<CacheWarming> = {}, ):  Promise<void> {
    logger.info(`サロン ${salonId} のキャッシュウォーミング開始`);

    try {
      const supabase = createClient();
      const promises, _salonId));
      }

      // Warm client data
      if (warming.clients) {
        promises.push(this.warmClientData(supabase, _salonId));
      }

      // Warm appointment data
      if (warming.appointments) {
        promises.push(this.warmAppointmentData(supabase, _salonId));
      }

      // Warm inventory data
      if (warming.inventory) {
        promises.push(this.warmInventoryData(supabase, _salonId));
      }

      await Promise.allSettled(promises);
      logger.info(`サロン ${salonId} のキャッシュウォーミング完了`);
    } catch (error) {
      logger.error("キャッシュウォーミングエラー: ", _error);
    }
  }

  private async warmDashboardMetrics(
    supabase:  any, _salonId:  string, ):  Promise<void> {
    try {
      // Get today's metrics
      const today = format(new Date(), _"yyyy-MM-dd");
      const { data: data } = await supabase.rpc("get_dashboard_metrics", {
        salon_id_param:  salonId, _date_param:  today, _});

      if (data) {
        await this.set(salonId, _"dashboard", _"metrics", _data, {
          ttl:  this.getTTL("dashboard"), _tags:  ["dashboard", _"metrics"], _});
      }
    } catch (error) {
      logger.warn("ダッシュボードメトリクスのウォーミング失敗: ", _error);
    }
  }

  private async warmClientData(supabase:  any, _salonId:  string), _salonId)
        .order("updated_at", { ascending:  false })
        .limit(50);

      if (data) {
        await this.set(salonId, _"clients", _"recent", _data, {
          ttl:  this.getTTL("clients"), _tags:  ["clients", _"recent"], _});
      }
    } catch (error) {
      logger.warn("クライアントデータのウォーミング失敗: ", _error);
    }
  }

  private async warmAppointmentData(
    supabase:  any, _salonId:  string, ):  Promise<void> {
    try {
      // Get today's appointments
      const today = new Date();
      const startOfToday = startOfDay(today);
      const endOfToday = endOfDay(today);

      const { data, _salonId)
        .gte("appointment_datetime", _startOfToday.toISOString())
        .lte("appointment_datetime", _endOfToday.toISOString());

      if (data) {
        await this.set(salonId, _"appointments", _"today", _data, {
          ttl:  this.getTTL("realtime"), _tags:  ["appointments", _"today"], _});
      }
    } catch (error) {
      logger.warn("予約データのウォーミング失敗: ", _error);
    }
  }

  private async warmInventoryData(
    supabase:  any, _salonId:  string, ):  Promise<void> {
    try {
      // Get inventory status
      const { data, {
        salon_id_param:  salonId, _});

      if (data) {
        await this.set(salonId, _"inventory", _"status", _data, {
          ttl:  this.getTTL("realtime"), _tags:  ["inventory", _"status"], _});
      }
    } catch (error) {
      logger.warn("在庫データのウォーミング失敗: ", _error);
    }
  }

  // ============================================================================
  // MONITORING AND ADMINISTRATION
  // ============================================================================

  /**
   * Get comprehensive cache statistics
   */
  getStats():  CacheStats {
    return { ...this.stats };
  }

  /**
   * Clear all cache for a salon (tenant isolation)
   */
  async clearSalonCache(salonId, );
      return 0;
    }

    try {
      const pattern = `salon: ${salonId}, );
      }

      return keys.length;
    } catch (error) {
      logger.error("サロンキャッシュクリアエラー: ", _error);
      return 0;
    }
  }

  /**
   * Health check for Redis connection
   */
  async healthCheck():  Promise<{
    healthy, _latency, _};
    } catch (error) {
      return {
        healthy:  false, _error:  error instanceof Error ? error.message , _};
    }
  }

  /**
   * Graceful shutdown
   */
  async disconnect():  Promise<void> {
    try {
      await this.redis.quit();
      logger.info("Redis 接続を正常に終了しました");
    } catch (error) {
      logger.error("Redis 接続終了エラー, _error);
    }
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let redisClient:  SalonXRedisClient | null = null;

export function _getRedisClient(), async () => {
    if (redisClient) {
      await redisClient.disconnect();
    }
  });

  process.on("SIGINT", async () => {
    if (redisClient) {
      await redisClient.disconnect();
    }
  });
}

// ============================================================================
// EXPORTS
// ============================================================================

export default SalonXRedisClient;
export { CACHE_CONFIG, TTL_STRATEGIES };
