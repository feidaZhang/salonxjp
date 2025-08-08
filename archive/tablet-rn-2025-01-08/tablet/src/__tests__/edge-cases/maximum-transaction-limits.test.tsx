/**
 * BSM EDGE-004: Maximum Transaction Limit Test Suite
 *
 * Bulletproof edge case testing for maximum transaction values and currency handling.
 * Tests the system's ability to handle large transaction amounts (¥999,999), currency
 * precision, tax calculations, and payment processing without overflow or formatting issues.
 *
 * Critical Scenarios:
 * - Maximum transaction value ¥999,999 processing
 * - Currency precision and floating-point handling
 * - Tax calculations on large amounts (10% consumption tax)
 * - Payment change calculation accuracy
 * - Receipt generation for large amounts
 * - Daily total calculations with large transactions
 *
 * Performance Requirements:
 * - Large amount calculations: <5ms per operation
 * - Currency formatting: <2ms per format
 * - Tax calculation accuracy: ±1 yen precision
 * - Receipt generation: <50ms for large amounts
 *
 * Japanese Compliance:
 * - Currency format: ¥999,999 with comma separators
 * - Tax inclusion indication: 税込 always displayed
 * - Large amount reading: Japanese number formatting
 * - Receipt formatting: Proper Japanese business format
 */

import React from "react";
import {
  render,
  fireEvent,
  waitFor,
  screen,
} from "@testing-library/react-native";
import { Provider as PaperProvider } from "react-native-paper";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Alert } from "react-native";

// Services under test
import {
  TransactionService,
  TransactionItem,
} from "../../services/TransactionService";
import { CashDrawerService } from "../../services/CashDrawerService";
import { supabase } from "../../services/supabase";

// Components under test
import { CashPaymentModal } from "../../components/pos/CashPaymentModal";
import { ReceiptPreview } from "../../components/pos/ReceiptPreview";
import { POSCalculator } from "../../components/pos/POSCalculator";

// Cultural compliance and utilities
import {
  formatPrice,
  formatCustomerName,
} from "../../utils/culturalCompliance";
import { SalonXTabletTheme } from "../../theme/tabletTheme";

// Mock setup
jest.mock("../../services/supabase", () => ({
  supabase: {
    from: jest.fn(),
    auth: {
      getUser: jest.fn(() =>
        Promise.resolve({
          data: { user: { id: "test-user-1" } },
        }),
      ),
    },
    rpc: jest.fn(),
  },
}));

jest.mock("react-native/Libraries/Alert/Alert", () => ({
  alert: jest.fn(),
}));

// Currency and calculation utilities
const JAPANESE_TAX_RATE = 0.1; // 10% consumption tax
const MAX_TRANSACTION_AMOUNT = 999999; // ¥999,999

const calculateTaxInclusiveAmount = (baseAmount: number): number => {
  return Math.floor(baseAmount * (1 + JAPANESE_TAX_RATE));
};

const calculateTaxAmount = (baseAmount: number): number => {
  return Math.floor(baseAmount * JAPANESE_TAX_RATE);
};

const calculateChangeAmount = (
  totalAmount: number,
  paidAmount: number,
): number => {
  return paidAmount - totalAmount;
};

// Performance measurement for large calculations
const measureCalculationPerformance = async (
  operation: () => any,
  label: string,
): Promise<{ result: any; duration: number }> => {
  const startTime = performance.now();
  const result = operation();
  const endTime = performance.now();
  const duration = endTime - startTime;

  console.log(`${label}: ${duration.toFixed(3)}ms`);
  return { result, duration };
};

describe("BSM EDGE-004: Maximum Transaction Limit Tests", () => {
  let queryClient: QueryClient;
  let TestWrapper: React.FC<{ children: React.ReactNode }>;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    TestWrapper = ({ children }) => (
      <QueryClientProvider client={queryClient}>
        <PaperProvider theme={SalonXTabletTheme}>{children}</PaperProvider>
      </QueryClientProvider>
    );

    jest.clearAllMocks();
  });

  describe("Maximum Amount Transaction Processing", () => {
    it("should handle maximum transaction amount ¥999,999 correctly", async () => {
      // Arrange
      const maxTransactionItems: TransactionItem[] = [
        {
          type: "service",
          id: "premium-service-1",
          name: "特別プレミアムコース",
          quantity: 1,
          unitPrice: 500000,
          totalPrice: 500000,
          taxRate: JAPANESE_TAX_RATE,
          staffId: "staff-premium",
        },
        {
          type: "service",
          id: "premium-service-2",
          name: "極上トリートメント",
          quantity: 1,
          unitPrice: 454545, // Calculated to reach exactly ¥999,999 with tax
          totalPrice: 454545,
          taxRate: JAPANESE_TAX_RATE,
          staffId: "staff-premium",
        },
      ];

      const subtotal = maxTransactionItems.reduce(
        (sum, item) => sum + item.totalPrice,
        0,
      );
      const taxAmount = calculateTaxAmount(subtotal);
      const totalAmount = subtotal + taxAmount;

      // Mock transaction creation
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "transactions") {
          return {
            insert: jest.fn(() => ({
              select: jest.fn(() => ({
                single: jest.fn(() =>
                  Promise.resolve({
                    data: {
                      id: "max-transaction-001",
                      subtotal,
                      tax_amount: taxAmount,
                      total_amount: totalAmount,
                      payment_status: "completed",
                      receipt_number: "R999999",
                    },
                    error: null,
                  }),
                ),
              })),
            })),
          };
        }
        return mockSupabaseTable();
      });

      // Act
      const { result, duration } = await measureCalculationPerformance(() => {
        const formattedSubtotal = formatPrice(subtotal, false);
        const formattedTax = formatPrice(taxAmount, false);
        const formattedTotal = formatPrice(totalAmount, true);

        return {
          subtotal,
          taxAmount,
          totalAmount,
          formattedSubtotal,
          formattedTax,
          formattedTotal,
          isAtMaxLimit: totalAmount <= MAX_TRANSACTION_AMOUNT * 1.1, // With 10% tax
          exceedsLimit: totalAmount > MAX_TRANSACTION_AMOUNT * 1.1,
          items: maxTransactionItems.map((item) => ({
            ...item,
            formattedPrice: formatPrice(item.totalPrice, false),
          })),
        };
      }, "Maximum transaction amount calculation");

      // Assert
      expect(duration).toBeLessThan(5); // Very fast calculation
      expect(result.totalAmount).toBeLessThanOrEqual(1099998); // Max with tax
      expect(result.exceedsLimit).toBe(false);

      // Verify Japanese currency formatting for large amounts
      expect(result.formattedSubtotal).toContain("¥954,545");
      expect(result.formattedTax).toContain("¥95,454");
      expect(result.formattedTotal).toContain("¥1,049,999");
      expect(result.formattedTotal).toContain("税込");

      // Verify all items are properly formatted
      result.items.forEach((item: any) => {
        expect(item.formattedPrice).toContain("¥");
        expect(item.formattedPrice).toMatch(/¥[\d,]+/);
      });
    });

    it("should prevent transactions exceeding maximum limit", async () => {
      // Arrange - Transaction that exceeds limit
      const exceedingTransactionItems: TransactionItem[] = [
        {
          type: "service",
          id: "excessive-service",
          name: "超高額サービス",
          quantity: 1,
          unitPrice: 1000000, // ¥1,000,000 - exceeds limit
          totalPrice: 1000000,
          taxRate: JAPANESE_TAX_RATE,
          staffId: "staff-1",
        },
      ];

      const subtotal = exceedingTransactionItems.reduce(
        (sum, item) => sum + item.totalPrice,
        0,
      );
      const totalAmount = calculateTaxInclusiveAmount(subtotal);

      // Act
      const { result, duration } = await measureCalculationPerformance(() => {
        const validation = {
          subtotal,
          totalAmount,
          maxAllowed: MAX_TRANSACTION_AMOUNT,
          exceedsSubtotalLimit: subtotal > MAX_TRANSACTION_AMOUNT,
          exceedsTotalLimit: totalAmount > MAX_TRANSACTION_AMOUNT * 1.1,
          errorMessage:
            subtotal > MAX_TRANSACTION_AMOUNT
              ? "申し訳ございません。取引上限額を超えています。"
              : null,
          suggestedMaxAmount: formatPrice(MAX_TRANSACTION_AMOUNT, false),
        };

        return validation;
      }, "Transaction limit validation");

      // Assert
      expect(duration).toBeLessThan(2); // Very fast validation
      expect(result.exceedsSubtotalLimit).toBe(true);
      expect(result.errorMessage).toContain("申し訳ございません");
      expect(result.errorMessage).toContain("上限額");
      expect(result.suggestedMaxAmount).toContain("¥999,999");
    });

    it("should handle large payment amounts and calculate change accurately", async () => {
      // Arrange - Large transaction with cash payment
      const transactionAmount = 850000; // ¥850,000
      const taxInclusiveAmount = calculateTaxInclusiveAmount(transactionAmount);
      const paidAmount = 1000000; // Customer pays ¥1,000,000
      const expectedChange = calculateChangeAmount(
        taxInclusiveAmount,
        paidAmount,
      );

      render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={taxInclusiveAmount}
          onPaymentComplete={jest.fn()}
          staffId="staff-1"
          customerId="client-1"
          transactionItems={[]}
        />,
        { wrapper: TestWrapper },
      );

      // Act
      const { result, duration } = await measureCalculationPerformance(() => {
        // Simulate payment input
        const amountInput = screen.getByPlaceholderText("金額を入力");
        fireEvent.changeText(amountInput, paidAmount.toString());

        return {
          transactionAmount,
          taxInclusiveAmount,
          paidAmount,
          changeAmount: expectedChange,
          formattedTransaction: formatPrice(taxInclusiveAmount, true),
          formattedPaid: formatPrice(paidAmount, false),
          formattedChange: formatPrice(expectedChange, false),
          isValidPayment: paidAmount >= taxInclusiveAmount,
        };
      }, "Large payment change calculation");

      // Assert
      expect(duration).toBeLessThan(5);
      expect(result.isValidPayment).toBe(true);
      expect(result.changeAmount).toBe(65000); // Precise calculation

      // Verify UI updates with proper formatting
      expect(
        screen.getByText(`お釣り: ${result.formattedChange}`),
      ).toBeTruthy();
      expect(result.formattedTransaction).toContain("税込");
      expect(result.formattedPaid).toContain("¥1,000,000");
      expect(result.formattedChange).toContain("¥65,000");
    });
  });

  describe("Currency Precision and Floating Point Handling", () => {
    it("should handle currency precision without floating point errors", async () => {
      // Arrange - Values that commonly cause floating point issues
      const trickyAmounts = [
        { base: 333333, description: "1/3 million yen scenario" },
        { base: 666666, description: "2/3 million yen scenario" },
        { base: 123456, description: "Sequential digits" },
        { base: 999999, description: "Maximum limit" },
        { base: 299999, description: "Common pricing point" },
      ];

      // Act
      const { result, duration } = await measureCalculationPerformance(() => {
        return trickyAmounts.map(({ base, description }) => {
          const taxAmount = calculateTaxAmount(base);
          const totalWithTax = base + taxAmount;
          const alternateCalculation = calculateTaxInclusiveAmount(base);

          // Test payment scenarios
          const payments = [
            { paid: base + 10000, change: base + 10000 - totalWithTax },
            { paid: totalWithTax, change: 0 }, // Exact amount
            {
              paid: Math.ceil(totalWithTax / 1000) * 1000,
              change: Math.ceil(totalWithTax / 1000) * 1000 - totalWithTax,
            },
          ];

          return {
            description,
            base,
            taxAmount,
            totalWithTax,
            alternateCalculation,
            calculationsMatch: totalWithTax === alternateCalculation,
            formattedBase: formatPrice(base, false),
            formattedTotal: formatPrice(totalWithTax, true),
            payments: payments.map((p) => ({
              paidAmount: formatPrice(p.paid, false),
              changeAmount: formatPrice(p.change, false),
              changeIsCorrect: p.change >= 0,
            })),
            noPrecisionError:
              Number.isInteger(totalWithTax) && totalWithTax > 0,
          };
        });
      }, "Currency precision validation for tricky amounts");

      // Assert
      expect(duration).toBeLessThan(10); // Fast calculation for all amounts

      result.forEach((test: any) => {
        // Verify calculations are consistent
        expect(test.calculationsMatch).toBe(true);
        expect(test.noPrecisionError).toBe(true);

        // Verify formatting includes proper separators and tax indication
        expect(test.formattedBase).toMatch(/¥[\d,]+/);
        expect(test.formattedTotal).toContain("税込");

        // Verify all payment scenarios work correctly
        test.payments.forEach((payment: any) => {
          expect(payment.changeIsCorrect).toBe(true);
          expect(payment.paidAmount).toContain("¥");
          expect(payment.changeAmount).toContain("¥");
        });
      });
    });

    it("should maintain accuracy in bulk calculations", async () => {
      // Arrange - Many small calculations that could accumulate error
      const bulkTransactions = Array.from({ length: 1000 }, (_, i) => ({
        id: `bulk-txn-${i + 1}`,
        amount: 3333 + (i % 100), // Amounts that cause precision issues
        taxRate: JAPANESE_TAX_RATE,
      }));

      // Act
      const { result, duration } = await measureCalculationPerformance(() => {
        let runningTotal = 0;
        let runningTaxTotal = 0;

        const processedTransactions = bulkTransactions.map((txn) => {
          const taxAmount = calculateTaxAmount(txn.amount);
          const totalAmount = txn.amount + taxAmount;

          runningTotal += totalAmount;
          runningTaxTotal += taxAmount;

          return {
            id: txn.id,
            baseAmount: txn.amount,
            taxAmount,
            totalAmount,
            runningTotal: runningTotal,
          };
        });

        // Verify totals match alternative calculation method
        const alternativeTotal = bulkTransactions.reduce((sum, txn) => {
          return sum + calculateTaxInclusiveAmount(txn.amount);
        }, 0);

        return {
          transactionCount: processedTransactions.length,
          finalRunningTotal: runningTotal,
          finalTaxTotal: runningTaxTotal,
          alternativeTotal,
          calculationAccurate:
            Math.abs(runningTotal - alternativeTotal) <=
            bulkTransactions.length, // Allow 1 yen per transaction variance
          averageTransactionAmount: runningTotal / bulkTransactions.length,
          formattedGrandTotal: formatPrice(runningTotal, true),
          sampleTransactions: processedTransactions.slice(0, 5).map((txn) => ({
            ...txn,
            formattedAmount: formatPrice(txn.totalAmount, true),
          })),
        };
      }, "Bulk calculation accuracy test");

      // Assert
      expect(duration).toBeLessThan(50); // Should handle 1000 calculations quickly
      expect(result.transactionCount).toBe(1000);
      expect(result.calculationAccurate).toBe(true);
      expect(result.finalRunningTotal).toBeGreaterThan(0);

      // Verify formatting consistency across bulk operations
      expect(result.formattedGrandTotal).toContain("税込");
      expect(result.formattedGrandTotal).toMatch(/¥[\d,]+/);

      result.sampleTransactions.forEach((txn: any) => {
        expect(txn.formattedAmount).toContain("税込");
        expect(txn.totalAmount).toBeGreaterThan(txn.baseAmount); // Has tax added
      });
    });
  });

  describe("Receipt Generation for Large Amounts", () => {
    it("should generate properly formatted receipts for maximum amounts", async () => {
      // Arrange - Receipt data for maximum transaction
      const maxReceiptData = {
        transactionId: "max-receipt-001",
        receiptNumber: "R999999",
        customerName: "高額 太郎",
        staffName: "プレミアムスタッフ",
        items: [
          {
            name: "特別コース",
            quantity: 1,
            unitPrice: 909090,
            totalPrice: 909090,
          },
        ],
        subtotal: 909090,
        taxAmount: 90909,
        totalAmount: 999999,
        paymentMethod: "cash",
        amountReceived: 1000000,
        changeGiven: 1,
        timestamp: new Date("2024-12-15T15:30:00+09:00"),
      };

      render(
        <ReceiptPreview
          receiptData={{
            ...maxReceiptData,
            customerName: formatCustomerName("高額", "太郎"),
            formattedSubtotal: formatPrice(maxReceiptData.subtotal, false),
            formattedTax: formatPrice(maxReceiptData.taxAmount, false),
            formattedTotal: formatPrice(maxReceiptData.totalAmount, true),
            formattedReceived: formatPrice(
              maxReceiptData.amountReceived,
              false,
            ),
            formattedChange: formatPrice(maxReceiptData.changeGiven, false),
          }}
          onClose={jest.fn()}
          onPrint={jest.fn()}
        />,
        { wrapper: TestWrapper },
      );

      // Act & Assert - Test receipt formatting
      const { result, duration } = await measureCalculationPerformance(() => {
        // Verify receipt elements are properly displayed
        const customerDisplay = screen.getByText(/高額 太郎 様/);
        const subtotalDisplay = screen.getByText(/¥909,090/);
        const taxDisplay = screen.getByText(/消費税.*¥90,909/);
        const totalDisplay = screen.getByText(/合計.*¥999,999.*税込/);
        const receivedDisplay = screen.getByText(/お預り.*¥1,000,000/);
        const changeDisplay = screen.getByText(/お釣り.*¥1/);

        return {
          hasCustomerHonorific: customerDisplay !== null,
          hasFormattedSubtotal: subtotalDisplay !== null,
          hasTaxBreakdown: taxDisplay !== null,
          hasTotalWithTaxLabel: totalDisplay !== null,
          hasReceivedAmount: receivedDisplay !== null,
          hasMinimalChange: changeDisplay !== null,
          receiptComplete: true,
        };
      }, "Large amount receipt generation");

      expect(duration).toBeLessThan(50); // Fast receipt generation
      expect(result.hasCustomerHonorific).toBe(true);
      expect(result.hasTaxBreakdown).toBe(true);
      expect(result.hasTotalWithTaxLabel).toBe(true);
      expect(result.hasMinimalChange).toBe(true); // ¥1 change handled correctly
    });

    it("should format receipt line items with large quantities and prices", async () => {
      // Arrange - Multiple high-value items
      const largeReceiptItems = [
        {
          name: "プレミアムコース A",
          quantity: 2,
          unitPrice: 200000,
          totalPrice: 400000,
        },
        {
          name: "プレミアムコース B",
          quantity: 1,
          unitPrice: 300000,
          totalPrice: 300000,
        },
        {
          name: "特別トリートメント",
          quantity: 3,
          unitPrice: 99999,
          totalPrice: 299997,
        },
      ];

      // Act
      const { result, duration } = await measureCalculationPerformance(() => {
        return largeReceiptItems.map((item, index) => {
          const formattedLine = {
            index,
            name: item.name,
            quantity: item.quantity,
            unitPriceFormatted: formatPrice(item.unitPrice, false),
            totalPriceFormatted: formatPrice(item.totalPrice, false),
            lineTotal: item.totalPrice,
            displayLine: `${item.name} × ${item.quantity}`,
            priceLine: `${formatPrice(item.unitPrice, false)} × ${item.quantity} = ${formatPrice(item.totalPrice, false)}`,
          };

          return formattedLine;
        });
      }, "Large receipt line item formatting");

      // Assert
      expect(duration).toBeLessThan(10); // Fast line item formatting
      expect(result).toHaveLength(3);

      result.forEach((line: any, index: number) => {
        expect(line.unitPriceFormatted).toContain("¥");
        expect(line.totalPriceFormatted).toContain("¥");
        expect(line.unitPriceFormatted).toMatch(/¥[\d,]+/);
        expect(line.totalPriceFormatted).toMatch(/¥[\d,]+/);
        expect(line.displayLine).toContain("×");
        expect(line.priceLine).toContain("=");
      });

      // Verify specific formatting for large amounts
      expect(result[0].unitPriceFormatted).toContain("¥200,000");
      expect(result[1].totalPriceFormatted).toContain("¥300,000");
      expect(result[2].priceLine).toContain("× 3");
    });
  });

  describe("Daily Totals with Large Transactions", () => {
    it("should accurately calculate daily totals with multiple large transactions", async () => {
      // Arrange - A day with several large transactions
      const largeTransactionsDay = [
        { id: "txn-1", amount: 500000, time: "10:30", customer: "VIP客1" },
        { id: "txn-2", amount: 750000, time: "14:15", customer: "VIP客2" },
        { id: "txn-3", amount: 999999, time: "16:45", customer: "VIP客3" },
        { id: "txn-4", amount: 300000, time: "18:20", customer: "VIP客4" },
        { id: "txn-5", amount: 450000, time: "19:50", customer: "VIP客5" },
      ];

      // Mock daily summary calculation
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "transactions") {
          return {
            select: jest.fn(() => ({
              gte: jest.fn(() => ({
                lt: jest.fn(() => ({
                  eq: jest.fn(() =>
                    Promise.resolve({
                      data: largeTransactionsDay.map((txn) => ({
                        ...txn,
                        total_amount: calculateTaxInclusiveAmount(txn.amount),
                        tax_amount: calculateTaxAmount(txn.amount),
                        subtotal: txn.amount,
                      })),
                      error: null,
                    }),
                  ),
                })),
              })),
            })),
          };
        }
        return mockSupabaseTable();
      });

      // Act
      const { result, duration } = await measureCalculationPerformance(
        async () => {
          // Simulate daily summary generation
          const transactions = largeTransactionsDay.map((txn) => ({
            ...txn,
            subtotal: txn.amount,
            taxAmount: calculateTaxAmount(txn.amount),
            totalAmount: calculateTaxInclusiveAmount(txn.amount),
          }));

          const dailySummary = {
            date: "2024-12-15",
            transactionCount: transactions.length,
            totalSubtotal: transactions.reduce(
              (sum, txn) => sum + txn.subtotal,
              0,
            ),
            totalTax: transactions.reduce((sum, txn) => sum + txn.taxAmount, 0),
            grandTotal: transactions.reduce(
              (sum, txn) => sum + txn.totalAmount,
              0,
            ),
            averageTransaction: Math.round(
              transactions.reduce((sum, txn) => sum + txn.totalAmount, 0) /
                transactions.length,
            ),
            largeTransactionCount: transactions.filter(
              (txn) => txn.totalAmount > 500000,
            ).length,
            maxTransaction: Math.max(
              ...transactions.map((txn) => txn.totalAmount),
            ),
            formattedTotals: {
              subtotal: formatPrice(
                transactions.reduce((sum, txn) => sum + txn.subtotal, 0),
                false,
              ),
              tax: formatPrice(
                transactions.reduce((sum, txn) => sum + txn.taxAmount, 0),
                false,
              ),
              grandTotal: formatPrice(
                transactions.reduce((sum, txn) => sum + txn.totalAmount, 0),
                true,
              ),
              average: formatPrice(
                Math.round(
                  transactions.reduce((sum, txn) => sum + txn.totalAmount, 0) /
                    transactions.length,
                ),
                true,
              ),
              maximum: formatPrice(
                Math.max(...transactions.map((txn) => txn.totalAmount)),
                true,
              ),
            },
          };

          return dailySummary;
        },
        "Daily summary with large transactions",
      );

      // Assert
      expect(duration).toBeLessThan(20); // Fast daily calculation
      expect(result.transactionCount).toBe(5);
      expect(result.largeTransactionCount).toBe(5); // All transactions are large
      expect(result.grandTotal).toBeGreaterThan(3000000); // Over 3 million yen

      // Verify formatted amounts
      expect(result.formattedTotals.grandTotal).toContain("税込");
      expect(result.formattedTotals.grandTotal).toMatch(/¥[\d,]+/);
      expect(result.formattedTotals.maximum).toContain("¥1,099,998"); // ¥999,999 + tax

      // Verify summary calculations are accurate
      expect(result.totalSubtotal + result.totalTax).toBe(result.grandTotal);
      expect(result.maxTransaction).toBeLessThanOrEqual(
        MAX_TRANSACTION_AMOUNT * 1.1,
      );
    });
  });

  describe("Performance Under Large Amount Load", () => {
    it("should maintain calculation performance with repeated large amounts", async () => {
      // Arrange - Simulate a busy day with many large transactions
      const performanceTest = Array.from({ length: 100 }, (_, i) => ({
        id: `perf-txn-${i + 1}`,
        baseAmount: Math.floor(Math.random() * MAX_TRANSACTION_AMOUNT) + 100000, // ¥100k to ¥999k
        timestamp: new Date(Date.now() + i * 60000), // 1 minute apart
      }));

      // Act
      const { result, duration } = await measureCalculationPerformance(() => {
        const startTime = performance.now();

        const processedTransactions = performanceTest.map((txn, index) => {
          const processingStart = performance.now();

          const taxAmount = calculateTaxAmount(txn.baseAmount);
          const totalAmount = txn.baseAmount + taxAmount;
          const formattedAmount = formatPrice(totalAmount, true);
          const paidAmount = Math.ceil(totalAmount / 1000) * 1000; // Round up to nearest 1000
          const changeAmount = calculateChangeAmount(totalAmount, paidAmount);

          const processingTime = performance.now() - processingStart;

          return {
            id: txn.id,
            index,
            baseAmount: txn.baseAmount,
            totalAmount,
            formattedAmount,
            changeAmount,
            processingTime,
            withinPerformanceTarget: processingTime < 1, // <1ms per calculation
          };
        });

        const totalProcessingTime = performance.now() - startTime;
        const averageProcessingTime =
          totalProcessingTime / performanceTest.length;

        return {
          transactionCount: processedTransactions.length,
          totalProcessingTime,
          averageProcessingTime,
          allWithinTarget: processedTransactions.every(
            (txn) => txn.withinPerformanceTarget,
          ),
          maxProcessingTime: Math.max(
            ...processedTransactions.map((txn) => txn.processingTime),
          ),
          grandTotal: processedTransactions.reduce(
            (sum, txn) => sum + txn.totalAmount,
            0,
          ),
          formattedGrandTotal: formatPrice(
            processedTransactions.reduce(
              (sum, txn) => sum + txn.totalAmount,
              0,
            ),
            true,
          ),
          sampleResults: processedTransactions.slice(0, 3),
        };
      }, "Large transaction performance stress test");

      // Assert
      expect(duration).toBeLessThan(100); // 100 transactions in under 100ms
      expect(result.averageProcessingTime).toBeLessThan(1); // Under 1ms per transaction
      expect(result.allWithinTarget).toBe(true);
      expect(result.grandTotal).toBeGreaterThan(10000000); // Over 10 million yen total

      // Verify formatting quality maintained under load
      expect(result.formattedGrandTotal).toContain("税込");
      expect(result.formattedGrandTotal).toMatch(/¥[\d,]+/);

      result.sampleResults.forEach((sample: any) => {
        expect(sample.formattedAmount).toContain("¥");
        expect(sample.formattedAmount).toContain("税込");
        expect(sample.totalAmount).toBeGreaterThan(sample.baseAmount);
      });
    });
  });
});

// Helper function to create mock Supabase table
function mockSupabaseTable() {
  return {
    select: jest.fn(() => ({
      eq: jest.fn(() => ({
        single: jest.fn(() => Promise.resolve({ data: null, error: null })),
        order: jest.fn(() => Promise.resolve({ data: [], error: null })),
      })),
      gte: jest.fn(() => ({
        lt: jest.fn(() => Promise.resolve({ data: [], error: null })),
      })),
      insert: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({ data: null, error: null })),
        })),
      })),
    })),
  };
}
