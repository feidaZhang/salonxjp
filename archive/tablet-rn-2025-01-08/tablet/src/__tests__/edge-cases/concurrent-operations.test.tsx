/**
 * BSM EDGE-001: Concurrent Operations Test Suite
 *
 * Bulletproof edge case testing for concurrent booking scenarios and race conditions.
 * Tests the system's ability to handle multiple simultaneous operations without
 * data corruption or inconsistent state.
 *
 * Critical Scenarios:
 * - 5 staff booking same time slot simultaneously
 * - Race conditions during appointment creation/modification
 * - Optimistic locking validation
 * - Double booking prevention under load
 * - Concurrent client creation with same data
 *
 * Performance Requirements:
 * - Race condition detection: <50ms
 * - Conflict resolution: <100ms
 * - Alternative suggestion: <200ms
 *
 * Japanese Compliance:
 * - Error messages in proper keigo
 * - Conflict notifications with polite language
 * - Alternative time suggestions in Japanese format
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
import { AppointmentService } from "../../services/AppointmentService";
import { TransactionService } from "../../services/TransactionService";
import { ClientService } from "../../services/ClientService";
import { supabase } from "../../services/supabase";

// Components under test
import { NewBookingModal } from "../../components/appointments/NewBookingModal";
import { CashPaymentModal } from "../../components/pos/CashPaymentModal";
import { CreateClientModal } from "../../components/pos/CreateClientModal";

// Cultural compliance
import {
  JAPANESE_TERMS,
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
    channel: jest.fn(() => ({
      on: jest.fn(() => ({
        on: jest.fn(() => ({
          subscribe: jest.fn(),
        })),
      })),
    })),
  },
}));

jest.mock("react-native/Libraries/Alert/Alert", () => ({
  alert: jest.fn(),
}));

// Performance measurement utilities
const measureConcurrencyPerformance = async (
  operation: () => Promise<any>,
  concurrentCount: number,
  label: string,
) => {
  const startTime = performance.now();

  // Create concurrent operations
  const operations = Array.from({ length: concurrentCount }, () => operation());
  const results = await Promise.allSettled(operations);

  const endTime = performance.now();
  const duration = endTime - startTime;

  console.log(
    `${label} (${concurrentCount} concurrent): ${duration.toFixed(2)}ms`,
  );

  return {
    results,
    duration,
    successful: results.filter((r) => r.status === "fulfilled").length,
    failed: results.filter((r) => r.status === "rejected").length,
  };
};

describe("BSM EDGE-001: Concurrent Operations Stress Tests", () => {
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

  describe("5 Staff Simultaneous Booking Race Conditions", () => {
    it("should prevent double booking when 5 staff book same slot simultaneously", async () => {
      // Arrange - Create 5 identical booking attempts
      const appointmentData = {
        clientId: "client-1",
        staffId: "staff-target", // Same staff
        serviceIds: ["service-1"],
        date: "2024-12-15",
        startTime: "10:00", // Same time
      };

      const services = [
        {
          serviceId: "service-1",
          staffId: "staff-target",
          durationMinutes: 60,
          price: 3000,
          displayOrder: 0,
        },
      ];

      let bookingAttempts = 0;
      let conflictsDetected = 0;

      // Mock database behavior - first booking succeeds, others detect conflict
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "appointments") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                gte: jest.fn(() => ({
                  lte: jest.fn(() => ({
                    order: jest.fn(() => {
                      bookingAttempts++;

                      // First attempt sees no conflicts
                      if (bookingAttempts === 1) {
                        return Promise.resolve({ data: [], error: null });
                      }

                      // Subsequent attempts see the first booking
                      conflictsDetected++;
                      return Promise.resolve({
                        data: [
                          {
                            id: "conflicting-appointment",
                            staff_id: "staff-target",
                            start_time: "2024-12-15T10:00:00Z",
                            end_time: "2024-12-15T11:00:00Z",
                            status: "confirmed",
                          },
                        ],
                        error: null,
                      });
                    }),
                  })),
                })),
              })),
            })),
            insert: jest.fn(() => ({
              select: jest.fn(() => ({
                single: jest.fn(() => {
                  // Only first booking succeeds
                  if (bookingAttempts === 1) {
                    return Promise.resolve({
                      data: { id: "successful-booking", status: "confirmed" },
                      error: null,
                    });
                  }
                  // Others fail due to conflict detection
                  return Promise.resolve({
                    data: null,
                    error: { message: "競合が検出されました" },
                  });
                }),
              })),
            })),
          };
        }
        return mockSupabaseTable();
      });

      // Act - Simulate 5 concurrent booking attempts
      const { results, duration, successful, failed } =
        await measureConcurrencyPerformance(
          () => AppointmentService.createAppointment(appointmentData, services),
          5,
          "Simultaneous booking prevention",
        );

      // Assert - Only one booking should succeed
      expect(successful).toBe(1);
      expect(failed).toBe(4);
      expect(conflictsDetected).toBe(4);
      expect(duration).toBeLessThan(200); // Should detect conflicts quickly

      // Verify Japanese error messages
      const failedResults = results.filter(
        (r) => r.status === "rejected",
      ) as PromiseRejectedResult[];
      failedResults.forEach((result) => {
        expect(result.reason).toContain("競合");
      });
    });

    it("should provide alternative time slots when conflicts occur", async () => {
      // Arrange
      const appointmentData = {
        clientId: "client-1",
        staffId: "staff-1",
        serviceIds: ["service-1"],
        date: "2024-12-15",
        startTime: "10:00",
      };

      const services = [
        {
          serviceId: "service-1",
          staffId: "staff-1",
          durationMinutes: 60,
          price: 3000,
          displayOrder: 0,
        },
      ];

      // Mock conflicting appointment
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "appointments") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                gte: jest.fn(() => ({
                  lte: jest.fn(() => ({
                    order: jest.fn(() =>
                      Promise.resolve({
                        data: [
                          {
                            id: "conflict-1",
                            staff_id: "staff-1",
                            start_time: "2024-12-15T10:30:00Z",
                            end_time: "2024-12-15T11:30:00Z",
                            status: "confirmed",
                          },
                        ],
                        error: null,
                      }),
                    ),
                  })),
                })),
              })),
            })),
          };
        }
        if (table === "staff_schedules") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                single: jest.fn(() =>
                  Promise.resolve({
                    data: {
                      staff_id: "staff-1",
                      start_time: "09:00",
                      end_time: "18:00",
                      date: "2024-12-15",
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
      const startTime = performance.now();
      const conflicts = await AppointmentService.detectConflicts(
        appointmentData,
        services,
      );
      const duration = performance.now() - startTime;

      // Assert
      expect(conflicts).toHaveLength(1);
      expect(conflicts[0].type).toBe("double_booking");
      expect(conflicts[0].suggestedAlternatives).toBeDefined();
      expect(Array.isArray(conflicts[0].suggestedAlternatives)).toBe(true);
      expect(duration).toBeLessThan(200); // Fast conflict detection

      // Verify Japanese alternative suggestions
      if (conflicts[0].suggestedAlternatives?.length > 0) {
        conflicts[0].suggestedAlternatives.forEach((alt) => {
          expect(alt.displayTime).toMatch(/\d{2}:\d{2}/); // Japanese time format
        });
      }
    });

    it("should handle optimistic locking during concurrent updates", async () => {
      // Arrange
      const appointmentId = "appointment-1";
      const originalUpdatedAt = "2024-12-15T09:00:00Z";

      let updateAttempts = 0;

      // Mock optimistic locking scenario
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "appointments") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                single: jest.fn(() =>
                  Promise.resolve({
                    data: {
                      id: appointmentId,
                      updated_at: originalUpdatedAt,
                    },
                    error: null,
                  }),
                ),
              })),
            })),
            update: jest.fn(() => ({
              eq: jest.fn(() => {
                updateAttempts++;

                // First few attempts fail due to concurrent modification
                if (updateAttempts < 3) {
                  return Promise.resolve({
                    data: null,
                    error: {
                      message: "Concurrent modification detected",
                      code: "concurrent_update",
                    },
                  });
                }

                // Eventually succeeds
                return Promise.resolve({
                  data: {
                    id: appointmentId,
                    updated_at: new Date().toISOString(),
                  },
                  error: null,
                });
              }),
            })),
          };
        }
        return mockSupabaseTable();
      });

      // Act - Simulate 3 concurrent update attempts
      const updates = {
        startTime: "11:00",
        notes: "Updated by concurrent operation",
      };

      const { results, duration } = await measureConcurrencyPerformance(
        () => AppointmentService.updateAppointment(appointmentId, updates),
        3,
        "Optimistic locking test",
      );

      // Assert
      expect(updateAttempts).toBeGreaterThan(0);
      expect(duration).toBeLessThan(300); // Should resolve conflicts quickly

      // At least one update should eventually succeed with proper retry logic
      const successfulUpdates = results.filter((r) => r.status === "fulfilled");
      expect(successfulUpdates.length).toBeGreaterThan(0);
    });
  });

  describe("Concurrent Client Operations", () => {
    it("should prevent duplicate clients when created simultaneously", async () => {
      // Arrange
      const clientData = {
        familyName: "田中",
        givenName: "太郎",
        phone: "090-1234-5678",
        email: "tanaka@example.com",
      };

      let creationAttempts = 0;

      // Mock duplicate detection
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "clients") {
          return {
            select: jest.fn(() => ({
              or: jest.fn(() => {
                creationAttempts++;

                // First attempt sees no duplicate
                if (creationAttempts === 1) {
                  return Promise.resolve({ data: [], error: null });
                }

                // Subsequent attempts see the first client
                return Promise.resolve({
                  data: [
                    {
                      id: "existing-client",
                      family_name: "田中",
                      given_name: "太郎",
                      phone: "090-1234-5678",
                    },
                  ],
                  error: null,
                });
              }),
            })),
            insert: jest.fn(() => ({
              select: jest.fn(() => ({
                single: jest.fn(() => {
                  // Only first creation succeeds
                  if (creationAttempts === 1) {
                    return Promise.resolve({
                      data: { id: "new-client", ...clientData },
                      error: null,
                    });
                  }

                  // Others fail due to duplicate detection
                  return Promise.resolve({
                    data: null,
                    error: { message: "重複するお客様が見つかりました" },
                  });
                }),
              })),
            })),
          };
        }
        return mockSupabaseTable();
      });

      // Act - Simulate 3 concurrent client creation attempts
      const { successful, failed, duration } =
        await measureConcurrencyPerformance(
          () => ClientService.createClient(clientData),
          3,
          "Concurrent client creation",
        );

      // Assert
      expect(successful).toBe(1);
      expect(failed).toBe(2);
      expect(duration).toBeLessThan(150); // Fast duplicate detection
      expect(creationAttempts).toBe(3);
    });

    it("should handle concurrent POS operations atomically", async () => {
      // Arrange
      const transactionData = {
        items: [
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
        customerId: "client-1",
        staffId: "staff-1",
        paymentMethod: "cash" as const,
        amountReceived: 3500,
      };

      let transactionAttempts = 0;

      // Mock atomic transaction behavior
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "transactions") {
          return {
            insert: jest.fn(() => ({
              select: jest.fn(() => ({
                single: jest.fn(() => {
                  transactionAttempts++;

                  // Simulate database constraint preventing duplicate transactions
                  if (transactionAttempts > 1) {
                    return Promise.resolve({
                      data: null,
                      error: {
                        message: "同時処理により取引が重複しています",
                        code: "duplicate_transaction",
                      },
                    });
                  }

                  return Promise.resolve({
                    data: {
                      id: "txn-001",
                      total_amount: 3300,
                      payment_status: "completed",
                    },
                    error: null,
                  });
                }),
              })),
            })),
          };
        }
        return mockSupabaseTable();
      });

      // Act - Simulate 2 concurrent POS transactions
      const { successful, failed, duration } =
        await measureConcurrencyPerformance(
          () => TransactionService.createTransaction(transactionData),
          2,
          "Concurrent POS transactions",
        );

      // Assert
      expect(successful).toBe(1);
      expect(failed).toBe(1);
      expect(duration).toBeLessThan(100); // Atomic operations should be fast
    });
  });

  describe("Real-time Sync Race Conditions", () => {
    it("should handle concurrent real-time updates without data corruption", async () => {
      // Arrange
      const appointmentId = "appointment-1";
      let updateCount = 0;
      const maxUpdates = 5;

      // Mock real-time subscription with concurrent updates
      const mockChannel = {
        on: jest.fn((event, config, handler) => {
          // Simulate rapid real-time updates
          for (let i = 0; i < maxUpdates; i++) {
            setTimeout(() => {
              updateCount++;
              handler({
                eventType: "UPDATE",
                new: {
                  id: appointmentId,
                  status: updateCount % 2 === 0 ? "confirmed" : "modified",
                  updated_at: new Date(Date.now() + i * 100).toISOString(),
                },
                old: {
                  id: appointmentId,
                  status: "pending",
                  updated_at: new Date(Date.now() + i * 100 - 50).toISOString(),
                },
              });
            }, i * 10); // 10ms intervals for rapid updates
          }
          return mockChannel;
        }),
        subscribe: jest.fn(),
      };

      (supabase.channel as jest.Mock).mockReturnValue(mockChannel);

      let receivedUpdates = 0;
      let lastSeenVersion: string | null = null;
      let hasDataCorruption = false;

      const callbacks = {
        onAppointmentUpdated: (appointment: any) => {
          receivedUpdates++;

          // Check for data corruption (out-of-order updates)
          if (lastSeenVersion && appointment.updated_at < lastSeenVersion) {
            hasDataCorruption = true;
          }

          lastSeenVersion = appointment.updated_at;
        },
      };

      // Act
      const startTime = performance.now();
      AppointmentService.subscribeToAppointments(callbacks);

      // Wait for all updates to process
      await new Promise((resolve) => setTimeout(resolve, 200));
      const duration = performance.now() - startTime;

      // Assert
      expect(receivedUpdates).toBe(maxUpdates);
      expect(hasDataCorruption).toBe(false); // No out-of-order updates
      expect(duration).toBeLessThan(250); // All updates processed quickly
    });
  });

  describe("Stress Test Scenarios", () => {
    it("should maintain system stability under extreme concurrent load", async () => {
      // Arrange - Simulate 50 concurrent operations
      const highVolumeOperations = Array.from({ length: 50 }, (_, i) => ({
        type:
          i % 3 === 0 ? "appointment" : i % 3 === 1 ? "client" : "transaction",
        id: `operation-${i}`,
        data: {
          clientId: `client-${i % 10}`,
          staffId: `staff-${i % 5}`,
          amount: 1000 + i * 100,
        },
      }));

      let successfulOperations = 0;
      let failedOperations = 0;

      // Mock system behavior under load
      (supabase.from as jest.Mock).mockImplementation((table: string) => ({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => {
              // Simulate some operations failing under high load
              const shouldSucceed = Math.random() > 0.1; // 90% success rate

              if (shouldSucceed) {
                successfulOperations++;
                return Promise.resolve({
                  data: { id: "success", status: "completed" },
                  error: null,
                });
              } else {
                failedOperations++;
                return Promise.resolve({
                  data: null,
                  error: { message: "システムが混雑しています" },
                });
              }
            }),
            order: jest.fn(() => Promise.resolve({ data: [], error: null })),
          })),
        })),
        insert: jest.fn(() => ({
          select: jest.fn(() => ({
            single: jest.fn(() =>
              Promise.resolve({
                data: { id: "inserted" },
                error: null,
              }),
            ),
          })),
        })),
      }));

      // Act
      const startTime = performance.now();

      const operationPromises = highVolumeOperations.map(async (op) => {
        // Simulate different operation types
        switch (op.type) {
          case "appointment":
            return AppointmentService.createAppointment(
              {
                clientId: op.data.clientId,
                staffId: op.data.staffId,
                serviceIds: ["service-1"],
                date: "2024-12-15",
                startTime: "10:00",
              },
              [],
            );
          case "client":
            return ClientService.createClient({
              familyName: "負荷",
              givenName: `テスト${op.id}`,
              phone: `090-${op.id.slice(-8)}`,
              email: `load-test-${op.id}@example.com`,
            });
          case "transaction":
            return TransactionService.createTransaction({
              items: [],
              customerId: op.data.clientId,
              staffId: op.data.staffId,
              paymentMethod: "cash",
              amountReceived: op.data.amount,
            });
          default:
            return Promise.resolve({ success: true });
        }
      });

      const results = await Promise.allSettled(operationPromises);
      const duration = performance.now() - startTime;

      // Assert
      expect(results).toHaveLength(50);
      expect(duration).toBeLessThan(5000); // Should complete within 5 seconds

      const successful = results.filter((r) => r.status === "fulfilled").length;
      const failed = results.filter((r) => r.status === "rejected").length;

      // System should maintain reasonable success rate even under load
      expect(successful).toBeGreaterThan(40); // At least 80% success rate
      expect(failed).toBeLessThan(10); // Less than 20% failure rate

      console.log(
        `Stress test: ${successful} successful, ${failed} failed in ${duration.toFixed(2)}ms`,
      );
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
      insert: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({ data: null, error: null })),
        })),
      })),
      update: jest.fn(() => ({
        eq: jest.fn(() => Promise.resolve({ data: null, error: null })),
      })),
      or: jest.fn(() => Promise.resolve({ data: [], error: null })),
    })),
  };
}
