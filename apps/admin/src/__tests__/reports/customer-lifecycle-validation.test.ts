/**
 * Customer Lifecycle Analysis Validation Tests
 * ===========================================
 * 
 * Comprehensive validation testing for Customer Lifecycle Analysis system
 * Testing Framework: Jest + React Testing Library
 * 
 * Validation Areas:
 * - Color coding accuracy (blue/pink/purple/red classification)
 * - Cohort calculation verification  
 * - Churn prediction accuracy
 * - Customer segmentation logic
 * - Visit pattern recognition
 * - Value classification algorithms
 * - Japanese cultural compliance in lifecycle labels
 * - Retention rate calculations
 * - Lifecycle stage transitions
 * - Risk scoring algorithms
 * 
 * Color Coding System: 
 * - Blue, _screen, _waitFor, _fireEvent} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { calculateCustomerLifecycleStage, _calculateChurnRisk, _calculateCustomerValue, _calculateCohortRetention, _assignLifecycleColor, _predictNextVisit, _identifyUsageTrends, _generatePersonalizedRecommendations } from '@/lib/reports/customerLifecycleAnalysis'
import { transformCustomerLifecycleData, _generateCohortAnalysis, _calculateRetentionMetrics } from '@/lib/reports/businessLogic'
import { formatJapaneseCurrency, _JAPANESE_TERMS } from '@/lib/culturalCompliance'
import type { 
  CustomerLifecycleRow, _CustomerLifecycleData, _CohortAnalysis, _ChurnPrediction, _CustomerSegmentation
} from '@salonx/shared-types'
// Test data fixtures
const _createCustomerFixture = (overrides:  Partial<CustomerLifecycleRow> = {}), _customer_name:  '田中花子', _customer_name_kana:  'タナカハナコ', _lifecycle_stage:  'regular', _churn_risk:  'low', _customer_value:  'premium', _last_visit_date:  '2024-01-25', _last_visit_days_ago:  3, _total_visits:  15, _total_revenue:  180000, _average_visit_interval:  21, _predicted_next_visit:  '2024-02-15', _churn_probability:  0.15, _...overrides
})

describe('Color Coding Accuracy - Blue/Pink/Purple/Red Classification', () => {
  test('should assign blue color to new customers', () => {
    const _newCustomer = createCustomerFixture({
      lifecycle_stage:  'new', _total_visits:  2, _last_visit_days_ago:  5, _churn_risk:  'low'
    })

    const _color = assignLifecycleColor(newCustomer)
    expect(color.code).toBe('blue')
    expect(color.class).toBe('lifecycle-new color-blue')
    expect(color.label).toBe('新規お客様')
    expect(color.description).toBe('最近ご来店いただいた新しいお客様')
  })

  test('should assign pink color to regular customers', () => {
    const _regularCustomer = createCustomerFixture({
      lifecycle_stage:  'regular', _total_visits:  15, _last_visit_days_ago:  14, _churn_risk:  'low', _average_visit_interval:  21
    })

    const _color = assignLifecycleColor(regularCustomer)
    expect(color.code).toBe('pink')
    expect(color.class).toBe('lifecycle-regular color-pink')
    expect(color.label).toBe('常連お客様')
    expect(color.description).toBe('定期的にご来店いただいている大切なお客様')
  })

  test('should assign purple color to at-risk customers', () => {
    const _atRiskCustomer = createCustomerFixture({
      lifecycle_stage:  'at_risk', _total_visits:  8, _last_visit_days_ago:  75, _churn_risk:  'high', _churn_probability:  0.85
    })

    const _color = assignLifecycleColor(atRiskCustomer)
    expect(color.code).toBe('purple')
    expect(color.class).toBe('lifecycle-at-risk color-purple')
    expect(color.label).toBe('要注意お客様')
    expect(color.description).toBe('しばらくご来店がないお客様、フォローが必要')
  })

  test('should assign red color to churned customers', () => {
    const _churnedCustomer = createCustomerFixture({
      lifecycle_stage:  'churned', _total_visits:  5, _last_visit_days_ago:  180, _churn_risk:  'very_high', _churn_probability:  0.95
    })

    const _color = assignLifecycleColor(churnedCustomer)
    expect(color.code).toBe('red')
    expect(color.class).toBe('lifecycle-churned color-red')
    expect(color.label).toBe('離脱お客様')
    expect(color.description).toBe('長期間ご来店がなく離脱したと思われるお客様')
  })

  test('should handle edge cases in color assignment', () => {
    const _edgeCases = [
      {
        customer: createCustomerFixture({
          lifecycle_stage:  'new', _total_visits:  1, _last_visit_days_ago:  30, _churn_risk:  'medium'
        }), _expectedColor:  'blue', _description:  'New customer with single visit but older date'
      }, {
        customer:  createCustomerFixture({
          lifecycle_stage, _total_visits:  50, _last_visit_days_ago:  45, _churn_risk:  'medium'
        }), _expectedColor:  'purple', _// Should be at-risk due to long absence
        description:  'Regular customer with long absence should become at-risk'
      }
    ]

    edgeCases.forEach(({ customer, _expectedColor, _description:  _description }) => {
      const _color = assignLifecycleColor(customer)
      expect(color.code).toBe(expectedColor)
    })
  })

  test('should validate color accessibility standards', () => {
    const _lifecycleStages = ['new', 'regular', 'at_risk', 'churned'] as const
    lifecycleStages.forEach(stage => {
      const _customer = createCustomerFixture({ lifecycle_stage:  stage })
      const _color = assignLifecycleColor(customer)
      
      // Colors should have sufficient contrast ratios
      expect(color.hexCode).toMatch(/^#[0-9A-F]{6}$/i)
      expect(color.accessibilityRating).toBeGreaterThanOrEqual(4.5) // WCAG AA standard
      
      // Should have alternative indicators for color-blind users
      expect(color.icon).toBeDefined()
      expect(color.pattern).toBeDefined()
    })
  })
})

describe('Cohort Calculation Verification', () => {
  test('should calculate monthly cohort retention correctly', () => {
    const _cohortData = [
      // January 2024 cohort - 10 new customers
      ...Array.from({ length:  10 }, _(_, _i) => ({
        customer_id:  `jan-cust-${i + 1}`, _registration_date:  '2024-01-15', _visit_date:  '2024-01-15'
      })), _// 8 of them came back in February
      ...Array.from({ length:  8 }, _(_, _i) => ({
        customer_id:  `jan-cust-${i + 1}`, _registration_date:  '2024-01-15', _visit_date:  '2024-02-10'
      })), _// 6 of them came back in March
      ...Array.from({ length:  6 }, _(_, _i) => ({
        customer_id:  `jan-cust-${i + 1}`, _registration_date:  '2024-01-15', _visit_date:  '2024-03-05'
      })), _// 5 of them came back in April
      ...Array.from({ length:  5 }, _(_, _i) => ({
        customer_id:  `jan-cust-${i + 1}`, _registration_date:  '2024-01-15', _visit_date:  '2024-04-02'
      }))
    ]

    const _cohortAnalysis = calculateCohortRetention(cohortData, '2024-01')
    expect(cohortAnalysis.cohortSize).toBe(10)
    expect(cohortAnalysis.retentionRates.month1).toBe(80) // 8/10 * 100
    expect(cohortAnalysis.retentionRates.month2).toBe(60) // 6/10 * 100
    expect(cohortAnalysis.retentionRates.month3).toBe(50) // 5/10 * 100
    
    expect(cohortAnalysis.retentionTrend).toBe('declining')
    expect(cohortAnalysis.averageRetention).toBe(63.33) // (80+60+50)/3
  })

  test('should handle cohorts with different registration patterns', () => {
    const _spreadCohortData = [
      // Customers registered throughout January
      { customer_id: 'c1', registration_date: '2024-01-05', visit_date: '2024-01-05' },
      { customer_id: 'c2', registration_date: '2024-01-15', visit_date: '2024-01-15' },
      { customer_id: 'c3', registration_date: '2024-01-25', visit_date: '2024-01-25' },
      // February visits
      { customer_id: 'c1', registration_date: '2024-01-05', visit_date: '2024-02-08' },
      { customer_id: 'c3', registration_date: '2024-01-25', visit_date: '2024-02-20' }
    ]

    const _cohortAnalysis = calculateCohortRetention(spreadCohortData, '2024-01')
    expect(cohortAnalysis.cohortSize).toBe(3)
    expect(cohortAnalysis.retentionRates.month1).toBeCloseTo(66.67, _2) // 2/3 * 100
  })

  test('should calculate retention by customer value segments', () => {
    const _segmentedCohortData = [
      // VIP customers (should have higher retention)
      { customer_id:  'vip1', _registration_date:  '2024-01-01', _customer_value:  'vip', _visit_date:  '2024-01-01' }, { customer_id:  'vip2', _registration_date:  '2024-01-01', _customer_value:  'vip', _visit_date:  '2024-01-01' }, { customer_id:  'vip1', _registration_date:  '2024-01-01', _customer_value:  'vip', _visit_date:  '2024-02-01' }, { customer_id:  'vip2', _registration_date:  '2024-01-01', _customer_value:  'vip', _visit_date:  '2024-02-01' }, _// Regular customers
      { customer_id:  'reg1', _registration_date:  '2024-01-01', _customer_value:  'regular', _visit_date:  '2024-01-01' }, { customer_id:  'reg2', _registration_date:  '2024-01-01', _customer_value:  'regular', _visit_date:  '2024-01-01' }, { customer_id:  'reg1', _registration_date:  '2024-01-01', _customer_value:  'regular', _visit_date:  '2024-02-01' }
      // reg2 doesn't return
    ]

    const _vipCohort = calculateCohortRetention(
      segmentedCohortData.filter(d => d.customer_value === 'vip'), '2024-01'
    )
    const _regularCohort =  calculateCohortRetention(
      segmentedCohortData.filter(d , '2024-01'
    )

    expect(vipCohort.retentionRates.month1).toBe(100) // Both VIP customers returned
    expect(regularCohort.retentionRates.month1).toBe(50) // Only 1 of 2 regular customers returned
  })

  test('should validate cohort analysis with Japanese formatting', () => {
    const _cohortData = [
      { customer_id: 'c1', registration_date: '2024-01-15', visit_date: '2024-01-15' },
      { customer_id: 'c2', registration_date: '2024-01-15', visit_date: '2024-01-15' },
      { customer_id: 'c1', registration_date: '2024-01-15', visit_date: '2024-02-15' }
    ]

    const _cohortAnalysis = calculateCohortRetention(cohortData, '2024-01')
    expect(cohortAnalysis.cohortLabel).toBe('2024年1月コホート')
    expect(cohortAnalysis.formattedRetentionRates.month1).toBe('50.0%')
    expect(cohortAnalysis.summary).toContain('お客様')
    expect(cohortAnalysis.summary).not.toContain('customer')
    expect(cohortAnalysis.summary).not.toContain('client')
  })
})

describe('Churn Prediction Accuracy', () => {
  test('should accurately predict high churn risk', () => {
    const _highRiskCustomer = createCustomerFixture({
      last_visit_days_ago:  90, _average_visit_interval:  21, _total_visits:  15, _total_revenue:  150000, _missed_appointments:  3, _cancellation_rate:  0.4
    })

    const _churnPrediction = calculateChurnRisk(highRiskCustomer)

    expect(churnPrediction.riskLevel).toBe('high')
    expect(churnPrediction.probability).toBeGreaterThan(0.7)
    expect(churnPrediction.confidence).toBeGreaterThan(0.8)
    expect(churnPrediction.factors).toContain('長期未来店')
    expect(churnPrediction.factors).toContain('予約キャンセル多')
    expect(churnPrediction.japaneseLabel).toBe('高リスク')
  })

  test('should accurately predict medium churn risk', () => {
    const _mediumRiskCustomer = createCustomerFixture({
      last_visit_days_ago:  45, _average_visit_interval:  28, _total_visits:  8, _total_revenue:  80000, _spending_trend:  -0.15 // 15% decrease in spending
    })

    const _churnPrediction = calculateChurnRisk(mediumRiskCustomer)

    expect(churnPrediction.riskLevel).toBe('medium')
    expect(churnPrediction.probability).toBeGreaterThan(0.3)
    expect(churnPrediction.probability).toBeLessThan(0.7)
    expect(churnPrediction.factors).toContain('支出減少傾向')
    expect(churnPrediction.japaneseLabel).toBe('中リスク')
  })

  test('should accurately predict low churn risk', () => {
    const _lowRiskCustomer = createCustomerFixture({
      last_visit_days_ago:  14, _average_visit_interval:  21, _total_visits:  25, _total_revenue:  300000, _spending_trend:  0.1, _// 10% increase in spending
      satisfaction_score:  4.8
    })

    const _churnPrediction = calculateChurnRisk(lowRiskCustomer)

    expect(churnPrediction.riskLevel).toBe('low')
    expect(churnPrediction.probability).toBeLessThan(0.3)
    expect(churnPrediction.factors).toContain('定期来店')
    expect(churnPrediction.factors).toContain('満足度高')
    expect(churnPrediction.japaneseLabel).toBe('低リスク')
  })

  test('should provide actionable recommendations based on churn risk', () => {
    const _recommendations = [
      {
        riskLevel: 'high',
        expectedActions: ['特別オファー送信', '個別連絡', '満足度調査']
      },
      {
        riskLevel: 'medium', 
        expectedActions: ['リマインダー送信', 'サービス満足度確認', '予約促進']
      },
      {
        riskLevel: 'low',
        expectedActions: ['継続フォロー', '紹介促進', 'VIP特典案内']
      }
    ]

    recommendations.forEach(_({ riskLevel, _expectedActions }) => {
      const _customer = createCustomerFixture({ churn_risk:  riskLevel as 'low' | 'medium' | 'high' })
      const _churnPrediction = calculateChurnRisk(customer)

      expect(churnPrediction.recommendedActions).toBeDefined()
      expectedActions.forEach(action => {
        expect(churnPrediction.recommendedActions).toContain(action)
      })

      // All recommendations should be in Japanese
      churnPrediction.recommendedActions.forEach(action => {
        expect(action).toMatch(/[ひらがなカタカナ漢字]/)
        expect(action).not.toMatch(/^[a-zA-Z\s]+$/)
      })
    })
  })

  test('should consider seasonal patterns in churn prediction', () => {
    const _summerCustomer = createCustomerFixture({
      last_visit_date:  '2024-06-15', _// Summer
      seasonal_pattern:  'summer_heavy', _last_visit_days_ago:  60
    })

    const _winterCustomer = createCustomerFixture({
      last_visit_date, _// Winter
      seasonal_pattern:  'winter_heavy', _last_visit_days_ago:  60
    })

    const _summerPrediction = calculateChurnRisk(summerCustomer)
    const _winterPrediction = calculateChurnRisk(winterCustomer)

    // Same absence duration but different risk due to seasonal patterns
    expect(summerPrediction.seasonalAdjustment).toBeDefined()
    expect(winterPrediction.seasonalAdjustment).toBeDefined()
    
    // Customer with summer preference should have lower risk in winter absence
    expect(summerPrediction.probability).not.toEqual(winterPrediction.probability)
  })
})

describe('Customer Segmentation Logic', () => {
  test('should correctly segment customers by value', () => {
    const _customers = [
      createCustomerFixture({
        customer_id:  'vip-1', _total_revenue:  500000, _total_visits:  50, _last_visit_days_ago:  7
      }), _createCustomerFixture({
        customer_id:  'premium-1', _total_revenue:  200000, _total_visits:  20, _last_visit_days_ago:  14
      }), _createCustomerFixture({
        customer_id:  'regular-1', _total_revenue:  80000, _total_visits:  10, _last_visit_days_ago:  21
      }), _createCustomerFixture({
        customer_id:  'occasional-1', _total_revenue:  25000, _total_visits:  3, _last_visit_days_ago:  60
      })
    ]

    const _segmentation = customers.map(customer => ({
      customerId, _value:  calculateCustomerValue(customer)
    }))

    expect(segmentation.find(s => s.customerId === 'vip-1')?.value).toBe('vip')
    expect(segmentation.find(s => s.customerId === 'premium-1')?.value).toBe('premium')
    expect(segmentation.find(s => s.customerId === 'regular-1')?.value).toBe('regular')
    expect(segmentation.find(s => s.customerId === 'occasional-1')?.value).toBe('occasional')
  })

  test('should segment customers by lifecycle stage', () => {
    const _customers = [
      createCustomerFixture({
        customer_id:  'new-1', _total_visits:  2, _last_visit_days_ago:  5, _customer_age_days:  10
      }), _createCustomerFixture({
        customer_id:  'regular-1', _total_visits:  15, _last_visit_days_ago:  14, _customer_age_days:  365
      }), _createCustomerFixture({
        customer_id:  'at-risk-1', _total_visits:  8, _last_visit_days_ago:  75, _customer_age_days:  200
      }), _createCustomerFixture({
        customer_id:  'churned-1', _total_visits:  5, _last_visit_days_ago:  180, _customer_age_days:  400
      })
    ]

    const _lifecycleStages = customers.map(customer => ({
      customerId, _stage:  calculateCustomerLifecycleStage(customer)
    }))

    expect(lifecycleStages.find(s => s.customerId === 'new-1')?.stage).toBe('new')
    expect(lifecycleStages.find(s => s.customerId === 'regular-1')?.stage).toBe('regular')
    expect(lifecycleStages.find(s => s.customerId === 'at-risk-1')?.stage).toBe('at_risk')
    expect(lifecycleStages.find(s => s.customerId === 'churned-1')?.stage).toBe('churned')
  })

  test('should create accurate customer personas', () => {
    const _customer = createCustomerFixture({
      total_visits:  25, _total_revenue:  300000, _average_visit_interval:  21, _preferred_services:  ['カット', 'カラー'], _preferred_staff:  ['田中美咲'], _preferred_time_slots:  ['午前'], _satisfaction_scores:  [4.8, _4.9, _4.7, _5.0]
    })

    const _persona =  generatePersonalizedRecommendations(customer)

    expect(persona.customerType).toBe('定期優良お客様')
    expect(persona.preferredServices).toContain('カット')
    expect(persona.recommendedServices).toBeDefined()
    expect(persona.optimalContactTime).toBeDefined()
    expect(persona.communicationStyle).toBe('丁寧な敬語')
    // All persona attributes should be in Japanese
    Object.values(persona).forEach(value , () => {
  test('should identify regular visit patterns', () => {
    const _regularVisitCustomer = createCustomerFixture({
      visit_history:  [
        { date, _interval:  0 }, { date:  '2024-01-22', _interval:  21 }, { date:  '2024-02-12', _interval:  21 }, { date:  '2024-03-05', _interval:  22 }, { date:  '2024-03-26', _interval:  21 }
      ]
    })

    const _pattern = identifyUsageTrends(regularVisitCustomer)

    expect(pattern.patternType).toBe('regular')
    expect(pattern.averageInterval).toBeCloseTo(21, _1)
    expect(pattern.consistency).toBeGreaterThan(0.8)
    expect(pattern.predictability).toBe('high')
    expect(pattern.description).toBe('約3週間間隔での定期来店')
  })

  test('should identify seasonal visit patterns', () => {
    const _seasonalCustomer = createCustomerFixture({
      visit_history:  [
        { date, _service_category:  'カラー' }, { date:  '2024-03-20', _service_category:  'カット' }, { date:  '2024-06-15', _service_category:  'カラー' }, { date:  '2024-09-10', _service_category:  'カット' }, { date:  '2024-12-10', _service_category:  'カラー' }
      ]
    })

    const _pattern = identifyUsageTrends(seasonalCustomer)

    expect(pattern.patternType).toBe('seasonal')
    expect(pattern.seasonalPreference).toBeDefined()
    expect(pattern.serviceSeasonality).toBeDefined()
    expect(pattern.description).toContain('季節的')
  })

  test('should identify declining visit patterns', () => {
    const _decliningCustomer = createCustomerFixture({
      visit_history:  [
        { date, _interval:  21 }, { date:  '2023-09-15', _interval:  45 }, { date:  '2023-11-20', _interval:  66 }, { date:  '2024-02-15', _interval:  87 }
      ]
    })

    const _pattern = identifyUsageTrends(decliningCustomer)

    expect(pattern.patternType).toBe('declining')
    expect(pattern.trend).toBe('negative')
    expect(pattern.riskIndicator).toBe('high')
    expect(pattern.description).toContain('来店間隔が延びている')
  })

  test('should predict next visit based on patterns', () => {
    const _predictableCustomer = createCustomerFixture({
      last_visit_date:  '2024-01-15', _average_visit_interval:  21, _visit_consistency:  0.9
    })

    const _prediction = predictNextVisit(predictableCustomer)

    expect(prediction.predictedDate).toBe('2024-02-05') // 21 days after last visit
    expect(prediction.confidence).toBeGreaterThan(0.8)
    expect(prediction.confidenceLabel).toBe('高確率')
    expect(prediction.recommendedContactDate).toBe('2024-02-01') // 4 days before predicted
  })
})

describe('Japanese Cultural Compliance in Lifecycle Analysis', () => {
  test('should use proper customer terminology throughout', () => {
    const _customerData = [
      createCustomerFixture({ customer_name:  '田中花子' }), _createCustomerFixture({ customer_name:  '佐藤美咲' })
    ]

    const _lifecycleData = transformCustomerLifecycleData(customerData)

    // All customer references should use お客様
    lifecycleData.customers.forEach(customer => {
      expect(customer.customerName).toMatch(/様$/)
    })

    expect(lifecycleData.summary).toContain('お客様')
    expect(lifecycleData.summary).not.toContain('顧客')
    expect(lifecycleData.summary).not.toContain('customer')
    expect(lifecycleData.summary).not.toContain('client')
  })

  test('should use proper lifecycle stage labels in Japanese', () => {
    const _lifecycleLabels = {
      new: '新規お客様',
      regular: '常連お客様',
      at_risk: '要注意お客様',
      churned: '離脱お客様'
    }

    Object.entries(lifecycleLabels).forEach(([stage, _expectedLabel]) => {
      const _customer = createCustomerFixture({ lifecycle_stage:  stage as 'new' | 'regular' | 'at_risk' | 'churned' })
      const _color = assignLifecycleColor(customer)
      
      expect(color.label).toBe(expectedLabel)
      expect(color.label).toMatch(/お客様$/)
    })
  })

  test('should format risk levels in Japanese', () => {
    const _riskLevels = [
      { level: 'low', expected: '低リスク' },
      { level: 'medium', expected: '中リスク' },
      { level: 'high', expected: '高リスク' },
      { level: 'very_high', expected: '最高リスク' }
    ]

    riskLevels.forEach(_({ level, _expected }) => {
      const _customer = createCustomerFixture({ churn_risk:  level as 'low' | 'medium' | 'high' })
      const _churnPrediction = calculateChurnRisk(customer)
      
      expect(churnPrediction.japaneseLabel).toBe(expected)
      expect(churnPrediction.japaneseLabel).toContain('リスク')
    })
  })

  test('should use proper value category labels in Japanese', () => {
    const _valueCategories = {
      vip: 'VIPお客様',
      premium: 'プレミアムお客様',
      regular: '一般お客様',
      occasional: '不定期お客様'
    }

    Object.entries(valueCategories).forEach(([value, _expectedLabel]) => {
      const _customer = createCustomerFixture({ customer_value:  value as 'premium' | 'standard' | 'regular' | 'occasional' })
      const _formattedValue = calculateCustomerValue(customer)
      
      expect(formattedValue.japaneseLabel).toBe(expectedLabel)
      expect(formattedValue.japaneseLabel).toMatch(/お客様$/)
    })
  })

  test('should format revenue and metrics in Japanese currency', () => {
    const _customer = createCustomerFixture({
      total_revenue:  250000, _average_spend_per_visit:  12500
    })

    const _analysis = transformCustomerLifecycleData([customer])

    expect(analysis.customers[0].formattedRevenue).toBe('¥250, _000')
    expect(analysis.customers[0].formattedAverageSpend).toBe('¥12, _500')
    // Summary should also use proper currency formatting
    expect(analysis.summary).toMatch(/¥[\d, _]+/)
  })
})

describe('Integration with Real Report Data', () => {
  test('should integrate with complete customer lifecycle transformation', () => {
    const mockCustomerData: CustomerLifecycleRow[] = [
      createCustomerFixture({
        customer_id:  'integration-1', _customer_name:  '田中花子', _lifecycle_stage:  'regular', _churn_risk:  'low', _customer_value:  'premium', _total_revenue:  180000, _total_visits:  15
      }), _createCustomerFixture({
        customer_id:  'integration-2', _customer_name:  '佐藤美咲', _lifecycle_stage:  'at_risk', _churn_risk:  'high', _customer_value:  'vip', _total_revenue:  350000, _total_visits:  25
      })
    ]

    const _result = transformCustomerLifecycleData(mockCustomerData)

    // Verify segmentation
    expect(result.segmentation.regular).toHaveLength(1)
    expect(result.segmentation.atRisk).toHaveLength(1)

    // Verify color coding
    expect(result.customers[0].colorCode).toBe('pink')
    expect(result.customers[1].colorCode).toBe('purple')
    // Verify Japanese formatting
    expect(result.customers[0].customerName).toBe('田中花子 様')
    expect(result.customers[1].customerName).toBe('佐藤美咲 様')
    // Verify churn analysis
    expect(result.churnAnalysis.totalCustomers).toBe(2)
    expect(result.churnAnalysis.highRiskCount).toBe(1)
    expect(result.churnAnalysis.highRiskPercentage).toBe(50)
  })

  test('should validate complete cohort analysis workflow', () => {
    const _cohortData = Array.from({ length:  20 }, _(_, _i) => ({
      customer_id: `cohort-${i + 1}`,
      registration_date: '2024-01-15',
      month_0_visit: true,
      month_1_visit: i < 16, // 80% retention in month 1
      month_2_visit: i < 12, // 60% retention in month 2
      month_3_visit: i < 8   // 40% retention in month 3
    }))

    const _analysis = generateCohortAnalysis(cohortData, '2024-01')
    expect(analysis.cohortSize).toBe(20)
    expect(analysis.retentionRates).toEqual({
      month1: 80,
      month2: 60,
      month3: 40
    })
    expect(analysis.retentionTrend).toBe('declining')
    expect(analysis.cohortHealth).toBe('needs_attention')
    expect(analysis.japaneseLabel).toBe('2024年1月コホート')
  })
})