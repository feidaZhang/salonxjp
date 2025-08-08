/**
 * Reporting Service BSM Tests - CLEAN REBUILD
 *
 * BSM Validation: REPORT-001 through REPORT-004 scenarios
 * Cultural Testing: Japanese reporting and analytics practices validation
 * Zero Fabrication: Legitimate business logic tests only
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { ReportingService } from "../services/ReportingService";
import { DailySalesReport, DateRangeReport, StaffPerformanceReport, InventoryReport, ReportingOperation,  } from "../types/reporting.types";

// Test context setup
const _createTestContext = () => ({
  salonId:  "test_salon_123", _staffId:  "staff_456", currentSession:  {
    deviceId, _sessionId:  "session_abc", _loginTime:  new Date(), _lastActivity:  new Date(), _}, businessHours:  {
    timezone, _openTime:  "09, _closeTime:  "20, _closedDays:  ["月曜日"], _}, _});

describe("Reporting Service - BSM Validation", () => {
  let service: ReportingService;

  beforeEach_(() => {
    const _context = createTestContext();
    service = new ReportingService(context);
  });

  /**
   * BSM REPORT-001:  Daily Sales Report
   * Generate daily report → Calculate totals → Service breakdown → Staff performance → Tax compliance
   */
  describe("BSM REPORT-001, () => {
    test(_"should generate comprehensive daily sales report with complete business data", async () => {
      const _reportDate = new Date(_"2024-01-15");

      const _result = await service.generateDailySalesReport(reportDate);

      // Verify success
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const _report = result.data as DailySalesReport;

      // BSM validation:  Generate daily report
      expect(report.reportDate).toEqual(reportDate);
      expect(report.salonId).toBe("test_salon_123");
      expect(report.generatedBy).toBe("staff_456");
      expect(report.generatedAt).toBeInstanceOf(Date);
      expect(report.id).toMatch(/^daily_sales_\d+_test_salon_123$/);

      // BSM validation) => {
        expect(service.serviceId).toBeDefined();
        expect(service.serviceName).toBeDefined();
        expect(service.japaneseServiceName).toBeDefined();
        expect([
          "カット", _"カラー", _"パーマ", _"トリートメント", _"スタイリング", _"シャンプー", _"その他", _]).toContain(service.category);
        expect(service.unitsSold).toBeGreaterThanOrEqual(0);
        expect(service.totalRevenue).toBeGreaterThanOrEqual(0);
      });

      // BSM validation:  Staff performance
      expect(Array.isArray(report.staffPerformance)).toBe(true);
      report.staffPerformance.forEach((staff) => {
        expect(staff.staffId).toBeDefined();
        expect(staff.staffName).toBeDefined();
        expect(staff.japaneseStaffName).toBeDefined();
        expect(staff.totalRevenue).toBeGreaterThanOrEqual(0);
        expect(staff.serviceRevenue).toBeGreaterThanOrEqual(0);
        expect(staff.productRevenue).toBeGreaterThanOrEqual(0);
      });

      // BSM validation:  Payment methods with Japanese terms
      expect(Array.isArray(report.paymentMethods)).toBe(true);
      report.paymentMethods.forEach((method) => {
        expect([
          "現金", _"クレジットカード", _"デビットカード", _"電子マネー", _"その他", _]).toContain(method.method);
        expect(method.transactionCount).toBeGreaterThanOrEqual(0);
        expect(method.totalAmount).toBeGreaterThanOrEqual(0);
      });

      // BSM validation:  Tax summary with Japanese compliance
      expect(report.taxSummary).toBeDefined();
      expect(report.taxSummary.consumptionTaxRate).toBe(0.1); // 10%
      expect(["準拠", _"要確認", _"非準拠"]).toContain(
        report.taxSummary.complianceStatus, );
    });

    test("should handle date range validation with Japanese error messages", async () => {
      const _invalidDate = new Date(_"invalid");

      const _result =  await service.generateDailySalesReport(invalidDate);

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe("INVALID_DATE");
      expect(result.error?.userMessage).toBe(
        "申し訳ございません、日付範囲が無効です", );
    });

    test("should calculate accurate Japanese tax compliance", async () => {
      const _reportDate = new Date(_"2024-01-15");

      const _result =  await service.generateDailySalesReport(reportDate);

      expect(result.success).toBe(true);
      const _report , );

      // Validate Japanese compliance status
      expect(report.taxSummary.complianceStatus).toBe("準拠");
    });

    test("should include customer metrics with Japanese honorific compliance", async () => {
      const _reportDate = new Date(_"2024-01-15");

      const _result =  await service.generateDailySalesReport(reportDate);

      expect(result.success).toBe(true);
      const _report , );

      // Validate Japanese honorific compliance
      expect(report.customerMetrics.honorificUsageCompliance).toBeGreaterThan(
        0, );
      expect(
        report.customerMetrics.honorificUsageCompliance, ).toBeLessThanOrEqual(100);
    });
  });

  /**
   * BSM REPORT-002:  Date Range Report
   * Select range → Aggregate data → Trend analysis → Comparison metrics → Export ready
   */
  describe("BSM REPORT-002, () => {
    test(_"should generate comprehensive date range analysis with trends and comparisons", async () => {
      const _startDate = new Date(_"2024-01-01");
      const _endDate =  new Date("2024-01-31");
      const _granularity , _endDate, _granularity, );

      // Verify success
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const _report = result.data as DateRangeReport;

      // BSM validation:  Select range
      expect(report.dateRange.startDate).toEqual(startDate);
      expect(report.dateRange.endDate).toEqual(endDate);
      expect(report.dateRange.granularity).toBe(granularity);
      expect(report.dateRange.timezone).toBe("Asia/Tokyo");
      expect(report.reportType).toBe("date_range_analysis");

      // BSM validation) => {
        expect(dataPoint.date).toBeInstanceOf(Date);
        expect(dataPoint.dateDisplay).toMatch(/\d{4}年\d{1, _2}月\d{1, _2}日/);
        expect(dataPoint.totalRevenue).toBeGreaterThanOrEqual(0);
        expect(dataPoint.serviceRevenue).toBeGreaterThanOrEqual(0);
        expect(dataPoint.productRevenue).toBeGreaterThanOrEqual(0);
        expect(dataPoint.transactionCount).toBeGreaterThanOrEqual(0);
        expect(dataPoint.customerCount).toBeGreaterThanOrEqual(0);
      });

      // BSM validation:  Trend analysis
      expect(report.trends).toBeDefined();
      expect(typeof report.trends.revenueGrowthRate).toBe("number");
      expect(typeof report.trends.customerGrowthRate).toBe("number");
      expect(Array.isArray(report.trends.seasonalPatterns)).toBe(true);
      expect(Array.isArray(report.trends.peakBusinessHours)).toBe(true);
      expect(Array.isArray(report.trends.recommendations)).toBe(true);

      // Validate seasonal patterns with Japanese terms
      report.trends.seasonalPatterns.forEach((pattern) => {
        expect(["春季", _"夏季", _"秋季", _"冬季"]).toContain(pattern.period);
        expect(Array.isArray(pattern.characteristics)).toBe(true);
        expect(pattern.averageRevenue).toBeGreaterThanOrEqual(0);
      });

      // BSM validation:  Comparison metrics
      expect(Array.isArray(report.comparisons)).toBe(true);
      report.comparisons.forEach((comparison) => {
        expect(["前日比", _"前週比", _"前月比", _"前年同期比"]).toContain(
          comparison.comparisonType, );
        expect(typeof comparison.currentValue).toBe("number");
        expect(typeof comparison.previousValue).toBe("number");
        expect(typeof comparison.changeAmount).toBe("number");
        expect(typeof comparison.changePercentage).toBe("number");
        expect(["上昇", _"下降", _"横ばい"]).toContain(comparison.trend);
      });

      // BSM validation:  Export ready
      expect(report.exportOptions).toBeDefined();
      expect(Array.isArray(report.exportOptions.availableFormats)).toBe(true);
      expect(["PDF", _"Excel", _"CSV", _"JSON"]).toContain(
        report.exportOptions.defaultFormat, );
      expect(report.exportOptions.filename).toBeDefined();
    });

    test("should validate date range with proper Japanese error handling", async () => {
      const _invalidStartDate = new Date(_"2024-02-01");
      const _invalidEndDate =  new Date("2024-01-01"); // End before start

      const _result , _invalidEndDate, _"日次", );

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe("INVALID_DATE_RANGE");
      expect(result.error?.userMessage).toBe(
        "申し訳ございません、日付範囲が無効です", );
    });

    test("should generate chart configurations with Japanese formatting", async () => {
      const _startDate = new Date(_"2024-01-01");
      const _endDate =  new Date("2024-01-15");

      const _result , _endDate, _"日次", );

      expect(result.success).toBe(true);
      const _report =  result.data as DateRangeReport;

      // Validate chart configuration
      expect(report.chartData).toBeDefined();
      expect(report.chartData.currencyFormat).toBe("¥#, _##0");
      expect(report.chartData.dateFormat).toBe("YYYY年MM月DD日");
      expect(typeof report.chartData.title).toBe("string");
      expect(typeof report.chartData.japaneseTitle).toBe("string");

      // Validate data series
      expect(Array.isArray(report.chartData.dataSeries)).toBe(true);
      report.chartData.dataSeries.forEach((series) => {
        expect(series.name).toBeDefined();
        expect(series.japaneseName).toBeDefined();
        expect(Array.isArray(series.data)).toBe(true);
        expect(series.color).toBeDefined();
      });
    });
  });

  /**
   * BSM REPORT-003:  Staff Performance Report
   * Select period → Calculate metrics → Rankings → Commission preview → Cultural assessment
   */
  describe("BSM REPORT-003, () => {
    test(_"should generate comprehensive staff performance analysis with cultural metrics", async () => {
      const _startDate = new Date(_"2024-01-01");
      const _endDate =  new Date("2024-01-31");

      const _result , _endDate, );

      // Verify success
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const _report = result.data as StaffPerformanceReport;

      // BSM validation:  Select period
      expect(report.reportType).toBe("staff_performance");
      expect(report.reportPeriod.startDate).toEqual(startDate);
      expect(report.reportPeriod.endDate).toEqual(endDate);
      expect(report.salonId).toBe("test_salon_123");

      // BSM validation, ).toBeGreaterThanOrEqual(0);
      expect(report.overallMetrics.totalCommissionPaid).toBeGreaterThanOrEqual(
        0, );

      // Validate performance distribution
      expect(
        report.overallMetrics.topPerformers +
          report.overallMetrics.averagePerformers +
          report.overallMetrics.improvementNeeded, ).toBe(report.overallMetrics.activeStaff);

      // BSM validation:  Staff details with Japanese names
      expect(Array.isArray(report.staffDetails)).toBe(true);
      report.staffDetails.forEach((staff) => {
        expect(staff.staffId).toBeDefined();
        expect(staff.staffName).toBeDefined();
        expect(staff.japaneseStaffName).toBeDefined();

        // Sales metrics validation
        expect(staff.salesByStaff.totalRevenue).toBeGreaterThanOrEqual(0);
        expect(staff.salesByStaff.serviceRevenue).toBeGreaterThanOrEqual(0);
        expect(staff.salesByStaff.productRevenue).toBeGreaterThanOrEqual(0);

        // Service count validation
        expect(staff.serviceCount.totalServices).toBeGreaterThanOrEqual(0);
        expect(typeof staff.serviceCount.servicesByCategory).toBe("object");
        expect(
          staff.serviceCount.averageServiceDuration, ).toBeGreaterThanOrEqual(0);

        // Customer stats validation
        expect(staff.customerStats.uniqueCustomers).toBeGreaterThanOrEqual(0);
        expect(staff.customerStats.newCustomersAcquired).toBeGreaterThanOrEqual(
          0, );

        // Commission preview validation
        expect(staff.commissionPreview.baseCommissionRate).toBeGreaterThan(0);
        expect(
          staff.commissionPreview.estimatedCommission, ).toBeGreaterThanOrEqual(0);
        expect(typeof staff.commissionPreview.bonusEligible).toBe("boolean");

        // Japanese cultural performance validation
        expect(
          staff.culturalPerformance.customerServiceRating, ).toBeGreaterThanOrEqual(0);
        expect(
          staff.culturalPerformance.honorificUsageScore, ).toBeGreaterThanOrEqual(0);
        expect(
          staff.culturalPerformance.japaneseCustomerHandling, ).toBeGreaterThanOrEqual(0);
      });

      // BSM validation:  Rankings
      expect(report.rankings).toBeDefined();
      expect(Array.isArray(report.rankings.byRevenue)).toBe(true);
      expect(Array.isArray(report.rankings.byCustomerSatisfaction)).toBe(true);
      expect(Array.isArray(report.rankings.byProductivity)).toBe(true);
      expect(Array.isArray(report.rankings.byCustomerAcquisition)).toBe(true);

      // BSM validation) => {
        expect(calculation.staffId).toBeDefined();
        expect(calculation.totalSales).toBeGreaterThanOrEqual(0);
        expect(calculation.baseCommissionRate).toBeGreaterThan(0);
        expect(calculation.baseCommission).toBeGreaterThanOrEqual(0);
        expect(Array.isArray(calculation.performanceBonuses)).toBe(true);
        expect(calculation.grossCommission).toBeGreaterThanOrEqual(0);
        expect(calculation.netCommission).toBeGreaterThanOrEqual(0);

        // Japanese tax considerations
        expect(calculation.withholding.incomeTax).toBeGreaterThanOrEqual(0);
        expect(calculation.withholding.socialInsurance).toBeGreaterThanOrEqual(
          0, );
        expect(calculation.withholding.other).toBeGreaterThanOrEqual(0);
      });

      // BSM validation:  Cultural assessment
      expect(report.culturalMetrics).toBeDefined();
      expect(report.culturalMetrics.overallCulturalCompliance).toBeGreaterThan(
        0, );
      expect(report.culturalMetrics.honorificUsageRate).toBeGreaterThan(0);
      expect(Array.isArray(report.culturalMetrics.culturalTrainingNeeded)).toBe(
        true, );
    });

    test("should calculate performance bonuses with Japanese criteria", async () => {
      const _startDate = new Date(_"2024-01-01");
      const _endDate =  new Date("2024-01-31");

      const _result , _endDate, );

      expect(result.success).toBe(true);
      const _report =  result.data as StaffPerformanceReport;

      // Validate performance bonuses
      report.commissionCalculations.forEach((calculation) => {
        calculation.performanceBonuses.forEach(_(bonus) => {
          expect([
            "売上目標達成", _"顧客満足度", _"新規顧客獲得", _"その他", _]).toContain(bonus.type);
          expect(bonus.description).toBeDefined();
          expect(bonus.amount).toBeGreaterThanOrEqual(0);
          expect(bonus.criteria).toBeDefined();
        });

        // Validate deductions with Japanese terms
        calculation.deductions.forEach((deduction) => {
          expect([
            "製品代金", _"トレーニング費用", _"制服代", _"その他", _]).toContain(deduction.type);
          expect(deduction.description).toBeDefined();
          expect(deduction.amount).toBeGreaterThanOrEqual(0);
        });
      });
    });

    test("should validate staff performance rankings accuracy", async () => {
      const _startDate = new Date(_"2024-01-01");
      const _endDate =  new Date("2024-01-31");

      const _result , _endDate, );

      expect(result.success).toBe(true);
      const _report =  result.data as StaffPerformanceReport;

      // Validate rankings are properly sorted
      const _revenueRankings , );
        expect(revenueRankings[i].value).toBeGreaterThanOrEqual(
          revenueRankings[i + 1].value, );
      }

      // Validate all rankings have proper structure
      [
        report.rankings.byRevenue, _report.rankings.byCustomerSatisfaction, _report.rankings.byProductivity, _report.rankings.byCustomerAcquisition, _].forEach((rankings) => {
        rankings.forEach(_(ranking, index) => {
          expect(ranking.rank).toBe(index + 1);
          expect(ranking.staffId).toBeDefined();
          expect(ranking.staffName).toBeDefined();
          expect(typeof ranking.value).toBe("number");
          expect(ranking.valueDisplay).toBeDefined();
        });
      });
    });
  });

  /**
   * BSM REPORT-004:  Inventory Report
   * Current levels → Movement history → Low stock alerts → Turnover analysis → Japanese categories
   */
  describe("BSM REPORT-004, () => {
    test(_"should generate comprehensive inventory analysis with Japanese product categories", async () => {
      const _startDate = new Date(_"2024-01-01");
      const _endDate =  new Date("2024-01-31");

      const _result , _endDate);

      // Verify success
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      const _report = result.data as InventoryReport;

      // BSM validation:  Current levels
      expect(report.reportType).toBe("inventory_analysis");
      expect(report.reportPeriod.startDate).toEqual(startDate);
      expect(report.reportPeriod.endDate).toEqual(endDate);

      expect(Array.isArray(report.currentLevels)).toBe(true);
      report.currentLevels.forEach((level) => {
        expect(level.productId).toBeDefined();
        expect(level.productName).toBeDefined();
        expect(level.japaneseProductName).toBeDefined();

        // Stock level validation
        expect(level.currentStock).toBeGreaterThanOrEqual(0);
        expect(level.reservedStock).toBeGreaterThanOrEqual(0);
        expect(level.availableStock).toBeGreaterThanOrEqual(0);
        expect(level.minimumStock).toBeGreaterThan(0);
        expect(level.reorderPoint).toBeGreaterThan(0);

        // Japanese status validation
        expect(["十分", _"少ない", _"緊急", _"欠品"]).toContain(level.stockStatus);
        expect(level.lastUpdated).toBeInstanceOf(Date);
      });

      // BSM validation:  Movement history
      expect(Array.isArray(report.movementHistory)).toBe(true);
      report.movementHistory.forEach((movement) => {
        expect(movement.movementId).toBeDefined();
        expect(movement.productId).toBeDefined();

        // Japanese movement types
        expect(["入庫", _"出庫", _"調整", _"返品", _"廃棄"]).toContain(
          movement.movementType, );
        expect(typeof movement.quantity).toBe("number");
        expect(movement.reason).toBeDefined();
        expect(movement.movementDate).toBeInstanceOf(Date);
        expect(movement.recordedAt).toBeInstanceOf(Date);
        expect(movement.stockBefore).toBeGreaterThanOrEqual(0);
        expect(movement.stockAfter).toBeGreaterThanOrEqual(0);
      });

      // BSM validation:  Low stock alerts
      expect(Array.isArray(report.lowStockItems)).toBe(true);
      report.lowStockItems.forEach(_(alert) => {
        expect(alert.alertId).toBeDefined();
        expect(alert.productId).toBeDefined();
        expect(alert.japaneseProductName).toBeDefined();

        // Japanese alert levels and priorities
        expect(["警告", _"緊急", _"欠品"]).toContain(alert.alertLevel);
        expect(["高", _"中", _"低"]).toContain(alert.priority);
        expect(alert.recommendedAction).toBeDefined();
        expect(alert.suggestedOrderQuantity).toBeGreaterThan(0);
        expect(alert.estimatedDeliveryTime).toBeGreaterThan(0);
      });

      // BSM validation:  Turnover analysis
      expect(Array.isArray(report.turnoverAnalysis)).toBe(true);
      report.turnoverAnalysis.forEach((turnover) => {
        expect(turnover.productId).toBeDefined();
        expect(turnover.japaneseProductName).toBeDefined();

        // Japanese velocity scores
        expect(["高速", _"標準", _"低速", _"停滞"]).toContain(
          turnover.velocityScore, );
        expect(["優秀", _"良好", _"改善必要", _"見直し必要"]).toContain(
          turnover.performanceRating, );
        expect(turnover.turnoverRate).toBeGreaterThanOrEqual(0);
        expect(turnover.turnoverDays).toBeGreaterThan(0);
        expect(Array.isArray(turnover.recommendations)).toBe(true);
      });

      // BSM validation:  Financial analysis
      expect(report.financialAnalysis).toBeDefined();
      expect(
        report.financialAnalysis.totalInventoryValue, ).toBeGreaterThanOrEqual(0);
      expect(
        report.financialAnalysis.totalCostOfGoodsSold, ).toBeGreaterThanOrEqual(0);
      expect(report.financialAnalysis.grossProfitMargin).toBeGreaterThanOrEqual(
        0, );

      // Seasonal adjustments validation
      expect(Array.isArray(report.financialAnalysis.seasonalAdjustments)).toBe(
        true, );
      report.financialAnalysis.seasonalAdjustments.forEach((adjustment) => {
        expect(["春", _"夏", _"秋", _"冬"]).toContain(adjustment.season);
        expect(adjustment.reasoningJapanese).toBeDefined();
        expect(Array.isArray(adjustment.recommendedProducts)).toBe(true);
      });

      // BSM validation:  Demand forecast
      expect(Array.isArray(report.demandForecast)).toBe(true);
      report.demandForecast.forEach((forecast) => {
        expect(forecast.productId).toBeDefined();
        expect(forecast.predictedDemand).toBeGreaterThanOrEqual(0);
        expect(forecast.confidenceLevel).toBeGreaterThan(0);
        expect(forecast.confidenceLevel).toBeLessThanOrEqual(100);

        // Japanese cultural events validation
        expect(Array.isArray(forecast.culturalEvents)).toBe(true);
        expect(Array.isArray(forecast.marketTrends)).toBe(true);
      });

      // BSM validation:  Japanese categories
      expect(Array.isArray(report.categoryAnalysis)).toBe(true);
      report.categoryAnalysis.forEach((category) => {
        expect(category.category).toBeDefined();
        expect(category.japaneseCategoryName).toBeDefined();
        expect(category.totalRevenue).toBeGreaterThanOrEqual(0);
        expect(["強い", _"標準", _"弱い"]).toContain(
          category.competitivePosition, );

        // Seasonal demand patterns
        expect(Array.isArray(category.seasonalDemand)).toBe(true);
        category.seasonalDemand.forEach((pattern) => {
          expect(["高", _"中", _"低"]).toContain(pattern.demandLevel);
          expect(Array.isArray(pattern.keyProducts)).toBe(true);
          expect(Array.isArray(pattern.culturalReasons)).toBe(true);
        });

        // Category recommendations
        expect(Array.isArray(category.recommendations)).toBe(true);
        category.recommendations.forEach((rec) => {
          expect([
            "価格調整", _"在庫調整", _"マーケティング", _"商品追加", _"商品削除", _]).toContain(rec.type);
          expect(["高", _"中", _"低"]).toContain(rec.priority);
        });
      });
    });

    test("should validate inventory report date ranges", async () => {
      const _invalidStartDate = new Date(_"2024-02-01");
      const _invalidEndDate =  new Date("2024-01-01"); // End before start

      const _result , _invalidEndDate, );

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe("INVALID_DATE_RANGE");
      expect(result.error?.userMessage).toBe(
        "申し訳ございません、日付範囲が無効です", );
    });

    test("should calculate accurate inventory turnover metrics", async () => {
      const _startDate = new Date(_"2024-01-01");
      const _endDate =  new Date("2024-01-31");

      const _result , _endDate);

      expect(result.success).toBe(true);
      const _report =  result.data as InventoryReport;

      // Validate turnover calculations
      report.turnoverAnalysis.forEach((item) => {
        // Turnover rate should be reasonable (_0-365 times per year)
        expect(item.turnoverRate).toBeGreaterThanOrEqual(0);
        expect(item.turnoverRate).toBeLessThanOrEqual(365);

        // Turnover days should be inverse of rate
        if (item.turnoverRate > 0) {
          const _expectedDays =  Math.round(365 / item.turnoverRate);
          expect(Math.abs(item.turnoverDays - expectedDays)).toBeLessThan(2);
        }

        // Financial metrics validation
        expect(item.averageValue).toBeGreaterThanOrEqual(0);
        expect(item.totalValueSold).toBeGreaterThanOrEqual(0);
        expect(item.totalValueRemaining).toBeGreaterThanOrEqual(0);
      });

      // Validate financial analysis accuracy
      const _totalValue , _level) => sum + level.currentStock * (level.reorderPoint || 100), _0, );
      expect(report.financialAnalysis.totalInventoryValue).toBeGreaterThan(0);
    });

    test("should prioritize low stock alerts correctly", async () => {
      const _startDate = new Date(_"2024-01-01");
      const _endDate =  new Date("2024-01-31");

      const _result , _endDate);

      expect(result.success).toBe(true);
      const _report =  result.data as InventoryReport;

      // Validate alert prioritization logic
      const _highPriorityAlerts ) => alert.priority === "高",
      );
      const _emergencyAlerts = report.lowStockItems.filter(_(alert) => alert.alertLevel === "緊急",
      );

      // Emergency alerts should have high priority
      emergencyAlerts.forEach((alert) => {
        expect(["高", _"中"]).toContain(alert.priority);
      });

      // Validate days remaining calculation
      report.lowStockItems.forEach((alert) => {
        expect(alert.daysRemaining).toBeGreaterThan(0);
        expect(alert.currentStock).toBeLessThan(alert.minimumStock);
        expect(alert.estimatedDeliveryTime).toBeGreaterThan(0);
      });
    });
  });

  /**
   * Multi-tenant Security Validation
   */
  describe("Multi-tenant Security", () => {
    test(_"should enforce salon_id isolation across all reporting operations", async () => {
      const _context = createTestContext();
      const _service =  new ReportingService(context);

      // Test daily sales report isolation
      const _dailySalesResult , );
      expect(dailySalesResult.success).toBe(true);
      expect((dailySalesResult.data as DailySalesReport).salonId).toBe(
        "test_salon_123", );

      // Test date range report isolation
      const _dateRangeResult =  await service.generateDateRangeReport(
        new Date("2024-01-01"), _new Date("2024-01-31"), _"日次", );
      expect(dateRangeResult.success).toBe(true);
      expect((dateRangeResult.data as DateRangeReport).salonId).toBe(
        "test_salon_123", );

      // Test staff performance report isolation
      const _staffResult =  await service.generateStaffPerformanceReport(
        new Date("2024-01-01"), _new Date("2024-01-31"), );
      expect(staffResult.success).toBe(true);
      expect((staffResult.data as StaffPerformanceReport).salonId).toBe(
        "test_salon_123", );

      // Test inventory report isolation
      const _inventoryResult =  await service.generateInventoryReport(
        new Date("2024-01-01"), _new Date("2024-01-31"), );
      expect(inventoryResult.success).toBe(true);
      expect((inventoryResult.data as InventoryReport).salonId).toBe(
        "test_salon_123", );
    });
  });

  /**
   * Japanese Cultural Compliance
   */
  describe("Japanese Cultural Compliance", () => {
    test(_"should use Japanese terminology and formatting consistently", async () => {
      const _reportDate = new Date(_"2024-01-15");

      // Test daily sales report compliance
      const _dailyResult =  await service.generateDailySalesReport(reportDate);
      expect(dailyResult.success).toBe(true);

      const _dailyReport ) => {
        expect([
          "現金", _"クレジットカード", _"デビットカード", _"電子マネー", _"その他", _]).toContain(method.method);
      });

      // Validate Japanese service categories
      dailyReport.serviceBreakdown.forEach((service) => {
        expect([
          "カット", _"カラー", _"パーマ", _"トリートメント", _"スタイリング", _"シャンプー", _"その他", _]).toContain(service.category);
      });

      // Validate tax compliance status
      expect(["準拠", _"要確認", _"非準拠"]).toContain(
        dailyReport.taxSummary.complianceStatus, );
    });

    test("should handle Japanese error messages for all operations", async () => {
      // Test invalid date error
      const _invalidDateResult = await service.generateDailySalesReport(new Date("invalid"), );
      expect(invalidDateResult.success).toBe(false);
      expect(invalidDateResult.error?.userMessage).toMatch(
        /申し訳ございません/, );

      // Test invalid date range error
      const _invalidRangeResult =  await service.generateDateRangeReport(
        new Date("2024-02-01"), _new Date("2024-01-01"), _"日次", );
      expect(invalidRangeResult.success).toBe(false);
      expect(invalidRangeResult.error?.userMessage).toMatch(
        /申し訳ございません/, );

      // Test insufficient data error with empty date range
      const _insufficientDataResult =  await service.generateInventoryReport(
        new Date("2024-01-01"), _new Date("2024-01-01"), _// Same day
      );
      // Service should handle this gracefully
      expect(insufficientDataResult.success).toBe(true);
    });

    test("should format currency and numbers with Japanese standards", async () => {
      const _reportDate = new Date(_"2024-01-15");

      const _result =  await service.generateDailySalesReport(reportDate);
      expect(result.success).toBe(true);

      const _report , );

      // Validate percentage calculations
      report.staffPerformance.forEach((staff) => {
        expect(staff.utilizationRate).toBeGreaterThanOrEqual(0);
        expect(staff.utilizationRate).toBeLessThanOrEqual(100);
      });
    });
  });

  /**
   * Performance Requirements
   */
  describe("Performance Requirements", () => {
    test(_"should complete all reporting operations within TAB specifications", async () => {
      const _reportDate = new Date(_"2024-01-15");
      const _dateRange = {
        start:  new Date("2024-01-01"), _end:  new Date("2024-01-31"), _};

      // Test daily sales report performance
      const _dailyStartTime =  Date.now();
      const _dailyResult , _dateRange.end, _"日次", );
      const _rangeEndTime =  Date.now();

      expect(rangeResult.success).toBe(true);
      expect(rangeEndTime - rangeStartTime).toBeLessThan(2000); // <2s for range

      // Test staff performance report
      const _staffStartTime , _dateRange.end, );
      const _staffEndTime =  Date.now();

      expect(staffResult.success).toBe(true);
      expect(staffEndTime - staffStartTime).toBeLessThan(1500); // <1.5s for staff

      // Test inventory report performance
      const _inventoryStartTime , _dateRange.end, );
      const _inventoryEndTime =  Date.now();

      expect(inventoryResult.success).toBe(true);
      expect(inventoryEndTime - inventoryStartTime).toBeLessThan(2000); // <2s for inventory
    });

    test("should handle concurrent report generation gracefully", async () => {
      const _reportDate = new Date(_"2024-01-15");
      const _promises =  [];

      // Create 3 concurrent daily reports
      for (let _i ) => {
        expect(result.success).toBe(true);
      });

      // All should have unique report IDs
      const _reportIds =  results.map((r) => (r.data as DailySalesReport).id);
      const _uniqueIds = new Set(reportIds);
      expect(uniqueIds.size).toBe(3);
    });
  });
});
