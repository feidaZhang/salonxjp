/**
 * Reporting Types - CLEAN REBUILD
 *
 * Cultural Compliance: Japanese reporting terminology and business practices
 * BSM Support: REPORT-001 through REPORT-004 scenarios
 * Type Safety: Zero 'any' types - strict enforcement
 */

/**
 * BSM REPORT-001: Daily sales reporting and performance review
 */
export interface _DailySalesReport {
  id: string;
  reportDate: Date;
  salonId: string;
  generatedBy: string;
  generatedAt: Date;
  reportPeriod: {
    startDate: Date;
    endDate: Date;
    timezone: "Asia/Tokyo";
  };

  // Total sales summary
  totalSales: SalesTotals;

  // Service breakdown
  serviceBreakdown: ServiceSalesBreakdown[];

  // Product sales
  productSales: ProductSalesBreakdown[];

  // Staff performance
  staffPerformance: StaffPerformanceSummary[];

  // Payment method breakdown
  paymentMethods: PaymentMethodBreakdown[];

  // Hour-by-hour analysis
  hourlyBreakdown: HourlyBreakdown[];

  // Japanese business metrics
  customerMetrics: CustomerMetrics;

  // Tax and compliance
  taxSummary: TaxSummary;
}

export interface _SalesTotals {
  totalRevenue: number; // Total with tax
  totalRevenueExTax: number; // Total without tax
  serviceRevenue: number;
  productRevenue: number;
  totalTransactions: number;
  averageTransactionValue: number;

  // Japanese compliance
  consumptionTax: number; // 10% tax
  taxIncludedRevenue: number;
}

export interface _ServiceSalesBreakdown {
  serviceId: string;
  serviceName: string;
  japaneseServiceName: string;
  category: ServiceCategory;
  unitsSold: number;
  totalRevenue: number;
  averagePrice: number;
  staffUtilization: number; // percentage
}

export type ServiceCategory =
  | "カット"
  | "カラー"
  | "パーマ"
  | "トリートメント"
  | "スタイリング"
  | "シャンプー"
  | "その他";

export interface _ProductSalesBreakdown {
  productId: string;
  productName: string;
  japaneseProductName: string;
  category: string;
  unitsSold: number;
  totalRevenue: number;
  unitPrice: number;
  profitMargin: number;
}

export interface _StaffPerformanceSummary {
  staffId: string;
  staffName: string;
  japaneseStaffName: string;
  role: string;

  // Performance metrics
  totalRevenue: number;
  serviceRevenue: number;
  productRevenue: number;
  totalServices: number;
  totalClients: number;
  averageServiceValue: number;

  // Commission and earnings
  commissionRate: number;
  estimatedCommission: number;

  // Productivity metrics
  hoursWorked: number;
  revenuePerHour: number;
  utilizationRate: number; // percentage
}

export interface _PaymentMethodBreakdown {
  method:
    | "現金"
    | "クレジットカード"
    | "デビットカード"
    | "電子マネー"
    | "その他";
  transactionCount: number;
  totalAmount: number;
  percentage: number;
}

export interface _HourlyBreakdown {
  hour: number; // 0-23
  hourDisplay: string; // "09:00-10:00"
  transactionCount: number;
  totalRevenue: number;
  averageTransactionValue: number;
  staffCount: number;
}

export interface _CustomerMetrics {
  uniqueCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  customerRetentionRate: number;
  averageCustomerValue: number;

  // Japanese customer service metrics
  customerSatisfactionRating?: number; // 1-5 scale
  honorificUsageCompliance: number; // percentage
}

export interface _TaxSummary {
  totalTaxCollected: number;
  consumptionTaxRate: number; // 10%
  taxableAmount: number;
  taxExemptAmount: number;

  // Japanese tax compliance
  taxReportingPeriod: string;
  complianceStatus: "準拠" | "要確認" | "非準拠";
}

/**
 * BSM REPORT-002: Date range analysis and trend visualization
 */
export interface _DateRangeReport {
  id: string;
  reportType: "date_range_analysis";
  salonId: string;
  generatedBy: string;
  generatedAt: Date;

  // Date range configuration
  dateRange: {
    startDate: Date;
    endDate: Date;
    granularity: "日次" | "週次" | "月次";
    timezone: "Asia/Tokyo";
  };

  // Aggregated data
  aggregatedData: DateRangeDataPoint[];

  // Trend analysis
  trends: TrendAnalysis;

  // Comparison metrics
  comparisons: PeriodComparison[];

  // Chart data for visualization
  chartData: ChartConfiguration;

  // Export configuration
  exportOptions: ExportConfiguration;
}

export interface _DateRangeDataPoint {
  date: Date;
  dateDisplay: string; // "2024年1月15日"

  // Financial metrics
  totalRevenue: number;
  serviceRevenue: number;
  productRevenue: number;
  transactionCount: number;
  averageTransactionValue: number;

  // Operational metrics
  customerCount: number;
  staffUtilization: number;
  appointmentCount: number;

  // Japanese business metrics
  customerSatisfaction?: number;
}

export interface _TrendAnalysis {
  revenueGrowthRate: number; // percentage
  customerGrowthRate: number;
  seasonalPatterns: SeasonalPattern[];
  peakBusinessHours: string[];
  recommendations: string[];
}

export interface _SeasonalPattern {
  period: string; // "春季", "夏季", "秋季", "冬季"
  characteristics: string[];
  averageRevenue: number;
  peakServices: string[];
}

export interface _PeriodComparison {
  comparisonType: "前日比" | "前週比" | "前月比" | "前年同期比";
  currentValue: number;
  previousValue: number;
  changeAmount: number;
  changePercentage: number;
  trend: "上昇" | "下降" | "横ばい";
}

export interface _ChartConfiguration {
  type: "line" | "bar" | "pie" | "area";
  title: string;
  japaneseTitle: string;

  // Data series
  dataSeries: ChartDataSeries[];

  // Display options
  showLegend: boolean;
  showDataLabels: boolean;
  colorScheme: string[];

  // Japanese formatting
  currencyFormat: "¥#,##0";
  dateFormat: "YYYY年MM月DD日";
}

export interface _ChartDataSeries {
  name: string;
  japaneseName: string;
  data: ChartDataPoint[];
  color: string;
}

export interface _ChartDataPoint {
  x: Date | string;
  y: number;
  label?: string;
  japaneseLabel?: string;
}

export interface _ExportConfiguration {
  availableFormats: ExportFormat[];
  defaultFormat: ExportFormat;
  filename: string;
  includeCharts: boolean;
  includeRawData: boolean;
}

export type ExportFormat = "PDF" | "Excel" | "CSV" | "JSON";

/**
 * BSM REPORT-003: Staff performance tracking and productivity analysis
 */
export interface _StaffPerformanceReport {
  id: string;
  reportType: "staff_performance";
  salonId: string;
  generatedBy: string;
  generatedAt: Date;
  reportPeriod: {
    startDate: Date;
    endDate: Date;
  };

  // Overall staff metrics
  overallMetrics: OverallStaffMetrics;

  // Individual staff performance
  staffDetails: DetailedStaffPerformance[];

  // Performance rankings
  rankings: StaffRankings;

  // Commission calculations
  commissionCalculations: CommissionCalculation[];

  // Japanese performance metrics
  culturalMetrics: JapaneseCulturalMetrics;
}

export interface _OverallStaffMetrics {
  totalStaff: number;
  activeStaff: number;
  totalHoursWorked: number;
  averageUtilizationRate: number;
  totalCommissionPaid: number;

  // Performance distribution
  topPerformers: number; // count
  averagePerformers: number;
  improvementNeeded: number;
}

export interface _DetailedStaffPerformance {
  staffId: string;
  staffName: string;
  japaneseStaffName: string;
  role: string;

  // Sales metrics
  salesByStaff: {
    totalRevenue: number;
    serviceRevenue: number;
    productRevenue: number;
    transactionCount: number;
  };

  // Service metrics
  serviceCount: {
    totalServices: number;
    servicesByCategory: Record<ServiceCategory, number>;
    averageServiceDuration: number;
  };

  // Customer metrics
  customerStats: {
    uniqueCustomers: number;
    newCustomersAcquired: number;
    customerRetentionRate: number;
    averageCustomerSatisfaction?: number;
  };

  // Financial metrics
  averageTicket: {
    overallAverage: number;
    serviceAverage: number;
    productAverage: number;
  };

  // Commission preview
  commissionPreview: {
    baseCommissionRate: number;
    estimatedCommission: number;
    bonusEligible: boolean;
    performanceMultiplier?: number;
  };

  // Productivity metrics
  productivity: {
    hoursWorked: number;
    scheduledHours: number;
    utilizationRate: number;
    revenuePerHour: number;
    servicesPerHour: number;
  };

  // Japanese cultural performance
  culturalPerformance: {
    customerServiceRating: number;
    honorificUsageScore: number;
    japaneseCustomerHandling: number;
  };
}

export interface _StaffRankings {
  byRevenue: StaffRanking[];
  byCustomerSatisfaction: StaffRanking[];
  byProductivity: StaffRanking[];
  byCustomerAcquisition: StaffRanking[];
}

export interface StaffRanking {
  rank: number;
  staffId: string;
  staffName: string;
  value: number;
  valueDisplay: string;
}

export interface _CommissionCalculation {
  staffId: string;
  staffName: string;

  // Base calculation
  totalSales: number;
  commissionableAmount: number;
  baseCommissionRate: number;
  baseCommission: number;

  // Performance bonuses
  performanceBonuses: PerformanceBonus[];
  totalBonuses: number;

  // Final calculation
  grossCommission: number;
  deductions: CommissionDeduction[];
  netCommission: number;

  // Japanese tax considerations
  withholding: {
    incomeTax: number;
    socialInsurance: number;
    other: number;
  };
}

export interface _PerformanceBonus {
  type: "売上目標達成" | "顧客満足度" | "新規顧客獲得" | "その他";
  description: string;
  amount: number;
  criteria: string;
}

export interface _CommissionDeduction {
  type: "製品代金" | "トレーニング費用" | "制服代" | "その他";
  description: string;
  amount: number;
}

export interface _JapaneseCulturalMetrics {
  overallCulturalCompliance: number; // percentage
  honorificUsageRate: number;
  customerServiceScores: {
    average: number;
    highest: number;
    lowest: number;
  };
  culturalTrainingNeeded: string[]; // staff IDs
}

/**
 * BSM REPORT-004: Inventory reporting and stock management
 */
export interface _InventoryReport {
  id: string;
  reportType: "inventory_analysis";
  salonId: string;
  generatedBy: string;
  generatedAt: Date;
  reportPeriod: {
    startDate: Date;
    endDate: Date;
  };

  // Current stock levels
  currentLevels: InventoryLevel[];

  // Movement history
  movementHistory: InventoryMovement[];

  // Low stock alerts
  lowStockItems: LowStockAlert[];

  // Turnover analysis
  turnoverAnalysis: InventoryTurnover[];

  // Financial analysis
  financialAnalysis: InventoryFinancialAnalysis;

  // Forecasting
  demandForecast: DemandForecast[];

  // Japanese product categories
  categoryAnalysis: JapaneseProductCategoryAnalysis[];
}

export interface _InventoryLevel {
  productId: string;
  productName: string;
  japaneseProductName: string;
  category: string;

  // Current stock
  currentStock: number;
  reservedStock: number;
  availableStock: number;

  // Thresholds
  minimumStock: number;
  maximumStock: number;
  reorderPoint: number;

  // Status
  stockStatus: "十分" | "少ない" | "緊急" | "欠品";
  lastUpdated: Date;

  // Location
  storageLocation: string;
  supplier: string;
}

export interface _InventoryMovement {
  movementId: string;
  productId: string;
  productName: string;

  // Movement details
  movementType: "入庫" | "出庫" | "調整" | "返品" | "廃棄";
  quantity: number;
  reason: string;

  // Transaction context
  transactionId?: string;
  staffId: string;
  customerId?: string;

  // Timing
  movementDate: Date;
  recordedAt: Date;

  // Stock levels after movement
  stockBefore: number;
  stockAfter: number;
}

export interface _LowStockAlert {
  alertId: string;
  productId: string;
  productName: string;
  japaneseProductName: string;

  // Stock information
  currentStock: number;
  minimumStock: number;
  daysRemaining: number;

  // Alert details
  alertLevel: "警告" | "緊急" | "欠品";
  priority: "高" | "中" | "低";

  // Recommended action
  recommendedAction: string;
  suggestedOrderQuantity: number;
  estimatedDeliveryTime: number; // days

  // Supplier information
  preferredSupplier: string;
  lastOrderDate?: Date;
  averageLeadTime: number;
}

export interface _InventoryTurnover {
  productId: string;
  productName: string;
  japaneseProductName: string;
  category: string;

  // Turnover metrics
  turnoverRate: number; // times per period
  turnoverDays: number; // average days to sell
  velocityScore: "高速" | "標準" | "低速" | "停滞";

  // Financial impact
  averageValue: number;
  totalValueSold: number;
  totalValueRemaining: number;

  // Performance analysis
  performanceRating: "優秀" | "良好" | "改善必要" | "見直し必要";
  recommendations: string[];
}

export interface _InventoryFinancialAnalysis {
  // Total inventory value
  totalInventoryValue: number;
  totalCostOfGoodsSold: number;
  grossProfitMargin: number;

  // Category breakdown
  valueByCategory: Record<string, number>;
  profitabilityByCategory: Record<string, number>;

  // Performance metrics
  inventoryTurnoverRatio: number;
  daysInInventory: number;
  stockoutFrequency: number;

  // Japanese business metrics
  seasonalAdjustments: SeasonalInventoryAdjustment[];
  culturalProductPerformance: CulturalProductPerformance[];
}

export interface _SeasonalInventoryAdjustment {
  season: "春" | "夏" | "秋" | "冬";
  adjustmentFactor: number;
  reasoningJapanese: string;
  recommendedProducts: string[];
}

export interface _CulturalProductPerformance {
  productCategory: string;
  japanesePreference: number; // 1-5 scale
  demographicAppeal: string;
  marketingRecommendations: string[];
}

export interface _DemandForecast {
  productId: string;
  productName: string;

  // Forecast data
  forecastPeriod: {
    startDate: Date;
    endDate: Date;
  };
  predictedDemand: number;
  confidenceLevel: number; // percentage

  // Seasonal factors
  seasonalMultiplier: number;
  trendAdjustment: number;

  // Recommendations
  recommendedStockLevel: number;
  suggestedReorderDate: Date;

  // Japanese market factors
  culturalEvents: string[]; // 成人の日, 卒業式, etc.
  marketTrends: string[];
}

export interface _JapaneseProductCategoryAnalysis {
  category: string;
  japaneseCategoryName: string;

  // Performance metrics
  totalRevenue: number;
  unitsSold: number;
  profitMargin: number;

  // Market position
  marketShare: number; // within salon
  growthRate: number;
  competitivePosition: "強い" | "標準" | "弱い";

  // Cultural factors
  seasonalDemand: SeasonalDemandPattern[];
  customerDemographics: string[];
  culturalRelevance: number; // 1-5 scale

  // Strategic recommendations
  recommendations: CategoryRecommendation[];
}

export interface _SeasonalDemandPattern {
  season: string;
  demandLevel: "高" | "中" | "低";
  keyProducts: string[];
  culturalReasons: string[];
}

export interface _CategoryRecommendation {
  type: "価格調整" | "在庫調整" | "マーケティング" | "商品追加" | "商品削除";
  description: string;
  expectedImpact: string;
  priority: "高" | "中" | "低";
  implementationTimeframe: string;
}

/**
 * Shared reporting utilities and cultural compliance
 */
export interface _ReportingOperation {
  operationType:
    | "daily_sales"
    | "date_range"
    | "staff_performance"
    | "inventory_analysis";
  operationId: string;
  salonId: string;
  performedBy: string;
  performedAt: Date;
  reportParameters: Record<string, unknown>;
  result: "success" | "failure" | "partial";
  errorMessage?: string;
  japaneseErrorMessage?: string;
}

export interface _ReportCulturalCompliance {
  terminology: {
    dailyReport: "日次レポート";
    salesReport: "売上レポート";
    staffPerformance: "スタッフ業績";
    inventoryReport: "在庫レポート";
    revenue: "売上";
    profit: "利益";
    customer: "お客様";
    staff: "スタッフ";
  };

  formatting: {
    currency: "¥#,##0";
    percentage: "#0.0%";
    date: "YYYY年MM月DD日";
    time: "HH:mm";
    number: "#,##0";
  };

  errorMessages: {
    reportGenerationFailed: "申し訳ございません、レポートの生成に失敗しました";
    insufficientData: "申し訳ございません、データが不足しています";
    dateRangeInvalid: "申し訳ございません、日付範囲が無効です";
    accessDenied: "申し訳ございません、この操作を実行する権限がありません";
    exportFailed: "申し訳ございません、エクスポートに失敗しました";
    genericError: "申し訳ございません、エラーが発生しました";
  };

  notifications: {
    reportGenerated: "レポートが生成されました";
    exportComplete: "エクスポートが完了しました";
    dataUpdated: "データが更新されました";
  };
}
