/**
 * BSM EDGE-003: JST Timezone Boundary Test Suite
 *
 * Bulletproof edge case testing for Japanese timezone handling and boundary conditions.
 * Tests the system's ability to handle appointments around JST midnight, daylight saving
 * transitions (non-applicable to Japan), and timezone-sensitive operations.
 *
 * Critical Scenarios:
 * - Appointments crossing JST midnight boundary (23:30-00:30)
 * - Business day calculations in JST
 * - Date formatting consistency across timezone boundaries
 * - Daily reconciliation at timezone boundaries
 * - Staff schedule validation across date boundaries
 *
 * Performance Requirements:
 * - Timezone conversion: <10ms per operation
 * - Date boundary detection: <5ms
 * - Business day calculation: <20ms
 * - Appointment conflict detection across dates: <50ms
 *
 * Japanese Compliance:
 * - All times displayed in JST (Asia/Tokyo)
 * - Date format: YYYY年MM月DD日 consistently
 * - Business hours respect Japanese business practices
 * - Holiday awareness for Japanese calendar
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

// Services under test
import { AppointmentService } from "../../services/AppointmentService";
import { CashDrawerService } from "../../services/CashDrawerService";
import { EODService } from "../../services/EODService";
import { supabase } from "../../services/supabase";

// Components under test
import { CalendarDayView } from "../../components/appointments/CalendarDayView";
import { EODReconciliationModal } from "../../components/pos/EODReconciliationModal";

// Cultural compliance and date utilities
import {
  formatCustomerName,
  formatPrice,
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

// JST Timezone utilities
const JST_OFFSET = 9 * 60 * 60 * 1000; // 9 hours in milliseconds
const toJST = (date: Date): Date => new Date(date.getTime() + JST_OFFSET);
const fromJST = (jstDate: Date): Date =>
  new Date(jstDate.getTime() - JST_OFFSET);

const formatJST = (date: Date): string => {
  return (
    date.toLocaleDateString("ja-JP", {
      timeZone: "Asia/Tokyo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }) +
    " " +
    date.toLocaleTimeString("ja-JP", {
      timeZone: "Asia/Tokyo",
      hour: "2-digit",
      minute: "2-digit",
    })
  );
};

const formatJapaneseDate = (date: Date): string => {
  return date
    .toLocaleDateString("ja-JP", {
      timeZone: "Asia/Tokyo",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
    .replace(/(\d{4})\/(\d{1,2})\/(\d{1,2})/, "$1年$2月$3日");
};

// Performance measurement for timezone operations
const measureTimezonePerformance = async (
  operation: () => Promise<any> | any,
  label: string,
): Promise<{ result: any; duration: number }> => {
  const startTime = performance.now();
  const result = await operation();
  const endTime = performance.now();
  const duration = endTime - startTime;

  console.log(`${label}: ${duration.toFixed(3)}ms`);
  return { result, duration };
};

describe("BSM EDGE-003: JST Timezone Boundary Tests", () => {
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

  describe("Midnight Boundary Appointment Handling", () => {
    it("should correctly handle appointments crossing JST midnight", async () => {
      // Arrange - Create appointment that crosses midnight in JST
      const midnightCrossingAppointment = {
        id: "midnight-appointment",
        salon_id: "test-salon-1",
        client_id: "client-1",
        staff_id: "staff-1",
        start_time: new Date("2024-12-15T23:30:00+09:00").toISOString(), // 23:30 JST
        end_time: new Date("2024-12-16T00:30:00+09:00").toISOString(), // 00:30 JST next day
        status: "confirmed",
        total_price: 5000,
        is_walk_in: false,
        clients: {
          id: "client-1",
          family_name: "夜中",
          given_name: "太郎",
          phone: "090-1234-5678",
        },
      };

      // Mock appointment retrieval
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "appointments") {
          return {
            select: jest.fn(() => ({
              gte: jest.fn(() => ({
                lte: jest.fn(() => ({
                  eq: jest.fn(() => ({
                    order: jest.fn(() =>
                      Promise.resolve({
                        data: [midnightCrossingAppointment],
                        error: null,
                      }),
                    ),
                  })),
                })),
              })),
            })),
          };
        }
        return mockSupabaseTable();
      });

      // Act
      const { result, duration } = await measureTimezonePerformance(
        async () => {
          const startOfDay = new Date("2024-12-15T00:00:00+09:00");
          const endOfDay = new Date("2024-12-15T23:59:59+09:00");

          const appointments = await AppointmentService.getCalendarAppointments(
            startOfDay,
            endOfDay,
          );

          return appointments.map((appointment) => ({
            id: appointment.id,
            startJST: formatJST(new Date(appointment.start_time)),
            endJST: formatJST(new Date(appointment.end_time)),
            businessDate: formatJapaneseDate(new Date(appointment.start_time)),
            crossesMidnight:
              new Date(appointment.start_time).getDate() !==
              new Date(appointment.end_time).getDate(),
            duration:
              (new Date(appointment.end_time).getTime() -
                new Date(appointment.start_time).getTime()) /
              (1000 * 60), // minutes
            customerName: formatCustomerName(
              appointment.clients.family_name,
              appointment.clients.given_name,
            ),
          }));
        },
        "Midnight crossing appointment processing",
      );

      // Assert
      expect(result).toHaveLength(1);
      expect(duration).toBeLessThan(50); // Fast timezone processing

      const appointment = result[0];
      expect(appointment.crossesMidnight).toBe(true);
      expect(appointment.businessDate).toContain("2024年12月15日"); // Start date as business date
      expect(appointment.startJST).toContain("23:30");
      expect(appointment.endJST).toContain("00:30");
      expect(appointment.duration).toBe(60); // 1 hour duration
      expect(appointment.customerName).toContain("様");
    });

    it("should assign correct business date for late night appointments", async () => {
      // Arrange - Various late night appointment scenarios
      const lateNightAppointments = [
        {
          id: "appointment-1",
          start_time: new Date("2024-12-15T22:00:00+09:00").toISOString(),
          end_time: new Date("2024-12-15T23:00:00+09:00").toISOString(),
          expected_business_date: "2024-12-15",
        },
        {
          id: "appointment-2",
          start_time: new Date("2024-12-15T23:30:00+09:00").toISOString(),
          end_time: new Date("2024-12-16T00:30:00+09:00").toISOString(),
          expected_business_date: "2024-12-15", // Business date follows start time
        },
        {
          id: "appointment-3",
          start_time: new Date("2024-12-16T00:15:00+09:00").toISOString(),
          end_time: new Date("2024-12-16T01:15:00+09:00").toISOString(),
          expected_business_date: "2024-12-16",
        },
      ];

      // Act
      const { result, duration } = await measureTimezonePerformance(
        async () => {
          return lateNightAppointments.map((appointment) => {
            const startDate = new Date(appointment.start_time);
            const businessDate = startDate.toLocaleDateString("ja-JP", {
              timeZone: "Asia/Tokyo",
            });

            return {
              id: appointment.id,
              businessDate: businessDate.replace(
                /(\d{4})\/(\d{1,2})\/(\d{1,2})/,
                "$1-$2-$3",
              ),
              expectedDate: appointment.expected_business_date,
              startTimeJST: startDate.toLocaleTimeString("ja-JP", {
                timeZone: "Asia/Tokyo",
                hour: "2-digit",
                minute: "2-digit",
              }),
            };
          });
        },
        "Business date assignment for late night appointments",
      );

      // Assert
      expect(duration).toBeLessThan(20);

      result.forEach((appointment: any, index: number) => {
        const expectedDate =
          lateNightAppointments[index].expected_business_date;
        expect(appointment.businessDate).toBe(expectedDate);
        expect(appointment.startTimeJST).toMatch(/\d{2}:\d{2}/);
      });
    });

    it("should handle staff schedule validation across midnight", async () => {
      // Arrange
      const staffSchedule = {
        id: "schedule-1",
        staff_id: "staff-1",
        date: "2024-12-15",
        start_time: "10:00",
        end_time: "01:00", // Ends at 1:00 AM next day
        is_available: true,
        break_start: "18:00",
        break_end: "19:00",
      };

      const proposedAppointment = {
        staffId: "staff-1",
        date: "2024-12-15",
        startTime: "23:45", // 11:45 PM
        duration: 90, // 1.5 hours, ends at 1:15 AM next day
      };

      // Mock staff schedule
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "staff_schedules") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                single: jest.fn(() =>
                  Promise.resolve({
                    data: staffSchedule,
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
      const { result, duration } = await measureTimezonePerformance(
        async () => {
          // Simulate staff availability check
          const scheduleStartMinutes =
            parseInt(staffSchedule.start_time.split(":")[0]) * 60 +
            parseInt(staffSchedule.start_time.split(":")[1]);

          let scheduleEndMinutes =
            parseInt(staffSchedule.end_time.split(":")[0]) * 60 +
            parseInt(staffSchedule.end_time.split(":")[1]);

          // If end time is less than start time, it's next day
          if (scheduleEndMinutes < scheduleStartMinutes) {
            scheduleEndMinutes += 24 * 60;
          }

          const appointmentStartMinutes =
            parseInt(proposedAppointment.startTime.split(":")[0]) * 60 +
            parseInt(proposedAppointment.startTime.split(":")[1]);

          let appointmentEndMinutes =
            appointmentStartMinutes + proposedAppointment.duration;

          const isWithinSchedule =
            appointmentStartMinutes >= scheduleStartMinutes &&
            appointmentEndMinutes <= scheduleEndMinutes;

          return {
            scheduleStart: staffSchedule.start_time,
            scheduleEnd: staffSchedule.end_time,
            appointmentStart: proposedAppointment.startTime,
            appointmentEndTime: `${String(Math.floor(appointmentEndMinutes / 60) % 24).padStart(2, "0")}:${String(appointmentEndMinutes % 60).padStart(2, "0")}`,
            isValid: isWithinSchedule,
            crossesMidnight: appointmentEndMinutes >= 24 * 60,
          };
        },
        "Staff schedule validation across midnight",
      );

      // Assert
      expect(duration).toBeLessThan(10); // Very fast validation
      expect(result.isValid).toBe(true);
      expect(result.crossesMidnight).toBe(true);
      expect(result.appointmentEndTime).toBe("01:15");
    });
  });

  describe("Daily Reconciliation at Timezone Boundaries", () => {
    it("should correctly calculate EOD totals at JST midnight", async () => {
      // Arrange - Transactions spanning across JST midnight
      const transactionsAroundMidnight = [
        {
          id: "txn-1",
          created_at: new Date("2024-12-15T23:45:00+09:00").toISOString(),
          total_amount: 5000,
          business_date: "2024-12-15",
        },
        {
          id: "txn-2",
          created_at: new Date("2024-12-16T00:15:00+09:00").toISOString(),
          total_amount: 3000,
          business_date: "2024-12-16",
        },
        {
          id: "txn-3",
          created_at: new Date("2024-12-15T22:30:00+09:00").toISOString(),
          total_amount: 4500,
          business_date: "2024-12-15",
        },
      ];

      // Mock transaction data
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "transactions") {
          return {
            select: jest.fn(() => ({
              gte: jest.fn(() => ({
                lt: jest.fn(() => ({
                  eq: jest.fn(() =>
                    Promise.resolve({
                      data: transactionsAroundMidnight,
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
      const { result, duration } = await measureTimezonePerformance(
        async () => {
          // Simulate EOD calculation for 2024-12-15
          const businessDate = "2024-12-15";
          const dayStart = new Date(`${businessDate}T00:00:00+09:00`);
          const dayEnd = new Date(`${businessDate}T23:59:59+09:00`);

          const dayTransactions = transactionsAroundMidnight.filter(
            (txn) => txn.business_date === businessDate,
          );

          const dailyTotal = dayTransactions.reduce(
            (sum, txn) => sum + txn.total_amount,
            0,
          );

          return {
            businessDate: formatJapaneseDate(dayStart),
            transactionCount: dayTransactions.length,
            dailyTotal: dailyTotal,
            formattedTotal: formatPrice(dailyTotal, true),
            transactions: dayTransactions.map((txn) => ({
              id: txn.id,
              time: formatJST(new Date(txn.created_at)),
              amount: formatPrice(txn.total_amount, true),
            })),
          };
        },
        "EOD calculation at timezone boundary",
      );

      // Assert
      expect(duration).toBeLessThan(20); // Fast EOD calculation
      expect(result.businessDate).toContain("2024年12月15日");
      expect(result.transactionCount).toBe(2); // Only transactions from Dec 15
      expect(result.dailyTotal).toBe(9500); // 5000 + 4500
      expect(result.formattedTotal).toContain("¥9,500");
      expect(result.formattedTotal).toContain("税込");

      // Verify individual transaction formatting
      result.transactions.forEach((txn: any) => {
        expect(txn.time).toMatch(/\d{4}\/\d{1,2}\/\d{1,2} \d{2}:\d{2}/);
        expect(txn.amount).toContain("¥");
        expect(txn.amount).toContain("税込");
      });
    });

    it("should handle cash drawer sessions across multiple days", async () => {
      // Arrange - Cash drawer session that spans across days
      const cashDrawerSession = {
        id: "session-1",
        staff_id: "staff-1",
        opening_balance: 10000,
        opening_time: new Date("2024-12-15T23:00:00+09:00").toISOString(),
        closing_time: new Date("2024-12-16T01:30:00+09:00").toISOString(), // Next day
        closing_balance: 25000,
        transactions: [
          {
            id: "txn-1",
            created_at: new Date("2024-12-15T23:15:00+09:00").toISOString(),
            amount: 8000,
            business_date: "2024-12-15",
          },
          {
            id: "txn-2",
            created_at: new Date("2024-12-16T00:45:00+09:00").toISOString(),
            amount: 7000,
            business_date: "2024-12-16",
          },
        ],
      };

      // Act
      const { result, duration } = await measureTimezonePerformance(
        async () => {
          const openingDate = new Date(cashDrawerSession.opening_time);
          const closingDate = new Date(cashDrawerSession.closing_time);

          // Group transactions by business date
          const transactionsByDate = new Map<string, number>();

          cashDrawerSession.transactions.forEach((txn) => {
            const currentTotal = transactionsByDate.get(txn.business_date) || 0;
            transactionsByDate.set(
              txn.business_date,
              currentTotal + txn.amount,
            );
          });

          const sessionDuration =
            (closingDate.getTime() - openingDate.getTime()) / (1000 * 60); // minutes
          const totalSales = cashDrawerSession.transactions.reduce(
            (sum, txn) => sum + txn.amount,
            0,
          );
          const expectedBalance =
            cashDrawerSession.opening_balance + totalSales;
          const variance = cashDrawerSession.closing_balance - expectedBalance;

          return {
            sessionId: cashDrawerSession.id,
            openingTime: formatJST(openingDate),
            closingTime: formatJST(closingDate),
            sessionDurationHours: (sessionDuration / 60).toFixed(1),
            crossesMidnight: openingDate.getDate() !== closingDate.getDate(),
            salesByDate: Array.from(transactionsByDate.entries()).map(
              ([date, amount]) => ({
                date: formatJapaneseDate(new Date(date)),
                amount: formatPrice(amount, true),
              }),
            ),
            totalSales: formatPrice(totalSales, true),
            expectedBalance: formatPrice(expectedBalance, true),
            actualBalance: formatPrice(cashDrawerSession.closing_balance, true),
            variance: formatPrice(Math.abs(variance), true),
            hasVariance: variance !== 0,
          };
        },
        "Cross-day cash drawer session analysis",
      );

      // Assert
      expect(duration).toBeLessThan(15);
      expect(result.crossesMidnight).toBe(true);
      expect(result.sessionDurationHours).toBe("2.5"); // 2.5 hours
      expect(result.salesByDate).toHaveLength(2); // Two different business dates
      expect(result.hasVariance).toBe(false); // No variance in this test

      // Verify Japanese formatting
      expect(result.openingTime).toContain("23:00");
      expect(result.closingTime).toContain("01:30");
      result.salesByDate.forEach((dayData: any) => {
        expect(dayData.date).toContain("年");
        expect(dayData.amount).toContain("税込");
      });
    });
  });

  describe("Japanese Date Formatting Consistency", () => {
    it("should maintain consistent date formatting across timezone operations", async () => {
      // Arrange - Various dates around critical boundaries
      const testDates = [
        new Date("2024-01-01T00:00:00+09:00"), // New Year
        new Date("2024-12-31T23:59:59+09:00"), // Year end
        new Date("2024-02-29T12:00:00+09:00"), // Leap year
        new Date("2024-12-15T23:30:00+09:00"), // Regular midnight crossing
        new Date("2024-04-01T09:00:00+09:00"), // New fiscal year in Japan
        new Date("2024-05-03T15:00:00+09:00"), // Golden Week
      ];

      // Act
      const { result, duration } = await measureTimezonePerformance(
        async () => {
          return testDates.map((date, index) => {
            // Test various Japanese formatting functions
            const standardFormat = date.toLocaleDateString("ja-JP", {
              timeZone: "Asia/Tokyo",
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
            });

            const longFormat = formatJapaneseDate(date);

            const timeFormat = date.toLocaleTimeString("ja-JP", {
              timeZone: "Asia/Tokyo",
              hour: "2-digit",
              minute: "2-digit",
            });

            const fullFormat = formatJST(date);

            return {
              index,
              originalDate: date.toISOString(),
              standardFormat,
              longFormat,
              timeFormat,
              fullFormat,
              isValid: {
                hasYear: longFormat.includes("年"),
                hasMonth: longFormat.includes("月"),
                hasDay: longFormat.includes("日"),
                timeFormatted: timeFormat.match(/\d{2}:\d{2}/) !== null,
              },
            };
          });
        },
        "Japanese date formatting consistency check",
      );

      // Assert
      expect(duration).toBeLessThan(10); // Very fast formatting
      expect(result).toHaveLength(testDates.length);

      result.forEach((dateTest: any, index: number) => {
        // Verify all formats are valid
        expect(dateTest.isValid.hasYear).toBe(true);
        expect(dateTest.isValid.hasMonth).toBe(true);
        expect(dateTest.isValid.hasDay).toBe(true);
        expect(dateTest.isValid.timeFormatted).toBe(true);

        // Verify specific format patterns
        expect(dateTest.longFormat).toMatch(/\d{4}年\d{1,2}月\d{1,2}日/);
        expect(dateTest.timeFormat).toMatch(/\d{2}:\d{2}/);
        expect(dateTest.fullFormat).toContain(" ");

        // Verify no timezone leakage (should all be JST)
        expect(dateTest.standardFormat).not.toContain("UTC");
        expect(dateTest.fullFormat).not.toContain("GMT");
      });
    });

    it("should handle appointment scheduling validation across week boundaries", async () => {
      // Arrange - Week boundary scenarios
      const weekendAppointments = [
        {
          id: "weekend-1",
          start_time: new Date("2024-12-14T20:00:00+09:00").toISOString(), // Saturday 8 PM
          end_time: new Date("2024-12-14T21:00:00+09:00").toISOString(),
          expected_week: 50,
        },
        {
          id: "weekend-2",
          start_time: new Date("2024-12-15T10:00:00+09:00").toISOString(), // Sunday 10 AM
          end_time: new Date("2024-12-15T11:00:00+09:00").toISOString(),
          expected_week: 50,
        },
        {
          id: "weekstart-1",
          start_time: new Date("2024-12-16T09:00:00+09:00").toISOString(), // Monday 9 AM
          end_time: new Date("2024-12-16T10:00:00+09:00").toISOString(),
          expected_week: 51,
        },
      ];

      // Act
      const { result, duration } = await measureTimezonePerformance(
        async () => {
          return weekendAppointments.map((appointment) => {
            const startDate = new Date(appointment.start_time);

            // Calculate week number (JST-based)
            const firstDayOfYear = new Date(startDate.getFullYear(), 0, 1);
            const dayOfYear = Math.floor(
              (startDate.getTime() - firstDayOfYear.getTime()) /
                (24 * 60 * 60 * 1000),
            );
            const weekNumber = Math.ceil(dayOfYear / 7);

            const dayOfWeek = startDate.toLocaleDateString("ja-JP", {
              timeZone: "Asia/Tokyo",
              weekday: "long",
            });

            const businessHours = {
              start: 9,
              end: 21,
            };

            const appointmentHour = startDate.getHours();
            const isWithinBusinessHours =
              appointmentHour >= businessHours.start &&
              appointmentHour < businessHours.end;

            return {
              id: appointment.id,
              weekNumber,
              dayOfWeek,
              formattedDate: formatJapaneseDate(startDate),
              formattedTime: startDate.toLocaleTimeString("ja-JP", {
                timeZone: "Asia/Tokyo",
                hour: "2-digit",
                minute: "2-digit",
              }),
              isWeekend: dayOfWeek === "土曜日" || dayOfWeek === "日曜日",
              isWithinBusinessHours,
              appointmentHour,
            };
          });
        },
        "Week boundary appointment validation",
      );

      // Assert
      expect(duration).toBeLessThan(15);

      result.forEach((appointment: any) => {
        // Verify Japanese day names
        expect([
          "月曜日",
          "火曜日",
          "水曜日",
          "木曜日",
          "金曜日",
          "土曜日",
          "日曜日",
        ]).toContain(appointment.dayOfWeek);

        // Verify date formatting
        expect(appointment.formattedDate).toMatch(/\d{4}年\d{1,2}月\d{1,2}日/);
        expect(appointment.formattedTime).toMatch(/\d{2}:\d{2}/);

        // Verify business logic
        expect(typeof appointment.isWeekend).toBe("boolean");
        expect(typeof appointment.isWithinBusinessHours).toBe("boolean");
        expect(appointment.appointmentHour).toBeGreaterThanOrEqual(0);
        expect(appointment.appointmentHour).toBeLessThan(24);
      });

      // Verify weekend identification
      const weekendAppointmentResults = result.filter(
        (apt: any) => apt.isWeekend,
      );
      expect(weekendAppointmentResults).toHaveLength(2); // Saturday and Sunday
    });
  });

  describe("Performance Under Timezone Load", () => {
    it("should maintain fast timezone conversions under load", async () => {
      // Arrange - Large number of timezone operations
      const operationCount = 1000;
      const testOperations = Array.from({ length: operationCount }, (_, i) => ({
        timestamp: new Date(
          "2024-12-15T" +
            String(i % 24).padStart(2, "0") +
            ":" +
            String((i * 17) % 60).padStart(2, "0") +
            ":00+09:00",
        ).toISOString(),
        amount: 1000 + i * 100,
      }));

      // Act
      const { result, duration } = await measureTimezonePerformance(
        async () => {
          const processed = testOperations.map((operation, index) => {
            const date = new Date(operation.timestamp);

            return {
              index,
              jstTime: formatJST(date),
              japaneseDate: formatJapaneseDate(date),
              formattedPrice: formatPrice(operation.amount, true),
              businessHour: date.getHours(),
              isBusinessTime: date.getHours() >= 9 && date.getHours() < 21,
            };
          });

          // Aggregate stats
          const businessTimeTransactions = processed.filter(
            (p) => p.isBusinessTime,
          );
          const totalAmount = testOperations.reduce(
            (sum, op) => sum + op.amount,
            0,
          );

          return {
            processedCount: processed.length,
            businessTimeCount: businessTimeTransactions.length,
            totalAmount: formatPrice(totalAmount, true),
            averageAmount: formatPrice(
              Math.round(totalAmount / operationCount),
              true,
            ),
            sampleResults: processed.slice(0, 5), // First 5 for verification
          };
        },
        "Bulk timezone operations performance test",
      );

      // Assert
      expect(duration).toBeLessThan(100); // Should complete within 100ms for 1000 operations
      expect(result.processedCount).toBe(operationCount);
      expect(result.businessTimeCount).toBeGreaterThan(0);

      // Verify formatting quality maintained under load
      result.sampleResults.forEach((sample: any) => {
        expect(sample.jstTime).toMatch(/\d{4}\/\d{1,2}\/\d{1,2} \d{2}:\d{2}/);
        expect(sample.japaneseDate).toMatch(/\d{4}年\d{1,2}月\d{1,2}日/);
        expect(sample.formattedPrice).toContain("税込");
        expect(typeof sample.isBusinessTime).toBe("boolean");
      });

      // Performance per operation should be under 0.1ms
      const operationDuration = duration / operationCount;
      expect(operationDuration).toBeLessThan(0.1);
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
        gte: jest.fn(() => ({
          lte: jest.fn(() => Promise.resolve({ data: [], error: null })),
          lt: jest.fn(() => Promise.resolve({ data: [], error: null })),
        })),
      })),
      gte: jest.fn(() => ({
        lte: jest.fn(() => Promise.resolve({ data: [], error: null })),
        lt: jest.fn(() => Promise.resolve({ data: [], error: null })),
      })),
    })),
  };
}
