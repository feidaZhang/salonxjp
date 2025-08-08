/**
 * POS Transaction Service - CLEAN REBUILD
 *
 * BSM Scenarios Implemented:
 * - POS-001: Cash transaction processing
 * - POS-002: Service selection and pricing
 * - POS-003: Tax calculation (10% consumption tax)
 *
 * Cultural Compliance: お客様 terminology, Japanese keigo error messages
 * Type Safety: Zero 'any' types - strict TypeScript enforcement
 */

import {
  Transaction,
  TransactionItem,
  Customer,
  Service,
  ApiResponse,
  BusinessError,
  PaymentMethod,
} from "../types/CoreTypes";
import { culturalCompliance } from "../utils/culturalCompliance";
import { formatJSTDateTime } from "../utils/jstDateTime";

export class POSTransactionService {
  private readonly TAX_RATE = 0.1; // 10% Japanese consumption tax
  private readonly salonId: string;
  private readonly staffId: string;

  constructor(salonId: string, staffId: string) {
    this.salonId = salonId;
    this.staffId = staffId;
  }

  /**
   * BSM POS-001: Process cash transaction
   * Calculates total with 10% consumption tax
   * Validates Japanese business rules
   */
  async processCashTransaction(
    items: TransactionItem[],
    customerId: string | null,
    amountReceived: number,
  ): Promise<ApiResponse<Transaction>> {
    try {
      // Validate input parameters
      if (items.length === 0) {
        return this.createErrorResponse(
          "INVALID_TRANSACTION",
          "申し訳ございません、商品が選択されていません",
        );
      }

      if (amountReceived <= 0) {
        return this.createErrorResponse(
          "INVALID_PAYMENT",
          "申し訳ございません、お支払い金額が無効です",
        );
      }

      // Calculate totals using precise Japanese tax rules
      const subtotal = this.calculateSubtotal(items);
      const taxAmount = this.calculateTaxAmount(subtotal);
      const total = subtotal + taxAmount;

      // Validate sufficient payment
      if (amountReceived < total) {
        return this.createErrorResponse(
          "INSUFFICIENT_PAYMENT",
          `申し訳ございません、お支払い金額が不足しています。必要金額: ¥${total.toLocaleString()}`,
        );
      }

      // Create transaction record
      const transaction: Transaction = {
        id: this.generateTransactionId(),
        customerId,
        staffId: this.staffId,
        salonId: this.salonId,
        items: items.map((item) => ({
          ...item,
          totalPrice: this.calculateItemTotal(item),
        })),
        subtotal,
        taxAmount,
        total,
        paymentMethod: "cash" as PaymentMethod,
        status: "completed",
        processedAt: new Date(),
      };

      // In real implementation, this would save to Supabase
      // await this.saveTransaction(transaction);

      return {
        success: true,
        data: transaction,
        timestamp: new Date(),
      };
    } catch (error) {
      return this.createErrorResponse(
        "TRANSACTION_FAILED",
        "申し訳ございません、取引処理中にエラーが発生しました",
      );
    }
  }

  /**
   * BSM POS-002: Calculate service pricing
   * Handles Japanese salon service categories
   */
  createTransactionItem(
    service: Service,
    quantity: number = 1,
  ): TransactionItem {
    return {
      serviceId: service.id,
      serviceName: service.name,
      quantity,
      unitPrice: service.basePrice,
      taxRate: this.TAX_RATE,
      totalPrice: this.calculateServiceTotal(service.basePrice, quantity),
      staffId: this.staffId,
    };
  }

  /**
   * BSM POS-003: Japanese tax calculation
   * 10% consumption tax applied to subtotal
   */
  private calculateSubtotal(items: TransactionItem[]): number {
    return items.reduce((sum, item) => {
      return sum + item.unitPrice * item.quantity;
    }, 0);
  }

  private calculateTaxAmount(subtotal: number): number {
    // Round to nearest yen (standard Japanese practice)
    return Math.round(subtotal * this.TAX_RATE);
  }

  private calculateItemTotal(item: TransactionItem): number {
    const subtotal = item.unitPrice * item.quantity;
    const tax = Math.round(subtotal * this.TAX_RATE);
    return subtotal + tax;
  }

  private calculateServiceTotal(unitPrice: number, quantity: number): number {
    const subtotal = unitPrice * quantity;
    const tax = Math.round(subtotal * this.TAX_RATE);
    return subtotal + tax;
  }

  /**
   * Generate unique transaction ID using timestamp and salon context
   */
  private generateTransactionId(): string {
    const timestamp = Date.now().toString(36);
    const salonPrefix = this.salonId.slice(-4);
    return `TXN-${salonPrefix}-${timestamp}`;
  }

  /**
   * Create standardized error response with Japanese keigo
   */
  private createErrorResponse(
    code: string,
    userMessage: string,
  ): ApiResponse<never> {
    const error: BusinessError = {
      code,
      message: `POS Transaction Error: ${code}`,
      userMessage,
      context: {
        salonId: this.salonId,
        staffId: this.staffId,
        timestamp: formatJSTDateTime(new Date()),
      },
    };

    return {
      success: false,
      error,
      timestamp: new Date(),
    };
  }

  /**
   * Calculate change amount for cash transactions
   */
  calculateChange(total: number, amountReceived: number): number {
    return amountReceived - total;
  }

  /**
   * Format currency for Japanese display
   */
  formatCurrency(amount: number): string {
    return `¥${amount.toLocaleString("ja-JP")}`;
  }

  /**
   * Validate customer reference using cultural compliance
   */
  validateCustomerReference(customerId: string | null): boolean {
    if (!customerId) return true; // Walk-in customers allowed

    // In real implementation, would validate customer exists and belongs to salon
    return culturalCompliance.validateCustomerTerminology(
      `お客様 ${customerId}`,
    );
  }
}
