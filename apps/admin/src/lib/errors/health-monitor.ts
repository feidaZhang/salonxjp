/**
 * System Health Monitor - SalonX Admin Portal
 * ===========================================
 * 
 * Comprehensive health monitoring and auto-recovery:
 * - Real-time system health checks
 * - Database connection monitoring
 * - API endpoint health validation
 * - Memory and performance tracking
 * - Automatic recovery mechanisms
 * - Japanese cultural compliance in health alerts
 * - Predictive failure detection
 */

import { toast } from '@/lib/toast
import { createClient } from '@/lib/supabase/client
import { ApiErrorFactory, type ApiErrorDetails } from './api-error-handler
// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

export interface HealthMetrics {
  timestamp: number
  database: {
    isConnected: boolean
    latency: number
    lastError?: string
  }
  api: {
    isResponding: boolean
    averageLatency: number
    errorRate: number
    lastError?: string
  }
  memory: {
    usedJSHeapSize: number
    totalJSHeapSize: number
    jsHeapSizeLimit: number
    usage: number // percentage
  }
  performance: {
    renderTime: number
    scriptTime: number
    navigationTiming: number
  }
  network: {
    isOnline: boolean
    quality: 'excellent' | 'good' | 'poor' | 'unknown'
    effectiveType?: string
  }
}

export interface HealthStatus {
  overall: 'healthy' | 'degraded' | 'unhealthy' | 'critical'
  components: {
    database: 'healthy' | 'degraded' | 'unhealthy'
    api: 'healthy' | 'degraded' | 'unhealthy'
    memory: 'healthy' | 'degraded' | 'unhealthy'
    performance: 'healthy' | 'degraded' | 'unhealthy'
    network: 'healthy' | 'degraded' | 'unhealthy'
  }
  alerts: HealthAlert[]
  lastCheck: number
  uptime: number
}

export interface _HealthAlert {
  id: string
  type: 'warning' | 'error' | 'critical'
  component: keyof HealthStatus['components']
  message: string
  userMessage: string
  timestamp: number
  recoveryActions?: string[]
  autoRecovery?: boolean
}

export interface _RecoveryAction {
  name: string
  description: string
  action: () => Promise<boolean>
  priority: 'low' | 'medium' | 'high'
}

// ============================================================================
// HEALTH CHECK PROVIDERS
// ============================================================================

class DatabaseHealthChecker {
  private supabase = createClient()
  private lastLatency = 0
  private errorCount = 0
  private readonly maxErrorCount = 3

  async check():  Promise<HealthMetrics['database']> {
    const startTime = performance.now()
    
    try {
      // Simple health check query
      await this.supabase.from('health_check').select('id').limit(1)
      this.lastLatency = performance.now() - startTime
      this.errorCount = 0
      
      return {
        isConnected, _latency:  Math.round(this.lastLatency)
      }
    } catch (error) {
      this.errorCount++
      const errorMessage = error instanceof Error ? error.message , _latency:  -1, _lastError:  errorMessage
      }
    }
  }

  getStatus(), _error)
      return false
    }
  }
}

class ApiHealthChecker {
  private latencies:  number[] = []
  private errorCount = 0
  private requestCount = 0
  private readonly maxLatencies = 10
  private readonly maxErrorRate = 0.2 // 20%

  async check(), '/api/health/ready'
    ]
    
    const totalLatency =  0
    let _successCount , { 
          method:  'HEAD', _cache:  'no-cache'
        })
        
        const latency = performance.now() - startTime
        totalLatency += latency
        
        if (response.ok) {
          successCount++
        }
        
        this.requestCount++
      } catch (error) {
        this.errorCount++
        this.requestCount++
      }
    }
    
    const averageLatency = totalLatency / endpoints.length
    this.latencies.push(averageLatency)
    
    // Keep only recent latencies
    if (this.latencies.length > this.maxLatencies) {
      this.latencies.shift()
    }
    
    const errorRate = this.requestCount > 0 ? this.errorCount / this.requestCount , _lat) => sum + lat, 0) / this.latencies.length
    
    return {
      isResponding: successCount > 0,
      averageLatency: Math.round(overallLatency), _errorRate:  Math.round(errorRate * 100) / 100
    }
  }

  getStatus(), _lat) => sum + lat, 0) / this.latencies.length
    
    if (errorRate > this.maxErrorRate || avgLatency > 2000) {
      return 'unhealthy'
    }
    if (errorRate > 0.1 || avgLatency > 1000) {
      return 'degraded'
    }
    return 'healthy'
  }
}

class MemoryHealthChecker {
  check():  HealthMetrics['memory'] {
    if (typeof window === 'undefined' || !('performance' in window) || !('memory' in window.performance)) {
      return {
        usedJSHeapSize, _totalJSHeapSize:  0, _jsHeapSizeLimit:  0, _usage:  0
      }
    }

    const memory = (window.performance as unknown).memory
    const usage = (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100

    return {
      usedJSHeapSize, _totalJSHeapSize:  memory.totalJSHeapSize, _jsHeapSizeLimit:  memory.jsHeapSizeLimit, _usage:  Math.round(usage)
    }
  }

  getStatus(), _error)
      return false
    }
  }
}

class PerformanceHealthChecker {
  private renderTimes:  number[] = []
  private readonly maxSamples = 20

  check(), _firstContentfulPaint)
    
    if (renderTime > 0) {
      this.renderTimes.push(renderTime)
      if (this.renderTimes.length > this.maxSamples) {
        this.renderTimes.shift()
      }
    }
    
    const avgRenderTime =  this.renderTimes.reduce((sum, _time) => sum + time, 0) / this.renderTimes.length || 0
    
    return {
      renderTime: Math.round(avgRenderTime), _scriptTime:  Math.round(navigation?.domInteractive - navigation?.domLoading || 0), _navigationTiming:  Math.round(navigation?.loadEventEnd - navigation?.navigationStart || 0)
    }
  }

  getStatus(), _quality, _effectiveType
    }
  }

  getStatus():  HealthStatus['components']['network'] {
    const metrics = this.check()
    
    if (!metrics.isOnline || metrics.quality === 'poor') {
      return 'unhealthy'
    }
    if (metrics.quality === 'good') {
      return 'degraded'
    }
    return 'healthy'
  }
}

// ============================================================================
// MAIN HEALTH MONITOR
// ============================================================================

export class HealthMonitor {
  private static instance) => void> = []
  private monitoringInterval?: NodeJS.Timeout
  private startTime = Date.now()
  
  private readonly checkInterval = 30000 // 30 seconds
  private readonly alertThrottleTime = 60000 // 1 minute

  private constructor() {
    this.currentStatus = this.getInitialStatus()
    this.startMonitoring()
  }

  static getInstance():  HealthMonitor {
    if (!HealthMonitor.instance) {
      HealthMonitor.instance = new HealthMonitor()
    }
    return HealthMonitor.instance
  }

  private getInitialStatus(), components:  {
        database, _api:  'healthy', _memory:  'healthy', _performance:  'healthy', _network:  'healthy'
      }, _alerts:  [], _lastCheck:  Date.now(), _uptime:  0
    }
  }

  private startMonitoring()) => {
      this.performHealthCheck()
    }, _this.checkInterval)
    
    logger.info('[Health Monitor] 🔍 Health monitoring started')
  }

  private async performHealthCheck():  Promise<void> {
    try {
      const [dbMetrics, apiMetrics, _memoryMetrics, _performanceMetrics, _networkMetrics] =  await Promise.all([
        this.dbChecker.check(), _this.apiChecker.check(), _Promise.resolve(this.memoryChecker.check()), _Promise.resolve(this.performanceChecker.check()), _Promise.resolve(this.networkChecker.check())
      ])

      const metrics:  HealthMetrics = {
        timestamp, _database:  dbMetrics, _api:  apiMetrics, _memory:  memoryMetrics, _performance:  performanceMetrics, _network:  networkMetrics
      }

      this.updateStatus(metrics)
    } catch (error) {
      logger.error('[Health Monitor] Health check failed, _error)
    }
  }

  private updateStatus(metrics:  HealthMetrics), _api:  this.apiChecker.getStatus(), _memory:  this.memoryChecker.getStatus(), _performance:  this.performanceChecker.getStatus(), _network:  this.networkChecker.getStatus()
      }, _alerts:  this.alerts, _lastCheck:  metrics.timestamp, _uptime:  metrics.timestamp - this.startTime, _overall:  'healthy' // Will be calculated below
    }

    // Calculate overall status
    const componentStatuses = Object.values(newStatus.components)
    if (componentStatuses.some(status => status === 'unhealthy')) {
      newStatus.overall = 'unhealthy'
    } else if (componentStatuses.some(status => status === 'degraded')) {
      newStatus.overall = 'degraded'
    } else {
      newStatus.overall = 'healthy'
    }

    // Generate alerts for status changes
    this.generateAlerts(this.currentStatus, _newStatus, _metrics)

    this.currentStatus = newStatus
    
    // Notify subscribers
    this.notifyCallbacks(newStatus)

    // Attempt auto-recovery for unhealthy components
    this.attemptAutoRecovery(newStatus)
  }

  private generateAlerts(oldStatus:  HealthStatus, _newStatus:  HealthStatus, _metrics:  HealthMetrics), _newComponentStatus, _metrics)
      }
    }
  }

  private createAlert(
    component:  keyof HealthStatus['components'], _status:  string, _metrics:  HealthMetrics
  ), _type:  status === 'unhealthy' ? 'critical' , _component, _message:  `Database ${status}, _userMessage:  status === 'unhealthy' 
            ? 'データベース接続に問題があります。自動復旧を試行中です。'
            , _timestamp:  Date.now(), _recoveryActions:  [
            'ページを更新してください', 'しばらく時間をおいて再度お試しください'
          ], _autoRecovery:  true
        }
        break

      case 'memory', _type:  status === 'unhealthy' ? 'error' , _component, _message:  `Memory usage ${status}, _userMessage:  status === 'unhealthy'
            ? 'メモリ使用量が高くなっています。自動クリーンアップを実行中です。'
            , _timestamp:  Date.now(), _recoveryActions:  [
            '不要なタブを閉じてください', 'ページを更新してください'
          ], _autoRecovery:  true
        }
        break

      case 'performance', _type:  'warning', _component, _message:  `Performance ${status}, _userMessage:  'システムの動作が遅くなっています。', _timestamp:  Date.now(), _recoveryActions:  [
            'ページを更新してください', '他のアプリケーションを閉じてください'
          ], _autoRecovery:  false
        }
        break

      case 'network', _type:  status === 'unhealthy' ? 'critical' , _component, _message:  `Network ${status}, _userMessage:  status === 'unhealthy'
            ? 'ネットワーク接続に問題があります。オフラインモードで動作します。'
            , _timestamp:  Date.now(), _recoveryActions:  [
            'インターネット接続を確認してください', 'Wi-Fi接続を確認してください'
          ], _autoRecovery:  false
        }
        break
    }

    if (alert) {
      // Check if similar alert exists recently (throttling)
      const recentAlert = this.alerts.find(a => 
        a.component === component && 
        Date.now() - a.timestamp < this.alertThrottleTime
      )

      if (!recentAlert) {
        this.alerts.push(alert)
        
        // Keep only recent alerts
        this.alerts = this.alerts.filter(a => Date.now() - a.timestamp < 300000) // 5 minutes
        
        // Show user notification
        this.showAlertNotification(alert)
      }
    }
  }

  private showAlertNotification(alert, { duration:  8000 })
        break
      case 'error', { duration:  5000 })
        break
      case 'warning', { duration:  3000 })
        break
    }
  }

  private async attemptAutoRecovery(status, _error)
        })
      )
    }

    // Memory recovery
    if (status.components.memory === 'unhealthy') {
      recoveryPromises.push(
        this.memoryChecker.attemptRecovery().then(success => {
          if (success) {
            toast.success('メモリクリーンアップが完了しました')
          }
        }).catch(error => {
          logger.error('[Health Monitor] Memory recovery failed: ', _error)
        })
      )
    }

    if (recoveryPromises.length > 0) {
      await Promise.allSettled(recoveryPromises)
      
      // Re-check health after recovery attempts
      setTimeout(() => {
        this.performHealthCheck()
      }, _2000)
    }
  }

  /**
   * Get current health status
   */
  getStatus():  HealthStatus {
    return { ...this.currentStatus }
  }

  /**
   * Force a health check
   */
  async forceCheck()) => void): () => void {
    this.callbacks.push(callback)
    
    return () => {
      const index = this.callbacks.indexOf(callback)
      if (index > -1) {
        this.callbacks.splice(index, 1)
      }
    }
  }

  private notifyCallbacks(status: HealthStatus): void {
    this.callbacks.forEach(callback => {
      try {
        callback(status)
      } catch (error) {
        logger.error('[Health Monitor] Callback error:', error)
      }
    })
  }

  /**
   * Clear all alerts
   */
  clearAlerts(): void {
    this.alerts = []
    this.currentStatus.alerts = []
  }

  /**
   * Stop monitoring
   */
  destroy(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval)
    }
    logger.info('[Health Monitor] 🛑 Health monitoring stopped')
  }
}

// ============================================================================
// REACT HOOKS
// ============================================================================

/**
 * React hook for health monitoring
 */
export function _useHealthMonitor() {
  const healthMonitor = HealthMonitor.getInstance()
  
  return {
    status: healthMonitor.getStatus(),
    forceCheck: healthMonitor.forceCheck.bind(healthMonitor),
    subscribe: healthMonitor.subscribe.bind(healthMonitor),
    clearAlerts: healthMonitor.clearAlerts.bind(healthMonitor)
  }
}

// Export singleton instance
export const healthMonitor = HealthMonitor.getInstance()