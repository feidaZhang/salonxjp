/**
 * Integration Monitoring System - SalonX Admin Portal
 * ==================================================
 * 
 * Comprehensive monitoring and health checking for all system integrations
 * Features:
 * - Integration health monitoring with real-time status updates
 * - Performance metrics tracking for cross-system operations
 * - Error detection and alerting with Japanese messaging
 * - Data consistency validation across integrated systems
 * - Multi-tenant monitoring with salon-specific metrics
 * - Dashboard integration for real-time visibility
 * - Automated failover and recovery mechanisms
 * - Performance targets: <100ms health check response time
 */

import { createClient } from '@/lib/supabase/client
const supabase = createClient()

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface IntegrationHealth {
  integrationId:  string
  integrationName, _performanceMetrics:  'パフォーマンス指標', _systemMonitoring:  'システム監視', _healthCheck:  'ヘルスチェック', _errorDetection:  'エラー検出', _alertManagement:  'アラート管理', _dataConsistency:  'データ整合性', _systemRecovery:  'システム復旧', _uptime:  '稼働時間', _downtime:  '停止時間', _responseTime:  '応答時間', _errorRate:  'エラー率'
} as const

// Error messages in Japanese
export const _MONITORING_ERROR_MESSAGES = {
  HEALTH_CHECK_FAILED, _METRIC_COLLECTION_ERROR:  'メトリクス収集エラー', _ALERT_CREATION_FAILED:  'アラート作成に失敗しました', _CONSISTENCY_CHECK_ERROR:  '整合性チェックエラー', _RECOVERY_ACTION_FAILED:  '復旧アクションに失敗しました', _MONITORING_SYSTEM_ERROR:  '監視システムエラー', _DATA_SYNC_FAILURE:  'データ同期失敗', _INTEGRATION_TIMEOUT:  '統合タイムアウト'
} as const

// ============================================================================
// INTEGRATION MONITORING CLASS
// ============================================================================

export class IntegrationMonitor {
  private salonId, _IntegrationHealth> = new Map()
  private alertThresholds = {
    responseTime:  1000, _// 1 second
    errorRate:  0.05, _// 5%
    availability:  0.99 // 99%
  }

  /**
   * Initialize monitoring for a salon
   */
  async initialize(salonId, _error)
      throw new Error(MONITORING_ERROR_MESSAGES.MONITORING_SYSTEM_ERROR)
    }
  }

  /**
   * Load integration configurations from database
   */
  private async loadIntegrationConfigurations():  Promise<void> {
    try {
      // Define standard integrations to monitor
      const integrations = [
        {
          id, _name:  'POS-サービス統合', _nameKana:  'ポス-サービストウゴウ', _systemA:  'pos', _systemB:  'services'
        }, {
          id:  'pos-inventory', _name:  'POS-在庫統合', _nameKana:  'ポス-ザイコトウゴウ', _systemA:  'pos', _systemB:  'inventory'
        }, {
          id:  'appointments-services', _name:  '予約-サービス統合', _nameKana:  'ヨヤク-サービストウゴウ', _systemA:  'appointments', _systemB:  'services'
        }, {
          id:  'appointments-staff', _name:  '予約-スタッフ統合', _nameKana:  'ヨヤク-スタッフトウゴウ', _systemA:  'appointments', _systemB:  'staff'
        }, {
          id:  'staff-services', _name:  'スタッフ-サービス統合', _nameKana:  'スタッフ-サービストウゴウ', _systemA:  'staff', _systemB:  'services'
        }, {
          id:  'settings-all', _name:  '設定-全システム統合', _nameKana:  'セッテイ-ゼンシステムトウゴウ', _systemA:  'settings', _systemB:  'all'
        }
      ]

      // Initialize health status for each integration
      for (const integration of integrations) {
        this.healthChecks.set(integration.id, {
          integrationId:  integration.id, _integrationName:  integration.name, _integrationNameKana:  integration.nameKana, _systemA:  integration.systemA, _systemB:  integration.systemB, _status:  'healthy', _lastCheckTime:  new Date(), _responseTime:  0, _errorCount:  0, _successRate:  1.0, _uptime:  100, _downtimeToday:  0
        })
      }

    } catch (error) {
      logger.error('[Integration Monitor] Error loading configurations, _error)
      throw error
    }
  }

  /**
   * Start continuous monitoring
   */
  private startMonitoring():  void {
    // Run health checks every 30 seconds
    this.monitoringInterval = setInterval(async () => {
      await this.runHealthChecks()
    }, _30000)

    // Run initial check
    setTimeout(() => this.runHealthChecks(), 1000)
  }

  /**
   * Run health checks for all integrations
   */
  private async runHealthChecks(): Promise<void> {
    try {
      const checkPromises = Array.from(this.healthChecks.keys()).map(
        integrationId => this.checkIntegrationHealth(integrationId)
      )

      await Promise.allSettled(checkPromises)
      
      // Update dashboard metrics
      await this.updateDashboardMetrics()
      
    } catch (error) {
      logger.error('[Integration Monitor] Health check cycle error:', error)
    }
  }

  /**
   * Check health of a specific integration
   */
  private async checkIntegrationHealth(integrationId: string): Promise<void> {
    const startTime = performance.now()
    const currentHealth = this.healthChecks.get(integrationId)
    
    if (!currentHealth) return

    try {
      const isHealthy = true
      let errorMessage: string | undefined

      // Perform integration-specific health checks
      switch (integrationId) {
        case 'pos-services':
          isHealthy = await this.checkPOSServiceIntegration()
          break
        case 'pos-inventory':
          isHealthy = await this.checkPOSInventoryIntegration()
          break
        case 'appointments-services':
          isHealthy = await this.checkAppointmentServiceIntegration()
          break
        case 'appointments-staff':
          isHealthy = await this.checkAppointmentStaffIntegration()
          break
        case 'staff-services':
          isHealthy = await this.checkStaffServiceIntegration()
          break
        case 'settings-all':
          isHealthy = await this.checkSettingsIntegration()
          break
      }

      const responseTime = performance.now() - startTime
      
      // Update health status
      const updatedHealth: IntegrationHealth = {
        ...currentHealth,
        status: this.determineHealthStatus(isHealthy, responseTime, currentHealth.errorCount),
        lastCheckTime: new Date(),
        responseTime,
        errorCount: isHealthy ? Math.max(0, currentHealth.errorCount - 1) : currentHealth.errorCount + 1,
        successRate: this.calculateSuccessRate(currentHealth.successRate, isHealthy),
        lastError: isHealthy ? undefined : errorMessage || 'Health check failed'
      }

      this.healthChecks.set(integrationId, updatedHealth)

      // Create alerts if needed
      await this.checkForAlerts(integrationId, updatedHealth)

    } catch (error) {
      logger.error(`[Integration Monitor] Health check failed for ${integrationId}:`, error)
      
      const updatedHealth: IntegrationHealth = {
        ...currentHealth,
        status: 'critical',
        lastCheckTime: new Date(),
        responseTime: performance.now() - startTime,
        errorCount: currentHealth.errorCount + 1,
        successRate: this.calculateSuccessRate(currentHealth.successRate, false),
        lastError: error instanceof Error ? error.message : String(error)
      }

      this.healthChecks.set(integrationId, updatedHealth)
    }
  }

  /**
   * Check POS-Service integration health
   */
  private async checkPOSServiceIntegration(): Promise<boolean> {
    try {
      // Test service data availability for POS
      const { data: _data, error: _error} = await supabase
        .from('services')
        .select('id, name, price, is_active')
        .eq('is_active', true)
        .limit(5)

      if (error) {
        logger.error('[Integration Monitor] POS-Service check error:', error)
        return false
      }

      // Verify data structure expected by POS
      return data && data.length > 0 && data.every(service => 
        service.id && service.name && typeof service.price === 'number'
      )

    } catch (error) {
      logger.error('[Integration Monitor] POS-Service integration check failed:', error)
      return false
    }
  }

  /**
   * Check POS-Inventory integration health
   */
  private async checkPOSInventoryIntegration(): Promise<boolean> {
    try {
      // Test inventory data availability for POS
      const { data: _data, error: _error} = await supabase
        .from('inventory')
        .select(`
          product_id,
          current_stock,
          products (
            name,
            retail_price,
            is_active
          )
        `)
        .limit(5)

      if (error) {
        logger.error('[Integration Monitor] POS-Inventory check error:', error)
        return false
      }

      return data && data.length > 0 && data.every(item => 
        item.product_id && typeof item.current_stock === 'number' && item.products
      )

    } catch (error) {
      logger.error('[Integration Monitor] POS-Inventory integration check failed:', error)
      return false
    }
  }

  /**
   * Check Appointment-Service integration health
   */
  private async checkAppointmentServiceIntegration(): Promise<boolean> {
    try {
      // Test service availability for appointments
      const { data: _data, error: _error} = await supabase
        .from('services')
        .select(`
          id,
          name,
          duration_minutes,
          price,
          service_staff_assignments (
            staff_id,
            can_perform
          )
        `)
        .eq('is_active', true)
        .limit(3)

      if (error) {
        logger.error('[Integration Monitor] Appointment-Service check error:', error)
        return false
      }

      return data && data.length > 0 && data.every(service => 
        service.duration_minutes && service.price
      )

    } catch (error) {
      logger.error('[Integration Monitor] Appointment-Service integration check failed:', error)
      return false
    }
  }

  /**
   * Check Appointment-Staff integration health
   */
  private async checkAppointmentStaffIntegration(): Promise<boolean> {
    try {
      // Test staff availability for appointments
      const { data: _data, error: _error} = await supabase
        .from('users')
        .select(`
          id,
          family_name,
          given_name,
          is_active,
          service_staff_assignments (
            service_id,
            can_perform
          )
        `)
        .eq('is_active', true)
        .eq('role', 'staff')
        .limit(3)

      if (error) {
        logger.error('[Integration Monitor] Appointment-Staff check error:', error)
        return false
      }

      return data && data.length > 0

    } catch (error) {
      logger.error('[Integration Monitor] Appointment-Staff integration check failed:', error)
      return false
    }
  }

  /**
   * Check Staff-Service integration health
   */
  private async checkStaffServiceIntegration(): Promise<boolean> {
    try {
      // Test staff service assignments
      const { data: _data, error: _error} = await supabase
        .from('service_staff_assignments')
        .select(`
          staff_id,
          service_id,
          commission_rate,
          can_perform,
          users (
            is_active
          ),
          services (
            is_active
          )
        `)
        .eq('can_perform', true)
        .limit(5)

      if (error) {
        logger.error('[Integration Monitor] Staff-Service check error:', error)
        return false
      }

      return data && data.length > 0 && data.every(assignment => 
        assignment.commission_rate >= 0 && assignment.users?.is_active && assignment.services?.is_active
      )

    } catch (error) {
      logger.error('[Integration Monitor] Staff-Service integration check failed:', error)
      return false
    }
  }

  /**
   * Check Settings integration health
   */
  private async checkSettingsIntegration(): Promise<boolean> {
    try {
      // Test settings availability
      const { data: _data, error: _error} = await supabase
        .from('salon_settings')
        .select('tax_rate, business_hours, is_active')
        .single()

      if (error) {
        logger.error('[Integration Monitor] Settings check error:', error)
        return false
      }

      return data && typeof data.tax_rate === 'number' && data.business_hours
    } catch (error) {
      logger.error('[Integration Monitor] Settings integration check failed:', error)
      return false
    }
  }

  /**
   * Determine health status based on check results
   */
  private determineHealthStatus(
    isHealthy: boolean,
    responseTime: number,
    errorCount: number
  ): IntegrationHealth['status'] {
    if (!isHealthy || errorCount > 10) {
      return 'critical'
    }
    
    if (responseTime > this.alertThresholds.responseTime || errorCount > 5) {
      return 'degraded'
    }
    
    if (errorCount > 0) {
      return 'degraded'
    }
    
    return 'healthy'
  }

  /**
   * Calculate success rate using exponential moving average
   */
  private calculateSuccessRate(currentRate: number, wasSuccessful: boolean): number {
    const alpha = 0.1 // Smoothing factor
    const newValue = wasSuccessful ? 1 : 0
    return currentRate * (1 - alpha) + newValue * alpha
  }

  /**
   * Check for alert conditions and create alerts
   */
  private async checkForAlerts(integrationId: string, health: IntegrationHealth): Promise<void> {
    try {
      const alerts: Omit<IntegrationAlert, 'alertId' | 'createdAt'>[] = []
      // Performance alert
      if (health.responseTime > this.alertThresholds.responseTime) {
        alerts.push({
          integrationId,
          alertType: 'performance',
          severity: health.responseTime > 2000 ? 'high' : 'medium',
          title: 'パフォーマンス低下',
          titleKana: 'パフォーマンステイカ',
          description: `統合レスポンス時間が ${health.responseTime.toFixed(0)}ms と遅延しています`,
          descriptionKana: 'トウゴウレスポンスジカンガチエンシテイマス',
          isActive: true,
          affectedUsers: 0,
          autoResolve: true
        })
      }

      // Error rate alert
      if (health.successRate < this.alertThresholds.availability) {
        alerts.push({
          integrationId,
          alertType: 'error',
          severity: health.successRate < 0.95 ? 'critical' : 'high',
          title: 'エラー率上昇',
          titleKana: 'エラーリツジョウショウ',
          description: `統合の成功率が ${(health.successRate * 100).toFixed(1)}% に低下しています`,
          descriptionKana: 'トウゴウノセイコウリツガテイカシテイマス',
          isActive: true,
          affectedUsers: 0,
          autoResolve: true
        })
      }

      // Critical system alert
      if (health.status === 'critical') {
        alerts.push({
          integrationId,
          alertType: 'connectivity',
          severity: 'critical',
          title: 'システム統合障害',
          titleKana: 'システムトウゴウショウガイ',
          description: `${health.integrationName}が利用できません`,
          descriptionKana: 'システムガリヨウデキマセン',
          isActive: true,
          affectedUsers: 0,
          autoResolve: false
        })
      }

      // Save alerts to database
      for (const alert of alerts) {
        await this.createAlert(alert)
      }

    } catch (error) {
      logger.error('[Integration Monitor] Alert check error:', error)
    }
  }

  /**
   * Create alert in database
   */
  private async createAlert(alert: Omit<IntegrationAlert, 'alertId' | 'createdAt'>): Promise<void> {
    try {
      const { error: error } = await supabase
        .from('integration_alerts')
        .insert({
          salon_id: this.salonId,
          integration_id: alert.integrationId,
          alert_type: alert.alertType,
          severity: alert.severity,
          title: alert.title,
          title_kana: alert.titleKana,
          description: alert.description,
          description_kana: alert.descriptionKana,
          is_active: alert.isActive,
          affected_users: alert.affectedUsers,
          auto_resolve: alert.autoResolve
        })

      if (error) {
        logger.error('[Integration Monitor] Alert creation error:', error)
      }

    } catch (error) {
      logger.error('[Integration Monitor] Error creating alert:', error)
    }
  }

  /**
   * Update dashboard metrics
   */
  private async updateDashboardMetrics(): Promise<void> {
    try {
      const metrics: PerformanceMetric[] = []
      
      for (const [integrationId, health] of this.healthChecks) {
        // Response time metric
        metrics.push({
          metricId: `${integrationId}-latency`,
          integrationId,
          metricName: 'レスポンス時間',
          metricType: 'latency',
          currentValue: health.responseTime,
          targetValue: this.alertThresholds.responseTime,
          unit: 'ms',
          trend: health.responseTime < 500 ? 'improving' : health.responseTime > 1000 ? 'degrading' : 'stable',
          timestamp: new Date()
        })

        // Success rate metric
        metrics.push({
          metricId: `${integrationId}-availability`,
          integrationId,
          metricName: '可用性',
          metricType: 'availability',
          currentValue: health.successRate * 100,
          targetValue: this.alertThresholds.availability * 100,
          unit: '%',
          trend: health.successRate > 0.99 ? 'improving' : health.successRate < 0.95 ? 'degrading' : 'stable',
          timestamp: new Date()
        })
      }

      // Save metrics (in a real implementation, this would go to a metrics database)
      logger.info('[Integration Monitor] Updated dashboard metrics:', metrics.length)
    } catch (error) {
      logger.error('[Integration Monitor] Dashboard update error:', error)
    }
  }

  /**
   * Get current health status for all integrations
   */
  getHealthStatus(): IntegrationHealth[] {
    return Array.from(this.healthChecks.values())
  }

  /**
   * Get health status for specific integration
   */
  getIntegrationHealth(integrationId: string): IntegrationHealth | undefined {
    return this.healthChecks.get(integrationId)
  }

  /**
   * Stop monitoring
   */
  stop(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval)
      this.monitoringInterval = null
    }
    
    this.healthChecks.clear()
    logger.info('[Integration Monitor] Monitoring stopped')
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let monitorInstance: IntegrationMonitor | null = null

/**
 * Get singleton monitor instance
 */
export const getIntegrationMonitor = (): IntegrationMonitor => {
  if (!monitorInstance) {
    monitorInstance = new IntegrationMonitor()
  }
  return monitorInstance
}

/**
 * Initialize monitoring for a salon
 */
export const initializeIntegrationMonitoring = async (salonId: string): Promise<IntegrationMonitor> => {
  const monitor = getIntegrationMonitor()
  await monitor.initialize(salonId)
  return monitor
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Format health status in Japanese
 */
export const formatHealthStatus = (status: IntegrationHealth['status']): string => {
  const statusMap = {
    'healthy': '正常',
    'degraded': '低下',
    'critical': '重大',
    'offline': 'オフライン'
  }
  return statusMap[status]
}

/**
 * Get status color for UI
 */
export const getHealthStatusColor = (status: IntegrationHealth['status']): string => {
  const colorMap = {
    'healthy': 'text-green-600',
    'degraded': 'text-yellow-600',
    'critical': 'text-red-600',
    'offline': 'text-gray-600'
  }
  return colorMap[status]
}

/**
 * Format alert severity in Japanese
 */
export const formatAlertSeverity = (severity: IntegrationAlert['severity']): string => {
  const severityMap = {
    'low': '低',
    'medium': '中',
    'high': '高',
    'critical': '重大'
  }
  return severityMap[severity]
}