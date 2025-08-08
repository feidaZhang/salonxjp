/**
 * POS Optimized Calculations for Tablet Performance
 * Optimized for <100ms calculation performance with caching and memoization
 * Specifically designed for Japanese salon operations with 10% consumption tax
 */

import { POSPerformanceOptimizer } from "./posPerformanceMonitor";
import { posCacheManager } from "./posCacheManager";

export interface TaxCalculation {
  subtotal: number;
  taxAmount: number;
  total: number;
  taxRate: number;
  currency: string;
}

export interface DiscountCalculation {
  originalAmount: number;
  discountPercentage: number;
  discountAmount: number;
  finalAmount: number;
}

export interface CartCalculation {
  subtotal: number;
  totalDiscount: number;
  taxableAmount: number;
  taxAmount: number;
  grandTotal: number;
  itemCount: number;
  itemBreakdown: Array<{
    id: string;
    name: string;
    unitPrice: number;
    quantity: number;
    discount?: number;
    lineTotal: number;
  }>;
}

/**
 * Japanese Consumption Tax Calculator (10% rate)
 * Optimized for instant calculations with result caching
 */
export class JapaneseConsumptionTaxCalculator {
  private static readonly TAX_RATE = 0.1; // 10% consumption tax
  private static readonly CACHE_PREFIX = "tax_calc_";
  private static memoizedResults = new Map<string, TaxCalculation>();

  /**
   * Calculate Japanese consumption tax with caching
   */
  static calculateTax(subtotal: number): TaxCalculation {
    return POSPerformanceOptimizer.optimizeCalculation(() => {
      const cacheKey = `${JapaneseConsumptionTaxCalculator.CACHE_PREFIX}${subtotal}`;

      // Check memory cache first
      const cached =
        JapaneseConsumptionTaxCalculator.memoizedResults.get(cacheKey);
      if (cached) {
        return cached;
      }

      // Calculate tax (rounded to nearest yen)
      const taxAmount = Math.floor(
        subtotal * JapaneseConsumptionTaxCalculator.TAX_RATE,
      );
      const total = subtotal + taxAmount;

      const result: TaxCalculation = {
        subtotal,
        taxAmount,
        total,
        taxRate: JapaneseConsumptionTaxCalculator.TAX_RATE,
        currency: "JPY",
      };

      // Cache result (memory cache for frequently used calculations)
      JapaneseConsumptionTaxCalculator.memoizedResults.set(cacheKey, result);

      // Limit cache size to prevent memory growth
      if (JapaneseConsumptionTaxCalculator.memoizedResults.size > 500) {
        const firstKey = JapaneseConsumptionTaxCalculator.memoizedResults
          .keys()
          .next().value;
        JapaneseConsumptionTaxCalculator.memoizedResults.delete(firstKey);
      }

      return result;
    }, "japanese_tax");
  }

  /**
   * Clear calculation cache
   */
  static clearCache(): void {
    JapaneseConsumptionTaxCalculator.memoizedResults.clear();
  }
}

/**
 * Discount Calculator with percentage and fixed amount support
 */
export class DiscountCalculator {
  private static memoizedDiscounts = new Map<string, DiscountCalculation>();

  /**
   * Calculate percentage discount
   */
  static calculatePercentageDiscount(
    originalAmount: number,
    discountPercentage: number,
  ): DiscountCalculation {
    return POSPerformanceOptimizer.optimizeCalculation(() => {
      const cacheKey = `disc_pct_${originalAmount}_${discountPercentage}`;

      const cached = DiscountCalculator.memoizedDiscounts.get(cacheKey);
      if (cached) {
        return cached;
      }

      // Ensure discount percentage is within bounds
      const validPercentage = Math.max(0, Math.min(100, discountPercentage));

      // Calculate discount amount (rounded to nearest yen)
      const discountAmount = Math.floor(
        originalAmount * (validPercentage / 100),
      );
      const finalAmount = originalAmount - discountAmount;

      const result: DiscountCalculation = {
        originalAmount,
        discountPercentage: validPercentage,
        discountAmount,
        finalAmount,
      };

      // Cache result
      DiscountCalculator.memoizedDiscounts.set(cacheKey, result);

      // Limit cache size
      if (DiscountCalculator.memoizedDiscounts.size > 300) {
        const firstKey = DiscountCalculator.memoizedDiscounts
          .keys()
          .next().value;
        DiscountCalculator.memoizedDiscounts.delete(firstKey);
      }

      return result;
    }, "percentage_discount");
  }

  /**
   * Calculate fixed amount discount
   */
  static calculateFixedDiscount(
    originalAmount: number,
    discountAmount: number,
  ): DiscountCalculation {
    return POSPerformanceOptimizer.optimizeCalculation(() => {
      // Ensure discount doesn't exceed original amount
      const validDiscountAmount = Math.max(
        0,
        Math.min(originalAmount, discountAmount),
      );
      const finalAmount = originalAmount - validDiscountAmount;
      const discountPercentage =
        originalAmount > 0 ? (validDiscountAmount / originalAmount) * 100 : 0;

      return {
        originalAmount,
        discountPercentage,
        discountAmount: validDiscountAmount,
        finalAmount,
      };
    }, "fixed_discount");
  }

  /**
   * Clear discount cache
   */
  static clearCache(): void {
    DiscountCalculator.memoizedDiscounts.clear();
  }
}

/**
 * Optimized Cart Calculator for POS Operations
 * Handles complex cart calculations with multiple items, discounts, and taxes
 */
export class CartCalculator {
  private static calculationCache = new Map<string, CartCalculation>();

  /**
   * Calculate complete cart totals with all discounts and taxes
   */
  static calculateCart(
    items: Array<{
      id: string;
      name: string;
      unitPrice: number;
      quantity: number;
      discountPercentage?: number;
      discountAmount?: number;
    }>,
  ): CartCalculation {
    return POSPerformanceOptimizer.optimizeCalculation(() => {
      // Create cache key from items hash
      const cacheKey = CartCalculator.generateCacheKey(items);

      const cached = CartCalculator.calculationCache.get(cacheKey);
      if (cached) {
        return cached;
      }

      let subtotal = 0;
      let totalDiscount = 0;
      const itemBreakdown: CartCalculation["itemBreakdown"] = [];

      // Calculate each line item
      for (const item of items) {
        const lineSubtotal = item.unitPrice * item.quantity;
        let lineDiscount = 0;

        // Apply discounts
        if (item.discountPercentage && item.discountPercentage > 0) {
          const discountCalc = DiscountCalculator.calculatePercentageDiscount(
            lineSubtotal,
            item.discountPercentage,
          );
          lineDiscount = discountCalc.discountAmount;
        } else if (item.discountAmount && item.discountAmount > 0) {
          const discountCalc = DiscountCalculator.calculateFixedDiscount(
            lineSubtotal,
            item.discountAmount,
          );
          lineDiscount = discountCalc.discountAmount;
        }

        const lineTotal = lineSubtotal - lineDiscount;

        itemBreakdown.push({
          id: item.id,
          name: item.name,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          discount: lineDiscount > 0 ? lineDiscount : undefined,
          lineTotal,
        });

        subtotal += lineSubtotal;
        totalDiscount += lineDiscount;
      }

      // Calculate tax on discounted amount
      const taxableAmount = subtotal - totalDiscount;
      const taxCalculation =
        JapaneseConsumptionTaxCalculator.calculateTax(taxableAmount);

      const result: CartCalculation = {
        subtotal,
        totalDiscount,
        taxableAmount,
        taxAmount: taxCalculation.taxAmount,
        grandTotal: taxCalculation.total,
        itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
        itemBreakdown,
      };

      // Cache result
      CartCalculator.calculationCache.set(cacheKey, result);

      // Limit cache size to prevent memory growth
      if (CartCalculator.calculationCache.size > 200) {
        const firstKey = CartCalculator.calculationCache.keys().next().value;
        CartCalculator.calculationCache.delete(firstKey);
      }

      return result;
    }, "cart_calculation");
  }

  /**
   * Generate cache key for cart items
   */
  private static generateCacheKey(items: any[]): string {
    const itemsString = items
      .map(
        (item) =>
          `${item.id}:${item.unitPrice}:${item.quantity}:${item.discountPercentage || 0}:${item.discountAmount || 0}`,
      )
      .join("|");

    // Simple hash function for cache key
    let hash = 0;
    for (let i = 0; i < itemsString.length; i++) {
      const char = itemsString.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }

    return `cart_${hash.toString(36)}`;
  }

  /**
   * Clear cart calculation cache
   */
  static clearCache(): void {
    CartCalculator.calculationCache.clear();
  }
}

/**
 * Payment Calculation Utilities
 * Optimized for various payment methods and change calculations
 */
export class PaymentCalculator {
  /**
   * Calculate change for cash payment
   */
  static calculateChange(
    totalAmount: number,
    paidAmount: number,
  ): {
    change: number;
    overpaid: boolean;
    shortfall: number;
  } {
    return POSPerformanceOptimizer.optimizeCalculation(() => {
      const change = paidAmount - totalAmount;

      return {
        change: Math.max(0, change),
        overpaid: change > 0,
        shortfall: change < 0 ? Math.abs(change) : 0,
      };
    }, "change_calculation");
  }

  /**
   * Split payment calculation across multiple payment methods
   */
  static calculateSplitPayment(
    totalAmount: number,
    payments: Array<{
      method: "cash" | "card" | "qr" | "other";
      amount: number;
    }>,
  ): {
    totalPaid: number;
    remaining: number;
    isFullyPaid: boolean;
    payments: Array<{
      method: string;
      amount: number;
      percentage: number;
    }>;
  } {
    return POSPerformanceOptimizer.optimizeCalculation(() => {
      const totalPaid = payments.reduce(
        (sum, payment) => sum + payment.amount,
        0,
      );
      const remaining = Math.max(0, totalAmount - totalPaid);

      const paymentsWithPercentage = payments.map((payment) => ({
        method: payment.method,
        amount: payment.amount,
        percentage: totalPaid > 0 ? (payment.amount / totalPaid) * 100 : 0,
      }));

      return {
        totalPaid,
        remaining,
        isFullyPaid: remaining === 0,
        payments: paymentsWithPercentage,
      };
    }, "split_payment");
  }
}

/**
 * Performance Utilities for Calculation Optimization
 */
export class CalculationPerformanceUtils {
  /**
   * Clear all calculation caches to free memory
   */
  static clearAllCaches(): void {
    JapaneseConsumptionTaxCalculator.clearCache();
    DiscountCalculator.clearCache();
    CartCalculator.clearCache();

    console.log("All POS calculation caches cleared for memory optimization");
  }

  /**
   * Warm up calculation caches with common values
   */
  static warmUpCaches(): void {
    POSPerformanceOptimizer.optimizeCalculation(() => {
      // Pre-calculate common tax amounts
      const commonAmounts = [1000, 2000, 3000, 5000, 8000, 10000, 15000, 20000];
      commonAmounts.forEach((amount) => {
        JapaneseConsumptionTaxCalculator.calculateTax(amount);
      });

      // Pre-calculate common discounts
      const commonDiscounts = [5, 10, 15, 20, 25];
      commonAmounts.forEach((amount) => {
        commonDiscounts.forEach((discount) => {
          DiscountCalculator.calculatePercentageDiscount(amount, discount);
        });
      });

      console.log("POS calculation caches warmed up with common values");
    }, "cache_warmup");
  }

  /**
   * Get calculation performance statistics
   */
  static getPerformanceStats(): {
    taxCacheSize: number;
    discountCacheSize: number;
    cartCacheSize: number;
    totalCacheSize: number;
  } {
    return {
      taxCacheSize: JapaneseConsumptionTaxCalculator["memoizedResults"].size,
      discountCacheSize: DiscountCalculator["memoizedDiscounts"].size,
      cartCacheSize: CartCalculator["calculationCache"].size,
      totalCacheSize:
        JapaneseConsumptionTaxCalculator["memoizedResults"].size +
        DiscountCalculator["memoizedDiscounts"].size +
        CartCalculator["calculationCache"].size,
    };
  }
}

/**
 * Japanese Currency Formatter for POS Display
 */
export class JapaneseCurrencyFormatter {
  /**
   * Format amount as Japanese Yen with proper formatting
   */
  static formatYen(amount: number): string {
    return POSPerformanceOptimizer.optimizeCalculation(() => {
      return `¥${amount.toLocaleString("ja-JP")}`;
    }, "currency_format");
  }

  /**
   * Format tax-inclusive amount with notation
   */
  static formatTaxInclusive(amount: number): string {
    return POSPerformanceOptimizer.optimizeCalculation(() => {
      return `¥${amount.toLocaleString("ja-JP")}（税込）`;
    }, "tax_inclusive_format");
  }

  /**
   * Format amount breakdown for receipts
   */
  static formatBreakdown(
    subtotal: number,
    discount: number,
    tax: number,
    total: number,
  ): {
    subtotal: string;
    discount: string;
    tax: string;
    total: string;
  } {
    return POSPerformanceOptimizer.optimizeCalculation(
      () => ({
        subtotal: `小計: ${JapaneseCurrencyFormatter.formatYen(subtotal)}`,
        discount:
          discount > 0
            ? `割引: -${JapaneseCurrencyFormatter.formatYen(discount)}`
            : "",
        tax: `消費税: ${JapaneseCurrencyFormatter.formatYen(tax)}`,
        total: `合計: ${JapaneseCurrencyFormatter.formatTaxInclusive(total)}`,
      }),
      "breakdown_format",
    );
  }
}

// Export all calculators and utilities
export {
  JapaneseConsumptionTaxCalculator,
  DiscountCalculator,
  CartCalculator,
  PaymentCalculator,
  CalculationPerformanceUtils,
  JapaneseCurrencyFormatter,
};
