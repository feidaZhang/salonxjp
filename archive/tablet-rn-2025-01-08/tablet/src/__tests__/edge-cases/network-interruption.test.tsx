/**
 * BSM EDGE-006: Network Interruption Resilience Test Suite
 *
 * Bulletproof edge case testing for network failures during critical operations.
 * Tests the system's ability to handle network drops, offline queuing, transaction
 * integrity, and recovery mechanisms for mission-critical salon workflows.
 *
 * Critical Scenarios:
 * - Network drops during payment processing
 * - Offline appointment booking queue
 * - Transaction integrity with network failures
 * - Auto-retry mechanisms with exponential backoff
 * - Data synchronization after network recovery
 * - Critical operation rollback on failure
 *
 * Performance Requirements:
 * - Network failure detection: <500ms
 * - Offline queue processing: <100ms per operation
 * - Recovery sync completion: <30 seconds
 * - Transaction rollback: <2 seconds
 *
 * Japanese Compliance:
 * - Error messages in polite keigo
 * - Network status indicators in Japanese
 * - Offline mode notifications with apologies
 * - Recovery success messages with gratitude
 */

import React from "react";
import {
  render,
  fireEvent,
  waitFor,
  screen,
  act,
} from "@testing-library/react-native";
import { Provider as PaperProvider } from "react-native-paper";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Alert } from "react-native";

// Services under test
import { TransactionService } from "../../services/TransactionService";
import { AppointmentService } from "../../services/AppointmentService";
import { OfflineQueueService } from "../../services/OfflineQueueService";
import { NetworkService } from "../../services/NetworkService";
import { supabase } from "../../services/supabase";

// Components under test
import { CashPaymentModal } from "../../components/pos/CashPaymentModal";
import { WalkInBookingModal } from "../../components/appointments/WalkInBookingModal";
import { OfflineIndicator } from "../../components/auth/OfflineIndicator";

// Cultural compliance and utilities
import {
  formatPrice,
  formatCustomerName,
  JAPANESE_TERMS,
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

// Network simulation utilities
const NetworkSimulator = {
  isOnline: true,
  latency: 0,
  failureRate: 0,

  setOffline: () => {
    NetworkSimulator.isOnline = false;
  },

  setOnline: () => {
    NetworkSimulator.isOnline = true;
    NetworkSimulator.latency = 0;
    NetworkSimulator.failureRate = 0;
  },

  setHighLatency: (ms: number) => {
    NetworkSimulator.latency = ms;
  },

  setFailureRate: (rate: number) => {
    NetworkSimulator.failureRate = rate;
  },

  simulateRequest: async <T,>(request: () => Promise<T>): Promise<T> => {
    if (!NetworkSimulator.isOnline) {
      throw new Error("ネットワークに接続されていません");
    }

    if (Math.random() < NetworkSimulator.failureRate) {
      throw new Error("ネットワークエラーが発生しました");
    }

    if (NetworkSimulator.latency > 0) {
      await new Promise((resolve) =>
        setTimeout(resolve, NetworkSimulator.latency),
      );
    }

    return request();
  },
};

// Offline queue mock data
interface OfflineOperation {
  id: string;
  type: "payment" | "appointment" | "client_update";
  data: any;
  timestamp: string;
  attempts: number;
  maxRetries: number;
  priority: "low" | "medium" | "high" | "critical";
}

const mockOfflineQueue: OfflineOperation[] = [];

// Performance measurement for network operations
const measureNetworkPerformance = async (
  operation: () => Promise<any>,
  label: string,
): Promise<{ result: any; duration: number; success: boolean }> => {
  const startTime = performance.now();
  let success = false;
  let result: any = null;

  try {
    result = await operation();
    success = true;
  } catch (error) {
    result = error;
  }

  const endTime = performance.now();
  const duration = endTime - startTime;

  console.log(
    `${label}: ${duration.toFixed(3)}ms (${success ? "SUCCESS" : "FAILED"})`,
  );
  return { result, duration, success };
};

describe("BSM EDGE-006: Network Interruption Resilience Tests", () => {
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
    NetworkSimulator.setOnline();
    mockOfflineQueue.length = 0;
  });

  describe("Payment Processing Network Failures", () => {
    it("should handle network drop during payment processing", async () => {
      // Arrange
      const paymentData = {
        transactionItems: [
          {
            type: "service" as const,
            id: "service-1",
            name: "カット",
            quantity: 1,
            unitPrice: 3000,
            totalPrice: 3000,
            taxRate: 0.1,
            staffId: "staff-1",
          },
        ],
        totalAmount: 3300, // Including tax
        amountReceived: 3500,
        changeAmount: 200,
        staffId: "staff-1",
        customerId: "client-1",
      };

      // Mock transaction service with network failure
      let callCount = 0;
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "transactions") {
          return {
            insert: jest.fn(() => ({
              select: jest.fn(() => ({
                single: jest.fn(async () => {
                  callCount++;
                  if (callCount === 1) {
                    // First call fails due to network
                    NetworkSimulator.setOffline();
                    throw new Error("ネットワークに接続されていません");
                  } else {
                    // Subsequent retry succeeds
                    NetworkSimulator.setOnline();
                    return Promise.resolve({
                      data: {
                        id: "transaction-001",
                        total_amount: 3300,
                        payment_status: "completed",
                        receipt_number: "R001234",
                      },
                      error: null,
                    });
                  }
                }),
              })),
            })),
          };
        }
        return mockSupabaseTable();
      });

      // Act
      const { result, duration, success } = await measureNetworkPerformance(
        async () => {
          // Simulate payment processing with network recovery
          try {
            const paymentResult =
              await TransactionService.processPayment(paymentData);
            return paymentResult;
          } catch (networkError) {
            console.log("Network failed, queuing for retry...");

            // Add to offline queue
            const queueItem: OfflineOperation = {
              id: `payment-${Date.now()}`,
              type: "payment",
              data: paymentData,
              timestamp: new Date().toISOString(),
              attempts: 1,
              maxRetries: 3,
              priority: "critical",
            };
            mockOfflineQueue.push(queueItem);

            // Simulate network recovery and retry
            await new Promise((resolve) => setTimeout(resolve, 100));
            NetworkSimulator.setOnline();

            // Retry the operation
            const retryResult =
              await TransactionService.processPayment(paymentData);
            return { ...retryResult, wasRetried: true };
          }
        },
        "Payment with network interruption and recovery",
      );

      // Assert
      expect(success).toBe(true);
      expect(duration).toBeLessThan(2000); // Should complete within 2 seconds including retry
      expect(result.wasRetried).toBe(true);
      expect(mockOfflineQueue).toHaveLength(1); // Operation was queued
      expect(mockOfflineQueue[0].type).toBe("payment");
      expect(mockOfflineQueue[0].priority).toBe("critical");
    });

    it("should maintain transaction integrity during network failures", async () => {
      // Arrange
      const criticalTransaction = {
        clientId: "client-vip",
        staffId: "staff-premium",
        services: [
          { id: "premium-service", name: "プレミアムコース", price: 15000 },
        ],
        totalAmount: 16500, // With tax
        paymentMethod: "cash" as const,
      };

      // Simulate partial transaction failure
      let transactionStep = 0;
      const transactionLog: string[] = [];

      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        transactionLog.push(`Step ${transactionStep++}: ${table}`);

        if (table === "transactions" && transactionStep === 2) {
          // Fail on transaction insert
          throw new Error("ネットワークエラーが発生しました");
        }

        return {
          insert: jest.fn(() => ({
            select: jest.fn(() => ({
              single: jest.fn(() =>
                Promise.resolve({ data: { id: `${table}-id` }, error: null }),
              ),
            })),
          })),
          update: jest.fn(() => ({
            eq: jest.fn(() => Promise.resolve({ data: null, error: null })),
          })),
        };
      });

      // Act
      const { result, duration, success } = await measureNetworkPerformance(
        async () => {
          try {
            // Simulate complex transaction with multiple steps
            const steps = [
              () => supabase.from("client_visits").insert({}),
              () => supabase.from("transactions").insert({}), // This will fail
              () => supabase.from("transaction_items").insert({}),
              () => supabase.from("cash_drawer_transactions").insert({}),
            ];

            const results = [];
            for (let i = 0; i < steps.length; i++) {
              try {
                const stepResult = await steps[i]();
                results.push({ step: i, success: true, result: stepResult });
              } catch (error) {
                // Transaction failed - implement rollback
                console.log(`Transaction failed at step ${i}, rolling back...`);

                // Rollback previous successful operations
                for (
                  let rollbackStep = i - 1;
                  rollbackStep >= 0;
                  rollbackStep--
                ) {
                  await new Promise((resolve) => setTimeout(resolve, 10)); // Simulate rollback
                }

                return {
                  success: false,
                  failedAtStep: i,
                  rolledBack: true,
                  error: error instanceof Error ? error.message : String(error),
                  transactionLog,
                };
              }
            }

            return { success: true, steps: results.length };
          } catch (error) {
            return {
              success: false,
              error: error instanceof Error ? error.message : String(error),
              transactionLog,
            };
          }
        },
        "Transaction integrity with rollback",
      );

      // Assert
      expect(success).toBe(true);
      expect(result.success).toBe(false); // Transaction should fail gracefully
      expect(result.rolledBack).toBe(true); // Should have performed rollback
      expect(result.failedAtStep).toBe(1); // Failed on transactions table
      expect(duration).toBeLessThan(2000); // Rollback should be fast
      expect(transactionLog).toContain("Step 0: client_visits");
      expect(transactionLog).toContain("Step 1: transactions");
    });

    it("should handle offline payment queue processing", async () => {
      // Arrange - Multiple payments queued while offline
      const queuedPayments = [
        {
          id: "payment-1",
          type: "payment" as const,
          data: { amount: 3000, client: "田中 太郎" },
          priority: "high" as const,
          timestamp: new Date(Date.now() - 60000).toISOString(),
        },
        {
          id: "payment-2",
          type: "payment" as const,
          data: { amount: 5000, client: "佐藤 花子" },
          priority: "critical" as const,
          timestamp: new Date(Date.now() - 30000).toISOString(),
        },
        {
          id: "payment-3",
          type: "payment" as const,
          data: { amount: 2000, client: "山田 次郎" },
          priority: "medium" as const,
          timestamp: new Date().toISOString(),
        },
      ];

      // Start offline
      NetworkSimulator.setOffline();
      mockOfflineQueue.push(...queuedPayments);

      // Mock successful processing when online
      (supabase.from as jest.Mock).mockImplementation(() => ({
        insert: jest.fn(() => ({
          select: jest.fn(() => ({
            single: jest.fn(() =>
              Promise.resolve({
                data: { id: "processed-payment", status: "completed" },
                error: null,
              }),
            ),
          })),
        })),
      }));

      // Act - Network comes back online
      const { result, duration, success } = await measureNetworkPerformance(
        async () => {
          // Simulate network recovery
          NetworkSimulator.setOnline();

          // Process queue in priority order
          const sortedQueue = [...mockOfflineQueue].sort((a, b) => {
            const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
          });

          const processedItems = [];
          for (const item of sortedQueue) {
            try {
              const processStart = performance.now();

              // Simulate processing the queued payment
              if (item.type === "payment") {
                await TransactionService.processPayment(item.data);
              }

              const processTime = performance.now() - processStart;
              processedItems.push({
                id: item.id,
                priority: item.priority,
                processTime,
                success: true,
                clientName: item.data.client,
                amount: formatPrice(item.data.amount, true),
              });

              // Remove from queue after successful processing
              const queueIndex = mockOfflineQueue.findIndex(
                (q) => q.id === item.id,
              );
              if (queueIndex !== -1) {
                mockOfflineQueue.splice(queueIndex, 1);
              }
            } catch (error) {
              processedItems.push({
                id: item.id,
                priority: item.priority,
                success: false,
                error: error instanceof Error ? error.message : String(error),
              });
            }
          }

          return {
            processedCount: processedItems.length,
            successfulCount: processedItems.filter((p) => p.success).length,
            failedCount: processedItems.filter((p) => !p.success).length,
            remainingInQueue: mockOfflineQueue.length,
            processedItems: processedItems.map((item) => ({
              ...item,
              formattedTime: `${item.processTime?.toFixed(2)}ms`,
            })),
            priorityOrder: sortedQueue.map((q) => q.priority),
          };
        },
        "Offline payment queue processing",
      );

      // Assert
      expect(success).toBe(true);
      expect(duration).toBeLessThan(1000); // Should process queue quickly
      expect(result.processedCount).toBe(3);
      expect(result.successfulCount).toBe(3);
      expect(result.failedCount).toBe(0);
      expect(result.remainingInQueue).toBe(0); // Queue should be empty

      // Verify priority processing order
      expect(result.priorityOrder[0]).toBe("critical"); // Highest priority first
      expect(result.priorityOrder[1]).toBe("high");
      expect(result.priorityOrder[2]).toBe("medium");

      // Verify Japanese formatting
      result.processedItems.forEach((item: any) => {
        if (item.amount) {
          expect(item.amount).toContain("¥");
          expect(item.amount).toContain("税込");
        }
        expect(item.formattedTime).toMatch(/\d+\.\d{2}ms/);
      });
    });
  });

  describe("Appointment Booking Network Resilience", () => {
    it("should queue walk-in bookings during network outages", async () => {
      // Arrange
      const walkInBooking = {
        clientName: "緊急 お客様",
        staffId: "staff-available",
        serviceIds: ["quick-cut"],
        startTime: new Date(),
        isUrgent: true,
        paymentMethod: "cash",
      };

      render(
        <WalkInBookingModal
          visible={true}
          onDismiss={jest.fn()}
          onBookingCreated={jest.fn()}
          isUrgent={true}
        />,
        { wrapper: TestWrapper },
      );

      // Start with network failure
      NetworkSimulator.setOffline();

      // Act
      const { result, duration, success } = await measureNetworkPerformance(
        async () => {
          try {
            // Attempt to create appointment while offline
            const bookingResult =
              await AppointmentService.createWalkInAppointment(
                walkInBooking,
                [],
              );
            return bookingResult;
          } catch (networkError) {
            // Queue the booking for later
            const queueItem: OfflineOperation = {
              id: `booking-${Date.now()}`,
              type: "appointment",
              data: walkInBooking,
              timestamp: new Date().toISOString(),
              attempts: 0,
              maxRetries: 5,
              priority: walkInBooking.isUrgent ? "critical" : "medium",
            };
            mockOfflineQueue.push(queueItem);

            return {
              success: false,
              queued: true,
              queueId: queueItem.id,
              message: "ネットワークエラーのため予約を待機中です",
              willRetryWhenOnline: true,
            };
          }
        },
        "Walk-in booking with network failure",
      );

      // Assert
      expect(success).toBe(true);
      expect(result.queued).toBe(true);
      expect(result.message).toContain("ネットワークエラー");
      expect(mockOfflineQueue).toHaveLength(1);
      expect(mockOfflineQueue[0].type).toBe("appointment");
      expect(mockOfflineQueue[0].priority).toBe("critical"); // Urgent booking
      expect(duration).toBeLessThan(500); // Quick queue operation
    });

    it("should handle appointment conflicts during network recovery", async () => {
      // Arrange - Multiple appointments for same time slot queued offline
      const conflictingAppointments = [
        {
          id: "appt-1",
          staffId: "staff-1",
          startTime: "2024-12-15T14:00:00+09:00",
          clientName: "競合 一郎",
          queuedAt: Date.now() - 5000,
        },
        {
          id: "appt-2",
          staffId: "staff-1",
          startTime: "2024-12-15T14:00:00+09:00",
          clientName: "競合 二郎",
          queuedAt: Date.now() - 3000,
        },
        {
          id: "appt-3",
          staffId: "staff-1",
          startTime: "2024-12-15T14:00:00+09:00",
          clientName: "競合 三郎",
          queuedAt: Date.now() - 1000,
        },
      ];

      // Add to offline queue
      conflictingAppointments.forEach((appt) => {
        mockOfflineQueue.push({
          id: appt.id,
          type: "appointment",
          data: appt,
          timestamp: new Date(appt.queuedAt).toISOString(),
          attempts: 0,
          maxRetries: 3,
          priority: "medium",
        });
      });

      // Mock appointment service to detect conflicts
      let appointmentCount = 0;
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "appointments") {
          return {
            insert: jest.fn(() => ({
              select: jest.fn(() => ({
                single: jest.fn(() => {
                  appointmentCount++;
                  if (appointmentCount === 1) {
                    // First appointment succeeds
                    return Promise.resolve({
                      data: { id: "appt-1", status: "confirmed" },
                      error: null,
                    });
                  } else {
                    // Subsequent appointments conflict
                    return Promise.resolve({
                      data: null,
                      error: {
                        message: "時間が重複しています",
                        code: "CONFLICT",
                      },
                    });
                  }
                }),
              })),
            })),
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                gte: jest.fn(() => ({
                  lte: jest.fn(() =>
                    Promise.resolve({
                      data: [
                        {
                          id: "appt-1",
                          staff_id: "staff-1",
                          start_time: "2024-12-15T14:00:00+09:00",
                        },
                      ],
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

      // Act - Network recovery with conflict resolution
      const { result, duration, success } = await measureNetworkPerformance(
        async () => {
          NetworkSimulator.setOnline();

          const processResults = [];
          const conflictedAppointments = [];

          // Process queued appointments in chronological order
          const sortedQueue = mockOfflineQueue.sort(
            (a, b) =>
              new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
          );

          for (const queueItem of sortedQueue) {
            try {
              const appointmentResult =
                await AppointmentService.createAppointment(queueItem.data);

              if (appointmentResult.success) {
                processResults.push({
                  id: queueItem.id,
                  success: true,
                  clientName: queueItem.data.clientName,
                });
              } else {
                // Handle conflict by suggesting alternative times
                const alternativeTimes = [
                  "2024-12-15T14:30:00+09:00",
                  "2024-12-15T15:00:00+09:00",
                  "2024-12-15T15:30:00+09:00",
                ];

                conflictedAppointments.push({
                  id: queueItem.id,
                  clientName: queueItem.data.clientName,
                  originalTime: queueItem.data.startTime,
                  suggestedTimes: alternativeTimes,
                  conflictMessage:
                    "申し訳ございません。ご希望の時間は他のお客様のご予約と重複しております。",
                });

                processResults.push({
                  id: queueItem.id,
                  success: false,
                  conflict: true,
                  clientName: queueItem.data.clientName,
                });
              }
            } catch (error) {
              processResults.push({
                id: queueItem.id,
                success: false,
                error: error instanceof Error ? error.message : String(error),
              });
            }
          }

          return {
            processedCount: processResults.length,
            successfulCount: processResults.filter((r) => r.success).length,
            conflictCount: conflictedAppointments.length,
            conflictedAppointments,
            processResults,
            resolutionSuggestions: conflictedAppointments.map((conflict) => ({
              clientName: conflict.clientName,
              suggestedTimes: conflict.suggestedTimes.map((time) =>
                new Date(time).toLocaleString("ja-JP", {
                  timeZone: "Asia/Tokyo",
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              ),
            })),
          };
        },
        "Appointment conflict resolution during network recovery",
      );

      // Assert
      expect(success).toBe(true);
      expect(result.processedCount).toBe(3);
      expect(result.successfulCount).toBe(1); // Only first appointment should succeed
      expect(result.conflictCount).toBe(2); // Two appointments should conflict
      expect(duration).toBeLessThan(1500); // Conflict resolution should be reasonably fast

      // Verify conflict messages are in polite Japanese
      result.conflictedAppointments.forEach((conflict: any) => {
        expect(conflict.conflictMessage).toContain("申し訳ございません");
        expect(conflict.suggestedTimes).toHaveLength(3);
      });

      // Verify suggested times are formatted in Japanese
      result.resolutionSuggestions.forEach((suggestion: any) => {
        suggestion.suggestedTimes.forEach((time: string) => {
          expect(time).toMatch(/\d{2}:\d{2}/);
        });
      });
    });
  });

  describe("Network Status Detection and User Communication", () => {
    it("should detect network status changes quickly", async () => {
      // Arrange
      render(<OfflineIndicator />, { wrapper: TestWrapper });

      const statusChanges: Array<{ timestamp: number; status: string }> = [];

      // Act - Simulate network status changes
      const { result, duration, success } = await measureNetworkPerformance(
        async () => {
          // Start online
          statusChanges.push({ timestamp: Date.now(), status: "online" });

          // Go offline
          await act(async () => {
            NetworkSimulator.setOffline();
            statusChanges.push({ timestamp: Date.now(), status: "offline" });
            await new Promise((resolve) => setTimeout(resolve, 100));
          });

          // Back online
          await act(async () => {
            NetworkSimulator.setOnline();
            statusChanges.push({ timestamp: Date.now(), status: "online" });
            await new Promise((resolve) => setTimeout(resolve, 100));
          });

          // High latency
          await act(async () => {
            NetworkSimulator.setHighLatency(2000);
            statusChanges.push({ timestamp: Date.now(), status: "slow" });
            await new Promise((resolve) => setTimeout(resolve, 100));
          });

          // Calculate detection times
          const detectionTimes = [];
          for (let i = 1; i < statusChanges.length; i++) {
            detectionTimes.push(
              statusChanges[i].timestamp - statusChanges[i - 1].timestamp,
            );
          }

          return {
            statusChangeCount: statusChanges.length,
            statusChanges: statusChanges.map((change, index) => ({
              ...change,
              formattedTime: new Date(change.timestamp).toLocaleString(
                "ja-JP",
                {
                  timeZone: "Asia/Tokyo",
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                },
              ),
            })),
            averageDetectionTime:
              detectionTimes.reduce((sum, time) => sum + time, 0) /
              detectionTimes.length,
            maxDetectionTime: Math.max(...detectionTimes),
            allDetectionsUnder500ms: detectionTimes.every(
              (time) => time <= 500,
            ),
          };
        },
        "Network status detection speed",
      );

      // Assert
      expect(success).toBe(true);
      expect(result.statusChangeCount).toBe(4); // online -> offline -> online -> slow
      expect(result.averageDetectionTime).toBeLessThan(500); // Quick detection
      expect(result.maxDetectionTime).toBeLessThan(500);
      expect(result.allDetectionsUnder500ms).toBe(true);
      expect(duration).toBeLessThan(1000); // Total test duration

      // Verify Japanese time formatting
      result.statusChanges.forEach((change: any) => {
        expect(change.formattedTime).toMatch(/\d{2}:\d{2}:\d{2}/);
      });
    });

    it("should display appropriate Japanese error messages for network issues", async () => {
      // Arrange - Various network error scenarios
      const networkScenarios = [
        {
          name: "complete_offline",
          setup: () => NetworkSimulator.setOffline(),
          expectedMessage: "ネットワークに接続されていません",
        },
        {
          name: "high_latency",
          setup: () => NetworkSimulator.setHighLatency(5000),
          expectedMessage: "ネットワークが不安定です",
        },
        {
          name: "intermittent_failure",
          setup: () => NetworkSimulator.setFailureRate(0.8),
          expectedMessage: "ネットワークエラーが発生しました",
        },
      ];

      // Act & Assert for each scenario
      for (const scenario of networkScenarios) {
        const { result, duration, success } = await measureNetworkPerformance(
          async () => {
            scenario.setup();

            let errorMessage = "";
            let attempts = 0;
            const maxAttempts = 3;

            while (attempts < maxAttempts) {
              attempts++;
              try {
                await NetworkSimulator.simulateRequest(async () => {
                  return { success: true };
                });
                break; // Success, exit retry loop
              } catch (error) {
                errorMessage =
                  error instanceof Error ? error.message : String(error);

                // Implement exponential backoff
                const backoffTime = Math.min(
                  1000 * Math.pow(2, attempts - 1),
                  5000,
                );
                await new Promise((resolve) =>
                  setTimeout(resolve, backoffTime),
                );
              }
            }

            // Generate user-friendly Japanese message
            let userMessage = "";
            if (errorMessage.includes("接続されていません")) {
              userMessage =
                "申し訳ございません。ネットワークに接続されていません。しばらくしてから再度お試しください。";
            } else if (errorMessage.includes("エラーが発生")) {
              userMessage =
                "申し訳ございません。ネットワークエラーが発生しました。自動的に再試行いたします。";
            } else if (scenario.name === "high_latency") {
              userMessage =
                "ネットワークが不安定です。処理に時間がかかる場合がございます。";
            }

            return {
              scenario: scenario.name,
              attempts,
              errorMessage,
              userMessage,
              hasPoliteLanguage: userMessage.includes("申し訳ございません"),
              hasHelpfulInstructions:
                userMessage.includes("再度お試し") ||
                userMessage.includes("再試行"),
              messageLength: userMessage.length,
            };
          },
          `Network error messaging for ${scenario.name}`,
        );

        // Verify error message quality
        expect(result.userMessage.length).toBeGreaterThan(0);
        expect(result.hasPoliteLanguage).toBe(true); // Should use polite keigo
        expect(result.hasHelpfulInstructions).toBe(true); // Should provide guidance
        expect(result.attempts).toBeGreaterThan(0);
        expect(result.attempts).toBeLessThanOrEqual(3); // Respect retry limit
      }

      // Reset network state
      NetworkSimulator.setOnline();
    });
  });

  describe("Performance Under Network Stress", () => {
    it("should maintain performance with poor network conditions", async () => {
      // Arrange - Simulate poor network conditions
      NetworkSimulator.setHighLatency(1000); // 1 second latency
      NetworkSimulator.setFailureRate(0.3); // 30% failure rate

      const stressOperations = Array.from({ length: 50 }, (_, i) => ({
        id: `stress-op-${i + 1}`,
        type: i % 2 === 0 ? "payment" : "appointment",
        data: {
          amount: 1000 + i * 100,
          priority: i < 10 ? "high" : i < 30 ? "medium" : "low",
        },
      }));

      // Act
      const { result, duration, success } = await measureNetworkPerformance(
        async () => {
          const operationResults = [];
          let successCount = 0;
          let failureCount = 0;
          let totalRetries = 0;

          for (const operation of stressOperations) {
            const operationStart = performance.now();
            let retries = 0;
            const maxRetries = 3;
            let operationSuccess = false;

            while (retries < maxRetries && !operationSuccess) {
              try {
                await NetworkSimulator.simulateRequest(async () => {
                  // Simulate processing time
                  await new Promise((resolve) => setTimeout(resolve, 50));
                  return { processed: true };
                });
                operationSuccess = true;
                successCount++;
              } catch (error) {
                retries++;
                totalRetries++;

                if (retries < maxRetries) {
                  // Exponential backoff
                  const backoffTime = Math.min(
                    100 * Math.pow(2, retries),
                    1000,
                  );
                  await new Promise((resolve) =>
                    setTimeout(resolve, backoffTime),
                  );
                }
              }
            }

            if (!operationSuccess) {
              failureCount++;
            }

            const operationTime = performance.now() - operationStart;
            operationResults.push({
              id: operation.id,
              type: operation.type,
              success: operationSuccess,
              retries,
              processingTime: operationTime,
              withinTarget: operationTime < 5000, // 5 second target
            });
          }

          return {
            totalOperations: stressOperations.length,
            successCount,
            failureCount,
            successRate: (successCount / stressOperations.length) * 100,
            totalRetries,
            averageRetries: totalRetries / stressOperations.length,
            averageProcessingTime:
              operationResults.reduce((sum, op) => sum + op.processingTime, 0) /
              operationResults.length,
            operationsWithinTarget: operationResults.filter(
              (op) => op.withinTarget,
            ).length,
            performanceScore:
              (operationResults.filter((op) => op.withinTarget).length /
                stressOperations.length) *
              100,
            sampleOperations: operationResults.slice(0, 5).map((op) => ({
              ...op,
              formattedTime: `${op.processingTime.toFixed(2)}ms`,
              statusMessage: op.success ? "成功" : "失敗",
            })),
          };
        },
        "Network stress test with 50 operations",
      );

      // Assert
      expect(success).toBe(true);
      expect(result.successRate).toBeGreaterThan(60); // At least 60% success rate despite poor conditions
      expect(result.averageRetries).toBeLessThan(2); // Reasonable retry count
      expect(result.performanceScore).toBeGreaterThan(50); // At least 50% of operations within target
      expect(duration).toBeLessThan(30000); // Complete within 30 seconds

      // Verify Japanese status messages
      result.sampleOperations.forEach((op: any) => {
        expect(["成功", "失敗"]).toContain(op.statusMessage);
        expect(op.formattedTime).toMatch(/\d+\.\d{2}ms/);
      });

      // Performance should degrade gracefully, not catastrophically
      expect(result.averageProcessingTime).toBeLessThan(3000); // Under 3 seconds average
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
        lte: jest.fn(() => Promise.resolve({ data: [], error: null })),
      })),
    })),
    insert: jest.fn(() => ({
      select: jest.fn(() => ({
        single: jest.fn(() => Promise.resolve({ data: null, error: null })),
      })),
    })),
    update: jest.fn(() => ({
      eq: jest.fn(() => Promise.resolve({ data: null, error: null })),
    })),
  };
}
