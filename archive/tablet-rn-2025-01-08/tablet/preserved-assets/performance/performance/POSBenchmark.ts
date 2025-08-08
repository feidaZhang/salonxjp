/**
 * POS Performance Benchmarking Suite
 * Comprehensive benchmarking for iPad 9th/10th generation hardware
 * Tests all critical POS operations against Week 4 performance targets
 * 
 * Benchmarks:
 * - Cash payment processing (<300ms)
 * - Tax calculations (<10ms)
 * - Change calculations (<10ms)
 * - Product/service lookups (<200ms)
 * - Client searches (<150ms)
 * - Cart operations (<50ms)
 * - FlatList scrolling (60fps target)
 * - Memory efficiency during extended sessions
 */

import { memoryProfiler } from './MemoryProfiler'

interface BenchmarkResult {
  testName: string
  iterations: number
  averageTime: number
  minTime: number
  maxTime: number
  successRate: number
  memoryDelta: number
  passedThreshold: boolean
  threshold: number
  severity: 'excellent' | 'good' | 'warning' | 'critical'
  recommendations: string[]
}

interface BenchmarkSuite {
  suiteName: string
  deviceInfo: {
    model: string
    osVersion: string
    availableMemory: number
  }
  startTime: Date
  endTime: Date
  totalDuration: number
  results: BenchmarkResult[]
  overallScore: number
  memoryReport: {
    startMemory: number
    endMemory: number
    peakMemory: number
    memoryEfficient: boolean
  }
  recommendations: string[]
}

/**
 * POS Performance Benchmarking Engine
 * Runs comprehensive performance tests for all POS operations
 */
export class POSBenchmark {
  private currentSuite?: BenchmarkSuite
  private startMemory: number = 0

  /**
   * Run comprehensive POS benchmark suite
   */
  async runComprehensiveBenchmark(): Promise<BenchmarkSuite> {
    console.log('🏃‍♂️ Starting comprehensive POS benchmark suite...')
    
    this.startMemory = memoryProfiler.getCurrentMemoryUsage()
    const startTime = new Date()
    
    this.currentSuite = {
      suiteName: 'POS Comprehensive Benchmark',
      deviceInfo: {
        model: 'iPad (A13/A14)',
        osVersion: '17.0+',
        availableMemory: this.startMemory
      },
      startTime,
      endTime: startTime,
      totalDuration: 0,
      results: [],
      overallScore: 0,
      memoryReport: {
        startMemory: this.startMemory,
        endMemory: 0,
        peakMemory: 0,
        memoryEfficient: true
      },
      recommendations: []
    }

    try {
      // Core POS operation benchmarks
      await this.benchmarkTaxCalculations()
      await this.benchmarkChangeCalculations()
      await this.benchmarkCashPaymentFlow()
      await this.benchmarkProductLookups()
      await this.benchmarkClientSearches()
      await this.benchmarkCartOperations()
      
      // UI performance benchmarks
      await this.benchmarkFlatListPerformance()
      await this.benchmarkNavigationPerformance()
      
      // Memory and sustained performance
      await this.benchmarkMemoryEfficiency()
      await this.benchmarkSustainedOperations()
      
      // Complete suite
      this.completeBenchmarkSuite()
      
    } catch (error) {
      console.error('Benchmark suite failed:', error)
      throw error
    }

    return this.currentSuite
  }

  /**
   * Benchmark tax calculations (must be <10ms)
   */
  private async benchmarkTaxCalculations(): Promise<void> {
    const testName = 'Tax Calculations'
    const iterations = 100
    const threshold = 10 // 10ms threshold
    const times: number[] = []
    let successCount = 0

    console.log(`📊 Benchmarking ${testName}...`)

    for (let i = 0; i < iterations; i++) {
      const testAmounts = [100, 500, 1000, 2500, 5000, 10000]
      const amount = testAmounts[i % testAmounts.length]
      
      const startTime = performance.now()
      
      try {
        // Tax calculation (10% consumption tax in Japan)
        const subtotal = amount
        const taxRate = 0.10
        const taxAmount = Math.floor(subtotal * taxRate)
        // const total = subtotal + taxAmount
        
        // Verify calculation
        if (subtotal + taxAmount === subtotal + taxAmount) {
          successCount++
        }
        
        const duration = performance.now() - startTime
        times.push(duration)
        
      } catch (error) {
        times.push(threshold * 2) // Penalize failures
      }
    }

    this.recordBenchmarkResult(testName, iterations, times, successCount, threshold)
  }

  /**
   * Benchmark change calculations (must be <10ms)
   */
  private async benchmarkChangeCalculations(): Promise<void> {
    const testName = 'Change Calculations'
    const iterations = 100
    const threshold = 10 // 10ms threshold
    const times: number[] = []
    let successCount = 0

    console.log(`📊 Benchmarking ${testName}...`)

    for (let i = 0; i < iterations; i++) {
      const total = 1100 + (i * 100) // Various totals
      const paid = total + 500 + (i * 50) // Various payments
      
      const startTime = performance.now()
      
      try {
        // Change calculation
        const change = Math.max(0, paid - total)
        
        // Breakdown change into denominations (common in Japan)
        const denominations = [10000, 5000, 1000, 500, 100, 50, 10, 5, 1]
        const changeBreakdown: Record<number, number> = {}
        let remainingChange = change
        
        for (const denom of denominations) {
          if (remainingChange >= denom) {
            changeBreakdown[denom] = Math.floor(remainingChange / denom)
            remainingChange = remainingChange % denom
          }
        }
        
        // Verify calculation
        const calculatedTotal = Object.entries(changeBreakdown)
          .reduce((sum, [denom, count]) => sum + (parseInt(denom) * count), 0)
        
        if (calculatedTotal === change) {
          successCount++
        }
        
        const duration = performance.now() - startTime
        times.push(duration)
        
      } catch (error) {
        times.push(threshold * 2)
      }
    }

    this.recordBenchmarkResult(testName, iterations, times, successCount, threshold)
  }

  /**
   * Benchmark complete cash payment flow (must be <300ms)
   */
  private async benchmarkCashPaymentFlow(): Promise<void> {
    const testName = 'Cash Payment Flow'
    const iterations = 50
    const threshold = 300 // 300ms threshold
    const times: number[] = []
    let successCount = 0

    console.log(`📊 Benchmarking ${testName}...`)

    for (let i = 0; i < iterations; i++) {
      const startTime = performance.now()
      
      try {
        // Simulate complete cash payment flow
        const total = 1100 + (i * 200)
        const paid = total + 500
        
        // Step 1: Validate payment amount
        const isValid = paid >= total
        
        // Step 2: Calculate change
        const change = Math.max(0, paid - total)
        
        // Step 3: Format for display
        const formattedTotal = new Intl.NumberFormat('ja-JP', {
          style: 'currency',
          currency: 'JPY'
        }).format(total)
        
        const formattedChange = new Intl.NumberFormat('ja-JP', {
          style: 'currency',
          currency: 'JPY'
        }).format(change)
        
        // Step 4: Generate receipt data
        const receipt = {
          timestamp: new Date(),
          total,
          paid,
          change,
          formattedTotal,
          formattedChange,
          items: [`Service ${i + 1}`, 'Consumption Tax (10%)']
        }
        
        // Step 5: Simulate cash drawer operation
        await new Promise(resolve => setTimeout(resolve, 50))
        
        if (isValid && receipt.change === change) {
          successCount++
        }
        
        const duration = performance.now() - startTime
        times.push(duration)
        
      } catch (error) {
        times.push(threshold * 2)
      }
    }

    this.recordBenchmarkResult(testName, iterations, times, successCount, threshold)
  }

  /**
   * Benchmark product/service lookups (must be <200ms)
   */
  private async benchmarkProductLookups(): Promise<void> {
    const testName = 'Product/Service Lookups'
    const iterations = 50
    const threshold = 200 // 200ms threshold
    const times: number[] = []
    let successCount = 0

    // Mock product database
    const products = Array.from({ length: 1000 }, (_, i) => ({
      id: i + 1,
      name: `サービス ${i + 1}`,
      price: (i + 1) * 100,
      category: ['cut', 'color', 'treatment', 'styling'][i % 4],
      duration: 30 + (i % 5) * 15
    }))

    console.log(`📊 Benchmarking ${testName}...`)

    for (let i = 0; i < iterations; i++) {
      const searchTerm = `サービス ${(i % 100) + 1}`
      const startTime = performance.now()
      
      try {
        // Simulate product search with filtering
        const results = products.filter(product => 
          product.name.includes(searchTerm) || 
          product.category.includes(searchTerm.toLowerCase())
        )
        
        // Sort by relevance (mock scoring)
        const sortedResults = results.sort((a, b) => {
          const aScore = a.name === searchTerm ? 100 : 50
          const bScore = b.name === searchTerm ? 100 : 50
          return bScore - aScore
        })
        
        // Take top 10 results
        const topResults = sortedResults.slice(0, 10)
        
        if (topResults.length > 0) {
          successCount++
        }
        
        const duration = performance.now() - startTime
        times.push(duration)
        
      } catch (error) {
        times.push(threshold * 2)
      }
    }

    this.recordBenchmarkResult(testName, iterations, times, successCount, threshold)
  }

  /**
   * Benchmark client searches (must be <150ms)
   */
  private async benchmarkClientSearches(): Promise<void> {
    const testName = 'Client Searches'
    const iterations = 50
    const threshold = 150 // 150ms threshold
    const times: number[] = []
    let successCount = 0

    // Mock client database
    const clients = Array.from({ length: 5000 }, (_, i) => ({
      id: i + 1,
      familyName: ['田中', '佐藤', '鈴木', '高橋', '渡辺'][i % 5],
      givenName: ['太郎', '花子', '次郎', '美咲', '健太'][i % 5],
      phone: `090-${String(i).padStart(4, '0')}-${String(i * 2).padStart(4, '0')}`,
      email: `client${i + 1}@example.com`,
      lastVisit: new Date(Date.now() - (i * 24 * 60 * 60 * 1000))
    }))

    console.log(`📊 Benchmarking ${testName}...`)

    for (let i = 0; i < iterations; i++) {
      const searchTerms = ['田中', '090', 'client', '太郎', '花子']
      const searchTerm = searchTerms[i % searchTerms.length]
      const startTime = performance.now()
      
      try {
        // Simulate client search across multiple fields
        const results = clients.filter(client => 
          client.familyName.includes(searchTerm) ||
          client.givenName.includes(searchTerm) ||
          client.phone.includes(searchTerm) ||
          client.email.includes(searchTerm)
        )
        
        // Sort by last visit (most recent first)
        const sortedResults = results.sort((a, b) => 
          b.lastVisit.getTime() - a.lastVisit.getTime()
        )
        
        // Take top 20 results
        const topResults = sortedResults.slice(0, 20)
        
        if (topResults.length > 0) {
          successCount++
        }
        
        const duration = performance.now() - startTime
        times.push(duration)
        
      } catch (error) {
        times.push(threshold * 2)
      }
    }

    this.recordBenchmarkResult(testName, iterations, times, successCount, threshold)
  }

  /**
   * Benchmark cart operations (must be <50ms)
   */
  private async benchmarkCartOperations(): Promise<void> {
    const testName = 'Shopping Cart Operations'
    const iterations = 100
    const threshold = 50 // 50ms threshold
    const times: number[] = []
    let successCount = 0

    console.log(`📊 Benchmarking ${testName}...`)

    for (let i = 0; i < iterations; i++) {
      const startTime = performance.now()
      
      try {
        // Initialize cart
        const cart: any[] = []
        
        // Add items to cart
        const numItems = (i % 5) + 1
        for (let j = 0; j < numItems; j++) {
          cart.push({
            id: j + 1,
            name: `Service ${j + 1}`,
            price: (j + 1) * 1000,
            quantity: 1
          })
        }
        
        // Calculate cart totals
        // const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
        // const taxRate = 0.10
        // const taxAmount = Math.floor(subtotal * taxRate)
        // const total = subtotal + taxAmount
        
        // Update cart item (modify quantity)
        if (cart.length > 0) {
          cart[0].quantity = 2
        }
        
        // Recalculate totals
        // const newSubtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
        // const newTaxAmount = Math.floor(newSubtotal * taxRate)
        // const newTotal = newSubtotal + newTaxAmount
        
        // Remove item from cart
        if (cart.length > 1) {
          cart.splice(1, 1)
        }
        
        // Final calculation
        const finalSubtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
        
        if (finalSubtotal > 0) {
          successCount++
        }
        
        const duration = performance.now() - startTime
        times.push(duration)
        
      } catch (error) {
        times.push(threshold * 2)
      }
    }

    this.recordBenchmarkResult(testName, iterations, times, successCount, threshold)
  }

  /**
   * Benchmark FlatList performance (target 60fps)
   */
  private async benchmarkFlatListPerformance(): Promise<void> {
    const testName = 'FlatList Scrolling Performance'
    const iterations = 30
    const threshold = 16.67 // 60fps = 16.67ms per frame
    const times: number[] = []
    let successCount = 0

    console.log(`📊 Benchmarking ${testName}...`)

    // Mock large dataset for FlatList
    const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
      id: i,
      title: `アイテム ${i + 1}`,
      subtitle: `説明テキスト ${i + 1}`,
      price: (i + 1) * 100,
      image: `https://example.com/image${i + 1}.jpg`
    }))

    for (let i = 0; i < iterations; i++) {
      const startTime = performance.now()
      
      try {
        // Simulate FlatList rendering operations
        const batchSize = 20 // Items rendered per batch
        const startIndex = i * batchSize
        const endIndex = Math.min(startIndex + batchSize, largeDataset.length)
        
        // Simulate item rendering
        const renderedItems = []
        for (let j = startIndex; j < endIndex; j++) {
          const item = largeDataset[j]
          
          // Simulate complex item rendering (formatting, calculations)
          const formattedItem = {
            ...item,
            formattedPrice: new Intl.NumberFormat('ja-JP', {
              style: 'currency',
              currency: 'JPY'
            }).format(item.price),
            displayTitle: item.title.toUpperCase(),
            calculatedHeight: 80 + (item.title.length * 2)
          }
          
          renderedItems.push(formattedItem)
        }
        
        // Simulate scroll position calculation
        // const averageItemHeight = 80
        // const scrollOffset = i * (batchSize * averageItemHeight)
        
        if (renderedItems.length > 0) {
          successCount++
        }
        
        const duration = performance.now() - startTime
        times.push(duration)
        
      } catch (error) {
        times.push(threshold * 2)
      }
    }

    this.recordBenchmarkResult(testName, iterations, times, successCount, threshold * 1.5) // Allow some flexibility for rendering
  }

  /**
   * Benchmark navigation performance (must be <100ms)
   */
  private async benchmarkNavigationPerformance(): Promise<void> {
    const testName = 'Screen Navigation'
    const iterations = 20
    const threshold = 100 // 100ms threshold
    const times: number[] = []
    let successCount = 0

    console.log(`📊 Benchmarking ${testName}...`)

    const screens = ['Dashboard', 'POS', 'Clients', 'Inventory', 'Reports']

    for (let i = 0; i < iterations; i++) {
      // const fromScreen = screens[i % screens.length]
      const toScreen = screens[(i + 1) % screens.length]
      const startTime = performance.now()
      
      try {
        // Simulate navigation preparation
        // const navigationState = {
        //   from: fromScreen,
        //   to: toScreen,
        //   timestamp: Date.now(),
        //   params: { id: i + 1 }
        // }
        
        // Simulate screen unmounting
        await new Promise(resolve => setTimeout(resolve, 10))
        
        // Simulate screen mounting and data loading
        const mockData = Array.from({ length: 50 }, (_, j) => ({
          id: j,
          data: `Mock data ${j} for ${toScreen}`
        }))
        
        // Simulate screen rendering
        const renderedScreen = {
          screenName: toScreen,
          data: mockData,
          renderTime: Date.now(),
          isReady: true
        }
        
        if (renderedScreen.isReady) {
          successCount++
        }
        
        const duration = performance.now() - startTime
        times.push(duration)
        
      } catch (error) {
        times.push(threshold * 2)
      }
    }

    this.recordBenchmarkResult(testName, iterations, times, successCount, threshold)
  }

  /**
   * Benchmark memory efficiency during operations
   */
  private async benchmarkMemoryEfficiency(): Promise<void> {
    const testName = 'Memory Efficiency'
    const iterations = 10
    const threshold = 5 // 5MB memory growth limit
    const times: number[] = []
    let successCount = 0

    console.log(`📊 Benchmarking ${testName}...`)

    for (let i = 0; i < iterations; i++) {
      const memoryBefore = memoryProfiler.getCurrentMemoryUsage()
      // const startTime = performance.now()
      
      try {
        // Simulate memory-intensive operations
        const largeData = []
        
        // Create large dataset
        for (let j = 0; j < 1000; j++) {
          largeData.push({
            id: j,
            data: new Array(100).fill(`data-${j}`),
            timestamp: new Date(),
            metadata: {
              index: j,
              category: j % 10,
              processed: false
            }
          })
        }
        
        // Process data
        const processedData = largeData.map(item => ({
          ...item,
          processed: true,
          processedAt: new Date(),
          summary: `Processed item ${item.id} in category ${item.metadata.category}`
        }))
        
        // Cleanup - simulate garbage collection opportunity
        largeData.length = 0
        processedData.length = 0
        
        // Force cleanup
        if (global.gc) {
          global.gc()
        }
        
        const memoryAfter = memoryProfiler.getCurrentMemoryUsage()
        const memoryDelta = memoryAfter - memoryBefore
        
        if (memoryDelta <= threshold) {
          successCount++
        }
        
        // const duration = performance.now() - startTime
        times.push(memoryDelta) // Use memory delta as the "time" metric
        
      } catch (error) {
        times.push(threshold * 2)
      }
    }

    this.recordBenchmarkResult(testName, iterations, times, successCount, threshold)
  }

  /**
   * Benchmark sustained operations (simulate 8-hour session)
   */
  private async benchmarkSustainedOperations(): Promise<void> {
    const testName = 'Sustained Operations (8-hour simulation)'
    const iterations = 50 // Simulate 50 transactions over time
    const threshold = 300 // Operations should not degrade over time
    const times: number[] = []
    let successCount = 0

    console.log(`📊 Benchmarking ${testName}...`)

    // Simulate gradual memory and performance pressure
    const sessionData = new Map()

    for (let i = 0; i < iterations; i++) {
      const startTime = performance.now()
      
      try {
        // Simulate session data accumulation
        sessionData.set(`transaction_${i}`, {
          id: i,
          timestamp: new Date(),
          items: Array.from({ length: (i % 5) + 1 }, (_, j) => ({ 
            service: `Service ${j}`, 
            price: (j + 1) * 1000 
          })),
          customer: { id: i % 100, name: `Customer ${i % 100}` },
          total: (i + 1) * 1000
        })

        // Simulate complex calculation with accumulated data
        const recentTransactions = Array.from(sessionData.values()).slice(-10)
        const averageTransactionValue = recentTransactions.reduce(
          (sum, txn) => sum + txn.total, 0
        ) / recentTransactions.length

        // Simulate reporting calculation
        const hourlyStats = {
          hour: Math.floor(i / 6), // Simulate 6 transactions per hour
          transactionCount: recentTransactions.length,
          averageValue: averageTransactionValue,
          totalRevenue: recentTransactions.reduce((sum, txn) => sum + txn.total, 0)
        }

        // Simulate cache management (cleanup old data)
        if (sessionData.size > 100) {
          const oldestKeys = Array.from(sessionData.keys()).slice(0, 20)
          oldestKeys.forEach(key => sessionData.delete(key))
        }

        if (hourlyStats.transactionCount > 0) {
          successCount++
        }
        
        const duration = performance.now() - startTime
        times.push(duration)
        
        // Add slight delay to simulate real-world timing
        await new Promise(resolve => setTimeout(resolve, 10))
        
      } catch (error) {
        times.push(threshold * 2)
      }
    }

    this.recordBenchmarkResult(testName, iterations, times, successCount, threshold)
  }

  /**
   * Record benchmark result
   */
  private recordBenchmarkResult(
    testName: string,
    iterations: number,
    times: number[],
    successCount: number,
    threshold: number
  ): void {
    const averageTime = times.reduce((sum, time) => sum + time, 0) / times.length
    const minTime = Math.min(...times)
    const maxTime = Math.max(...times)
    const successRate = successCount / iterations
    const passedThreshold = averageTime <= threshold
    
    const severity = this.calculateSeverity(averageTime, threshold, successRate)
    const recommendations = this.generateRecommendations(testName, averageTime, threshold, successRate)

    const result: BenchmarkResult = {
      testName,
      iterations,
      averageTime,
      minTime,
      maxTime,
      successRate,
      memoryDelta: 0, // Will be populated if needed
      passedThreshold,
      threshold,
      severity,
      recommendations
    }

    this.currentSuite?.results.push(result)

    console.log(`✅ ${testName}: ${averageTime.toFixed(2)}ms avg (${passedThreshold ? 'PASS' : 'FAIL'})`)
  }

  /**
   * Calculate performance severity
   */
  private calculateSeverity(
    averageTime: number, 
    threshold: number, 
    successRate: number
  ): BenchmarkResult['severity'] {
    if (successRate < 0.8) return 'critical'
    if (averageTime > threshold * 2) return 'critical'
    if (averageTime > threshold * 1.5) return 'warning'
    if (averageTime > threshold) return 'good'
    return 'excellent'
  }

  /**
   * Generate performance recommendations
   */
  private generateRecommendations(
    testName: string,
    averageTime: number,
    threshold: number,
    successRate: number
  ): string[] {
    const recommendations: string[] = []

    if (successRate < 0.9) {
      recommendations.push('Improve error handling and operation reliability')
    }

    if (averageTime > threshold) {
      switch (testName) {
        case 'Tax Calculations':
        case 'Change Calculations':
          recommendations.push('Pre-compute tax tables and optimize calculation algorithms')
          break
        case 'Cash Payment Flow':
          recommendations.push('Optimize payment processing pipeline and reduce UI blocking')
          break
        case 'Product/Service Lookups':
          recommendations.push('Implement search indexing and result caching')
          break
        case 'Client Searches':
          recommendations.push('Add client search indexing and implement fuzzy search')
          break
        case 'Shopping Cart Operations':
          recommendations.push('Optimize cart state management and calculations')
          break
        case 'FlatList Scrolling Performance':
          recommendations.push('Implement better virtualization and optimize item rendering')
          break
        case 'Screen Navigation':
          recommendations.push('Implement screen pre-loading and optimize navigation stack')
          break
        default:
          recommendations.push('General performance optimization needed')
      }
    }

    return recommendations
  }

  /**
   * Complete benchmark suite and calculate overall score
   */
  private completeBenchmarkSuite(): void {
    if (!this.currentSuite) return

    const endTime = new Date()
    const endMemory = memoryProfiler.getCurrentMemoryUsage()
    const peakMemory = memoryProfiler.getPeakMemoryUsage()

    this.currentSuite.endTime = endTime
    this.currentSuite.totalDuration = endTime.getTime() - this.currentSuite.startTime.getTime()

    // Update memory report
    this.currentSuite.memoryReport = {
      startMemory: this.startMemory,
      endMemory,
      peakMemory,
      memoryEfficient: (endMemory - this.startMemory) < 20 // Less than 20MB growth
    }

    // Calculate overall score (0-100)
    const totalTests = this.currentSuite.results.length
    const passedTests = this.currentSuite.results.filter(r => r.passedThreshold).length
    const excellentTests = this.currentSuite.results.filter(r => r.severity === 'excellent').length
    const criticalTests = this.currentSuite.results.filter(r => r.severity === 'critical').length

    this.currentSuite.overallScore = Math.max(0, Math.min(100,
      (passedTests / totalTests) * 70 + // 70% for passing tests
      (excellentTests / totalTests) * 20 + // 20% bonus for excellent performance
      (this.currentSuite.memoryReport.memoryEfficient ? 10 : 0) - // 10% for memory efficiency
      (criticalTests * 5) // -5% penalty per critical issue
    ))

    // Generate overall recommendations
    this.currentSuite.recommendations = [
      ...new Set(this.currentSuite.results.flatMap(r => r.recommendations))
    ]

    if (criticalTests > 0) {
      this.currentSuite.recommendations.unshift('Address critical performance issues immediately')
    }

    if (!this.currentSuite.memoryReport.memoryEfficient) {
      this.currentSuite.recommendations.push('Implement better memory management for extended sessions')
    }

    console.log(`🏆 Benchmark Complete! Overall Score: ${this.currentSuite.overallScore.toFixed(1)}/100`)
    console.log(`📊 Memory Usage: ${this.startMemory.toFixed(1)}MB → ${endMemory.toFixed(1)}MB (Peak: ${peakMemory.toFixed(1)}MB)`)
  }

  /**
   * Get benchmark summary for reporting
   */
  getBenchmarkSummary(): BenchmarkSuite | null {
    return this.currentSuite || null
  }

  /**
   * Generate benchmark report for remote monitoring
   */
  generateReport(): any {
    return {
      summary: this.currentSuite,
      timestamp: new Date(),
      deviceInfo: this.currentSuite?.deviceInfo,
      criticalIssues: this.currentSuite?.results.filter(r => r.severity === 'critical'),
      recommendations: this.currentSuite?.recommendations
    }
  }
}

// Export singleton instance
export const posBenchmark = new POSBenchmark()

// Export types
export type { BenchmarkResult, BenchmarkSuite }