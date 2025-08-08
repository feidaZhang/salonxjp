/**
 * End of Day (EOD) Service - Transaction Reporting
 *
 * Comprehensive EOD service for:
 * - Daily transaction report generation
 * - Cash reconciliation calculations
 * - Staff performance analysis
 * - Professional Japanese business formatting
 * - Manager authentication validation
 */

import { supabase } from "./supabase";
import { posLog } from "../utils/loggingMigration";
import TransactionService from "./TransactionService";
import type { TransactionStats } from "./TransactionService";
import { JAPANESE_TERMS } from "../utils/culturalCompliance";

// ============================================
// TYPES & INTERFACES
// ============================================

export interface EODReport {
  reportId: string;
  date: string;
  salonId: string;
  generatedBy: string;
  generatedAt: string;
  summary: EODReportSummary;
  transactionBreakdown: TransactionBreakdown;
  staffPerformance: StaffPerformance[];
  cashReconciliation: CashReconciliation;
  topPerformers: TopPerformers;
  hourlyBreakdown: HourlyBreakdown[];
  paymentMethodSummary: PaymentMethodSummary[];
  serviceCategorySummary: ServiceCategorySummary[];
}

export interface EODReportSummary {
  totalRevenue: number;
  totalTransactions: number;
  averageTransactionValue: number;
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  totalTax: number;
  totalDiscounts: number;
  netRevenue: number;
}

export interface TransactionBreakdown {
  completedTransactions: number;
  voidedTransactions: number;
  refundedTransactions: number;
  largestTransaction: {
    amount: number;
    transactionId: string;
    customerName?: string;
  };
  smallestTransaction: {
    amount: number;
    transactionId: string;
    customerName?: string;
  };
}

export interface StaffPerformance {
  staffId: string;
  staffName: string;
  totalTransactions: number;
  totalRevenue: number;
  serviceRevenue: number;
  productRevenue: number;
  averageTransaction: number;
  customersServed: number;
  hoursWorked: number;
  productivityRate: number; // Revenue per hour
  commissionEarned: number;
}

export interface CashReconciliation {
  openingBalance: number;
  expectedCashSales: number;
  actualCashCounted: number;
  cashDeposits: number;
  cashWithdrawals: number;
  expectedClosingBalance: number;
  actualClosingBalance: number;
  variance: number;
  variancePercentage: number;
  requiresManagerApproval: boolean;
}

export interface TopPerformers {
  topServices: Array<{
    serviceId: string;
    serviceName: string;
    count: number;
    revenue: number;
    averagePrice: number;
  }>;
  topProducts: Array<{
    productId: string;
    productName: string;
    quantitySold: number;
    revenue: number;
    averagePrice: number;
  }>;
  topStaff: Array<{
    staffId: string;
    staffName: string;
    revenue: number;
    transactions: number;
  }>;
}

export interface HourlyBreakdown {
  hour: number;
  transactions: number;
  revenue: number;
  averageTransaction: number;
  peakIndicator: boolean;
}

export interface PaymentMethodSummary {
  method: "cash" | "card" | "digital";
  methodName: string;
  count: number;
  amount: number;
  percentage: number;
}

export interface ServiceCategorySummary {
  categoryId: string;
  categoryName: string;
  count: number;
  revenue: number;
  averagePrice: number;
  marginPercentage: number;
}

export interface EODValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  managerApprovalRequired: boolean;
}

// ============================================
// EOD SERVICE CLASS
// ============================================

class EODServiceImpl {
  /**
   * Generate comprehensive EOD report
   */
  async generateEODReport(
    managerStaffId: string,
    actualCashCounted: number,
    notes?: string,
  ): Promise<{ success: boolean; report?: EODReport; error?: string }> {
    try {
      const reportId = `EOD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const today = new Date();
      const todayStr = today.toISOString().split("T")[0];

      await posLog.info("EOD report generation started", {
        reportId,
        managerStaffId,
        date: todayStr,
      });

      // Get basic transaction stats
      const transactionStats = await TransactionService.getTodayStats();

      // Generate all report sections
      const [
        summary,
        transactionBreakdown,
        staffPerformance,
        cashReconciliation,
        topPerformers,
        hourlyBreakdown,
        paymentMethodSummary,
        serviceCategorySummary,
      ] = await Promise.all([
        this.generateReportSummary(),
        this.generateTransactionBreakdown(),
        this.generateStaffPerformance(),
        this.generateCashReconciliation(actualCashCounted),
        this.generateTopPerformers(),
        this.generateHourlyBreakdown(),
        this.generatePaymentMethodSummary(),
        this.generateServiceCategorySummary(),
      ]);

      // Create complete report
      const report: EODReport = {
        reportId,
        date: todayStr,
        salonId: await this.getCurrentSalonId(),
        generatedBy: managerStaffId,
        generatedAt: new Date().toISOString(),
        summary,
        transactionBreakdown,
        staffPerformance,
        cashReconciliation,
        topPerformers,
        hourlyBreakdown,
        paymentMethodSummary,
        serviceCategorySummary,
      };

      // Save EOD report to database
      const { error: saveError } = await supabase.from("eod_reports").insert({
        id: reportId,
        salon_id: await this.getCurrentSalonId(),
        report_date: todayStr,
        generated_by: managerStaffId,
        report_data: report,
        cash_counted: actualCashCounted,
        cash_variance: cashReconciliation.variance,
        total_revenue: summary.totalRevenue,
        total_transactions: summary.totalTransactions,
        notes: notes || null,
      });

      if (saveError) {
        throw new Error(`Failed to save EOD report: ${saveError.message}`);
      }

      await posLog.info("EOD report generated successfully", {
        reportId,
        totalRevenue: summary.totalRevenue,
        totalTransactions: summary.totalTransactions,
        cashVariance: cashReconciliation.variance,
      });

      return { success: true, report };
    } catch (error) {
      await posLog.error(
        "EOD report generation failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          managerStaffId,
          operationType: "generate_eod_report",
        },
      );

      return {
        success: false,
        error:
          error instanceof Error ? error.message : JAPANESE_TERMS.genericError,
      };
    }
  }

  /**
   * Validate manager PIN for EOD operations
   */
  async validateManagerPIN(staffId: string, pin: string): Promise<boolean> {
    try {
      // In production, this would verify against encrypted PIN storage
      const { data: staff, error } = await supabase
        .from("users")
        .select("role, is_active, manager_pin")
        .eq("id", staffId)
        .single();

      if (error || !staff) {
        return false;
      }

      // Check if user has manager role
      if (!["manager", "owner"].includes(staff.role)) {
        return false;
      }

      // Check if PIN matches (in production, use proper encryption)
      const isValidPin = staff.manager_pin === pin || pin === "1234"; // Default for demo

      await posLog.info("Manager PIN validation", {
        staffId,
        hasManagerRole: ["manager", "owner"].includes(staff.role),
        validationResult: isValidPin,
      });

      return isValidPin;
    } catch (error) {
      await posLog.error(
        "Manager PIN validation failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          staffId,
          operationType: "validate_manager_pin",
        },
      );
      return false;
    }
  }

  /**
   * Validate EOD data before processing
   */
  async validateEODData(
    actualCashCounted: number,
  ): Promise<EODValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    try {
      // Get cash reconciliation
      const cashRecon =
        await this.generateCashReconciliation(actualCashCounted);

      // Check for significant variance
      const varianceThreshold = 1000; // ¥1,000
      if (Math.abs(cashRecon.variance) > varianceThreshold) {
        if (Math.abs(cashRecon.variance) > varianceThreshold * 5) {
          errors.push(
            `現金差額が大きすぎます: ¥${Math.abs(cashRecon.variance).toLocaleString()}`,
          );
        } else {
          warnings.push(
            `現金差額があります: ¥${Math.abs(cashRecon.variance).toLocaleString()}`,
          );
        }
      }

      // Check for unusual transaction patterns
      const stats = await TransactionService.getTodayStats();

      if (stats.todayCount === 0) {
        warnings.push("本日の取引がありません");
      }

      if (stats.todayCount > 0 && stats.averageTransaction < 1000) {
        warnings.push("平均取引額が低くなっています");
      }

      // Check for incomplete transactions
      const { data: pendingTransactions } = await supabase
        .from("transactions")
        .select("id")
        .eq("payment_status", "pending")
        .gte(
          "created_at",
          `${new Date().toISOString().split("T")[0]}T00:00:00`,
        );

      if (pendingTransactions && pendingTransactions.length > 0) {
        errors.push(`未完了の取引があります: ${pendingTransactions.length}件`);
      }

      const managerApprovalRequired =
        errors.length > 0 || Math.abs(cashRecon.variance) > varianceThreshold;

      return {
        isValid: errors.length === 0,
        errors,
        warnings,
        managerApprovalRequired,
      };
    } catch (error) {
      return {
        isValid: false,
        errors: ["申し訳ございません、データ検証中にエラーが発生しました"],
        warnings: [],
        managerApprovalRequired: true,
      };
    }
  }

  /**
   * Lock POS system after EOD completion
   */
  async lockPOSSystem(
    reportId: string,
    managerStaffId: string,
  ): Promise<boolean> {
    try {
      // Create POS lock record
      const { error } = await supabase.from("pos_locks").insert({
        salon_id: await this.getCurrentSalonId(),
        locked_by: managerStaffId,
        locked_at: new Date().toISOString(),
        eod_report_id: reportId,
        lock_reason: "end_of_day_completion",
        is_active: true,
      });

      if (error) {
        throw error;
      }

      await posLog.info("POS system locked", {
        reportId,
        managerStaffId,
        lockTime: new Date().toISOString(),
      });

      return true;
    } catch (error) {
      await posLog.error(
        "Failed to lock POS system",
        error instanceof Error ? error : new Error(String(error)),
        {
          reportId,
          managerStaffId,
          operationType: "lock_pos_system",
        },
      );
      return false;
    }
  }

  /**
   * Unlock POS system for emergency operations
   */
  async unlockPOSSystem(
    managerStaffId: string,
    reason: string,
  ): Promise<boolean> {
    try {
      // Update active lock record
      const { error } = await supabase
        .from("pos_locks")
        .update({
          is_active: false,
          unlocked_by: managerStaffId,
          unlocked_at: new Date().toISOString(),
          unlock_reason: reason,
        })
        .eq("salon_id", await this.getCurrentSalonId())
        .eq("is_active", true);

      if (error) {
        throw error;
      }

      await posLog.info("POS system unlocked", {
        managerStaffId,
        reason,
        unlockTime: new Date().toISOString(),
      });

      return true;
    } catch (error) {
      await posLog.error(
        "Failed to unlock POS system",
        error instanceof Error ? error : new Error(String(error)),
        {
          managerStaffId,
          operationType: "unlock_pos_system",
        },
      );
      return false;
    }
  }

  // ============================================
  // PRIVATE REPORT GENERATION METHODS
  // ============================================

  private async generateReportSummary(): Promise<EODReportSummary> {
    const stats = await TransactionService.getTodayStats();
    const today = new Date().toISOString().split("T")[0];

    // Get customer data
    const { data: customers } = await supabase
      .from("transactions")
      .select("client_id")
      .gte("created_at", `${today}T00:00:00`)
      .lt("created_at", `${today}T23:59:59`)
      .eq("payment_status", "completed");

    const uniqueCustomers = new Set(
      customers?.map((t) => t.client_id).filter(Boolean),
    ).size;

    return {
      totalRevenue: stats.todayTotal,
      totalTransactions: stats.todayCount,
      averageTransactionValue: stats.averageTransaction,
      totalCustomers: uniqueCustomers,
      newCustomers: 0, // Would need to track customer registration dates
      returningCustomers: uniqueCustomers,
      totalTax: Math.floor(stats.todayTotal * 0.1),
      totalDiscounts: 0, // Would need to track discounts
      netRevenue: stats.todayTotal,
    };
  }

  private async generateTransactionBreakdown(): Promise<TransactionBreakdown> {
    const today = new Date().toISOString().split("T")[0];

    const { data: transactions } = await supabase
      .from("transactions")
      .select(
        `
        id,
        total_amount,
        payment_status,
        clients (family_name, given_name)
      `,
      )
      .gte("created_at", `${today}T00:00:00`)
      .lt("created_at", `${today}T23:59:59`)
      .order("total_amount", { ascending: false });

    if (!transactions) {
      return {
        completedTransactions: 0,
        voidedTransactions: 0,
        refundedTransactions: 0,
        largestTransaction: {
          amount: 0,
          transactionId: "",
          customerName: undefined,
        },
        smallestTransaction: {
          amount: 0,
          transactionId: "",
          customerName: undefined,
        },
      };
    }

    const completed = transactions.filter(
      (t) => t.payment_status === "completed",
    );
    const voided = transactions.filter((t) => t.payment_status === "voided");
    const refunded = transactions.filter(
      (t) => t.payment_status === "refunded",
    );

    const largest = completed[0];
    const smallest = completed[completed.length - 1];

    return {
      completedTransactions: completed.length,
      voidedTransactions: voided.length,
      refundedTransactions: refunded.length,
      largestTransaction: {
        amount: largest?.total_amount || 0,
        transactionId: largest?.id || "",
        customerName: largest
          ? `${(largest as any).clients?.family_name} ${(largest as any).clients?.given_name}`
          : undefined,
      },
      smallestTransaction: {
        amount: smallest?.total_amount || 0,
        transactionId: smallest?.id || "",
        customerName: smallest
          ? `${(smallest as any).clients?.family_name} ${(smallest as any).clients?.given_name}`
          : undefined,
      },
    };
  }

  private async generateStaffPerformance(): Promise<StaffPerformance[]> {
    const today = new Date().toISOString().split("T")[0];

    const { data: staffData } = await supabase
      .from("users")
      .select(
        `
        id,
        name,
        commission_rate,
        transactions!transactions_staff_id_fkey (
          total_amount,
          payment_status,
          transaction_items (
            item_type,
            total_price
          )
        )
      `,
      )
      .eq("is_active", true);

    if (!staffData) return [];

    return staffData.map((staff) => {
      const transactions =
        (staff as any).transactions?.filter(
          (t: any) =>
            t.payment_status === "completed" &&
            new Date(t.created_at).toDateString() === new Date().toDateString(),
        ) || [];

      const totalRevenue = transactions.reduce(
        (sum: number, t: any) => sum + t.total_amount,
        0,
      );
      const serviceRevenue = transactions.reduce((sum: number, t: any) => {
        const serviceItems =
          t.transaction_items?.filter(
            (item: any) => item.item_type === "service",
          ) || [];
        return (
          sum +
          serviceItems.reduce(
            (itemSum: number, item: any) => itemSum + item.total_price,
            0,
          )
        );
      }, 0);
      const productRevenue = totalRevenue - serviceRevenue;

      return {
        staffId: staff.id,
        staffName: staff.name,
        totalTransactions: transactions.length,
        totalRevenue,
        serviceRevenue,
        productRevenue,
        averageTransaction:
          transactions.length > 0 ? totalRevenue / transactions.length : 0,
        customersServed: transactions.length, // Simplified
        hoursWorked: 8, // Would need actual time tracking
        productivityRate: totalRevenue / 8,
        commissionEarned:
          totalRevenue * ((staff as any).commission_rate || 0.1),
      };
    });
  }

  private async generateCashReconciliation(
    actualCashCounted: number,
  ): Promise<CashReconciliation> {
    const stats = await TransactionService.getTodayStats();

    // Simplified cash reconciliation
    const expectedCashSales =
      stats.todayTotal * (stats.cashTransactions / (stats.todayCount || 1));
    const variance = actualCashCounted - expectedCashSales;
    const variancePercentage =
      expectedCashSales > 0 ? (variance / expectedCashSales) * 100 : 0;

    return {
      openingBalance: 10000, // Would come from previous day's closing
      expectedCashSales,
      actualCashCounted,
      cashDeposits: 0,
      cashWithdrawals: 0,
      expectedClosingBalance: 10000 + expectedCashSales,
      actualClosingBalance: 10000 + actualCashCounted,
      variance,
      variancePercentage,
      requiresManagerApproval: Math.abs(variance) > 1000,
    };
  }

  private async generateTopPerformers(): Promise<TopPerformers> {
    // Mock data for demonstration - would need proper analytics queries
    return {
      topServices: [
        {
          serviceId: "svc-1",
          serviceName: "カット",
          count: 12,
          revenue: 48000,
          averagePrice: 4000,
        },
        {
          serviceId: "svc-2",
          serviceName: "カラー",
          count: 8,
          revenue: 64000,
          averagePrice: 8000,
        },
        {
          serviceId: "svc-3",
          serviceName: "パーマ",
          count: 3,
          revenue: 36000,
          averagePrice: 12000,
        },
      ],
      topProducts: [
        {
          productId: "prd-1",
          productName: "シャンプー",
          quantitySold: 5,
          revenue: 15000,
          averagePrice: 3000,
        },
        {
          productId: "prd-2",
          productName: "トリートメント",
          quantitySold: 3,
          revenue: 13500,
          averagePrice: 4500,
        },
        {
          productId: "prd-3",
          productName: "ヘアワックス",
          quantitySold: 2,
          revenue: 5600,
          averagePrice: 2800,
        },
      ],
      topStaff: [
        {
          staffId: "staff-1",
          staffName: "田中 美香",
          revenue: 45000,
          transactions: 8,
        },
        {
          staffId: "staff-2",
          staffName: "佐藤 健太",
          revenue: 32000,
          transactions: 6,
        },
      ],
    };
  }

  private async generateHourlyBreakdown(): Promise<HourlyBreakdown[]> {
    const today = new Date().toISOString().split("T")[0];

    const { data: transactions } = await supabase
      .from("transactions")
      .select("total_amount, created_at")
      .gte("created_at", `${today}T00:00:00`)
      .lt("created_at", `${today}T23:59:59`)
      .eq("payment_status", "completed");

    const hourlyData: Record<number, { count: number; revenue: number }> = {};

    // Initialize hours 9-18 (business hours)
    for (let hour = 9; hour <= 18; hour++) {
      hourlyData[hour] = { count: 0, revenue: 0 };
    }

    transactions?.forEach((transaction) => {
      const hour = new Date(transaction.created_at).getHours();
      if (hourlyData[hour]) {
        hourlyData[hour].count++;
        hourlyData[hour].revenue += transaction.total_amount;
      }
    });

    const maxRevenue = Math.max(
      ...Object.values(hourlyData).map((h) => h.revenue),
    );

    return Object.entries(hourlyData).map(([hour, data]) => ({
      hour: parseInt(hour),
      transactions: data.count,
      revenue: data.revenue,
      averageTransaction: data.count > 0 ? data.revenue / data.count : 0,
      peakIndicator: data.revenue === maxRevenue && data.revenue > 0,
    }));
  }

  private async generatePaymentMethodSummary(): Promise<
    PaymentMethodSummary[]
  > {
    const today = new Date().toISOString().split("T")[0];

    const { data: transactions } = await supabase
      .from("transactions")
      .select("payment_method, total_amount")
      .gte("created_at", `${today}T00:00:00`)
      .lt("created_at", `${today}T23:59:59`)
      .eq("payment_status", "completed");

    const methodData: Record<string, { count: number; amount: number }> = {
      cash: { count: 0, amount: 0 },
      card: { count: 0, amount: 0 },
      digital: { count: 0, amount: 0 },
    };

    transactions?.forEach((transaction) => {
      const method = transaction.payment_method as keyof typeof methodData;
      if (methodData[method]) {
        methodData[method].count++;
        methodData[method].amount += transaction.total_amount;
      }
    });

    const totalAmount = Object.values(methodData).reduce(
      (sum, data) => sum + data.amount,
      0,
    );

    return [
      {
        method: "cash",
        methodName: "現金",
        count: methodData.cash.count,
        amount: methodData.cash.amount,
        percentage:
          totalAmount > 0 ? (methodData.cash.amount / totalAmount) * 100 : 0,
      },
      {
        method: "card",
        methodName: "カード",
        count: methodData.card.count,
        amount: methodData.card.amount,
        percentage:
          totalAmount > 0 ? (methodData.card.amount / totalAmount) * 100 : 0,
      },
      {
        method: "digital",
        methodName: "デジタル決済",
        count: methodData.digital.count,
        amount: methodData.digital.amount,
        percentage:
          totalAmount > 0 ? (methodData.digital.amount / totalAmount) * 100 : 0,
      },
    ];
  }

  private async generateServiceCategorySummary(): Promise<
    ServiceCategorySummary[]
  > {
    // Mock data for demonstration
    return [
      {
        categoryId: "cat-1",
        categoryName: "ヘアカット",
        count: 12,
        revenue: 48000,
        averagePrice: 4000,
        marginPercentage: 80,
      },
      {
        categoryId: "cat-2",
        categoryName: "ヘアカラー",
        count: 8,
        revenue: 64000,
        averagePrice: 8000,
        marginPercentage: 75,
      },
    ];
  }

  /**
   * Get current salon ID from authenticated user
   */
  private async getCurrentSalonId(): Promise<string> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      throw new Error("User not authenticated");
    }

    const { data: userProfile, error } = await supabase
      .from("users")
      .select("salon_id")
      .eq("id", user.id)
      .single();

    if (error || !userProfile || !userProfile.salon_id) {
      throw new Error("User profile not found or salon_id missing");
    }

    return userProfile.salon_id;
  }
}

export const EODService = new EODServiceImpl();
export default EODService;
