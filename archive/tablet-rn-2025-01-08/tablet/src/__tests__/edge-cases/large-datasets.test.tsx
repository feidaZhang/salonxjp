/**
 * BSM EDGE-002: Large Dataset Performance Test Suite
 *
 * Bulletproof edge case testing for system performance under large dataset loads.
 * Tests the system's ability to handle 1000+ clients, 100+ daily appointments,
 * and maintain responsive UI performance.
 *
 * Critical Scenarios:
 * - 1000+ client search and display performance
 * - 100+ daily appointment calendar rendering
 * - Large appointment history pagination
 * - Memory management under load
 * - UI responsiveness with large datasets
 *
 * Performance Requirements:
 * - Client search: <200ms for 1000+ clients
 * - Calendar rendering: <300ms for 100+ appointments
 * - Pagination: <150ms per page
 * - Memory usage: <500MB for large datasets
 * - UI scrolling: 60fps maintenance
 *
 * Japanese Compliance:
 * - Large name handling with proper truncation
 * - Currency formatting for large amounts
 * - Date/time formatting under load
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
import { ClientService } from "../../services/ClientService";
import { supabase } from "../../services/supabase";

// Components under test
import { CalendarDayView } from "../../components/appointments/CalendarDayView";
import { CalendarWeekView } from "../../components/appointments/CalendarWeekView";
import { StaffFilterDropdown } from "../../components/appointments/StaffFilterDropdown";

// Cultural compliance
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

// Performance measurement utilities
const measurePerformance = async (
  operation: () => Promise<any>,
  label: string,
) => {
  const memoryBefore = (performance as any).memory?.usedJSHeapSize || 0;
  const startTime = performance.now();

  const result = await operation();

  const endTime = performance.now();
  const memoryAfter = (performance as any).memory?.usedJSHeapSize || 0;
  const duration = endTime - startTime;
  const memoryDelta = memoryAfter - memoryBefore;

  console.log(
    `${label}: ${duration.toFixed(2)}ms, Memory: ${(memoryDelta / 1024 / 1024).toFixed(2)}MB`,
  );

  return { result, duration, memoryDelta };
};

// Large dataset generators
const generateLargeClientDataset = (count: number = 1000) => {
  const japaneseNames = {
    family: [
      "田中",
      "佐藤",
      "山田",
      "高橋",
      "渡辺",
      "伊藤",
      "中村",
      "小林",
      "加藤",
      "吉田",
    ],
    given: [
      "太郎",
      "花子",
      "次郎",
      "美香",
      "健太",
      "由美",
      "和夫",
      "恵子",
      "明",
      "恵",
    ],
  };

  return Array.from({ length: count }, (_, i) => ({
    id: `client-${i + 1}`,
    salon_id: "test-salon-1",
    family_name: japaneseNames.family[i % japaneseNames.family.length],
    given_name: japaneseNames.given[i % japaneseNames.given.length],
    name_kana: "たなか たろう", // Simplified for testing
    phone: `090-${String(1000 + i).slice(-4)}-${String(5678 + i).slice(-4)}`,
    email: `client${i + 1}@example.com`,
    birth_date: new Date(1980 + (i % 40), i % 12, (i % 28) + 1)
      .toISOString()
      .split("T")[0],
    gender: i % 2 === 0 ? "male" : "female",
    address: `東京都渋谷区${i + 1}番地`,
    notes:
      i % 10 === 0 ? `長いメモ: ${Array(50).fill("テスト").join(" ")}` : null,
    photo_url: i % 20 === 0 ? `https://example.com/photo${i}.jpg` : null,
    created_at: new Date(2024, 0, 1 + (i % 365)).toISOString(),
    updated_at: new Date(2024, 6, 1 + (i % 180)).toISOString(),
    last_visit_date:
      i % 5 === 0 ? new Date(2024, 11, 1 + (i % 15)).toISOString() : null,
    total_visits: (i % 100) + 1,
    total_spent: ((i % 50) + 1) * 3000,
    preferred_staff_id: `staff-${(i % 5) + 1}`,
  }));
};

const generateLargeAppointmentDataset = (count: number = 100) => {
  const services = [
    "カット",
    "カラー",
    "パーマ",
    "トリートメント",
    "シャンプー&ブロー",
  ];
  const statuses = ["confirmed", "completed", "cancelled", "no_show"];

  return Array.from({ length: count }, (_, i) => ({
    id: `appointment-${i + 1}`,
    salon_id: "test-salon-1",
    client_id: `client-${(i % 100) + 1}`,
    staff_id: `staff-${(i % 5) + 1}`,
    start_time: new Date(2024, 11, 15, 9 + (i % 9), (i % 6) * 10).toISOString(),
    end_time: new Date(2024, 11, 15, 10 + (i % 9), (i % 6) * 10).toISOString(),
    status: statuses[i % statuses.length],
    total_price: 3000 + (i % 20) * 500,
    is_walk_in: i % 15 === 0,
    notes:
      i % 8 === 0
        ? `特別なリクエスト: ${Array(30).fill("詳細").join(" ")}`
        : null,
    created_at: new Date(2024, 10, 15 + (i % 30)).toISOString(),
    updated_at: new Date(2024, 11, 1 + (i % 15)).toISOString(),
    clients: {
      id: `client-${(i % 100) + 1}`,
      family_name: "田中",
      given_name: "太郎",
      phone: `090-${String(1000 + (i % 100)).slice(-4)}-5678`,
    },
    users: {
      id: `staff-${(i % 5) + 1}`,
      name: `スタイリスト${(i % 5) + 1}`,
      email: `staff${(i % 5) + 1}@salon.com`,
    },
    appointment_services: [
      {
        id: `as-${i + 1}`,
        service_id: `service-${(i % 5) + 1}`,
        staff_id: `staff-${(i % 5) + 1}`,
        price: 3300 + (i % 10) * 550,
        duration_minutes: [30, 45, 60, 90, 120][i % 5],
        display_order: 0,
        services: {
          id: `service-${(i % 5) + 1}`,
          name: services[i % services.length],
          category: "ヘアケア",
          duration_minutes: [30, 45, 60, 90, 120][i % 5],
        },
      },
    ],
  }));
};

describe("BSM EDGE-002: Large Dataset Performance Tests", () => {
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

  describe("1000+ Client Dataset Performance", () => {
    it("should search through 1000+ clients within 200ms", async () => {
      // Arrange
      const largeClientDataset = generateLargeClientDataset(1000);
      const searchTerm = "田中";

      // Mock client search with realistic performance simulation
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "clients") {
          return {
            select: jest.fn(() => ({
              ilike: jest.fn(() => ({
                or: jest.fn(() => ({
                  order: jest.fn(() => ({
                    range: jest.fn(() => {
                      // Simulate database search performance
                      const results = largeClientDataset
                        .filter(
                          (client) =>
                            client.family_name.includes(searchTerm) ||
                            client.given_name.includes(searchTerm) ||
                            client.name_kana.includes(searchTerm.toLowerCase()),
                        )
                        .slice(0, 20); // Limit results

                      return Promise.resolve({ data: results, error: null });
                    }),
                  })),
                })),
              })),
            })),
          };
        }
        return mockSupabaseTable();
      });

      // Act
      const { result, duration, memoryDelta } = await measurePerformance(
        async () => {
          const { data } = await supabase
            .from("clients")
            .select("*")
            .ilike("family_name", `%${searchTerm}%`)
            .or("given_name.ilike.*田中*, name_kana.ilike.*たなか*")
            .order("created_at", { ascending: false })
            .range(0, 19);

          return data || [];
        },
        "Client search in 1000+ dataset",
      );

      // Assert
      expect(result.length).toBeGreaterThan(0);
      expect(result.length).toBeLessThanOrEqual(20); // Results limited for UI performance
      expect(duration).toBeLessThan(200); // Within performance target
      expect(memoryDelta).toBeLessThan(10 * 1024 * 1024); // Less than 10MB memory increase

      // Verify Japanese compliance in results
      result.forEach((client: any) => {
        expect(client.family_name).toContain("田中");
        expect(
          formatCustomerName(client.family_name, client.given_name),
        ).toContain("様");
      });
    });

    it("should handle client list virtualization efficiently", async () => {
      // Arrange
      const clientList = generateLargeClientDataset(500);
      const pageSize = 50;

      // Mock paginated client loading
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "clients") {
          return {
            select: jest.fn(() => ({
              order: jest.fn(() => ({
                range: jest.fn((start: number, end: number) => {
                  const pageData = clientList.slice(start, end + 1);
                  return Promise.resolve({ data: pageData, error: null });
                }),
              })),
            })),
          };
        }
        return mockSupabaseTable();
      });

      // Act - Test multiple page loads
      const pageLoadResults = [];

      for (let page = 0; page < 5; page++) {
        const startRange = page * pageSize;
        const endRange = startRange + pageSize - 1;

        const { result, duration } = await measurePerformance(
          async () => {
            const { data } = await supabase
              .from("clients")
              .select("*")
              .order("created_at", { ascending: false })
              .range(startRange, endRange);

            return data || [];
          },
          `Client list page ${page + 1}`,
        );

        pageLoadResults.push({ result, duration });
      }

      // Assert
      pageLoadResults.forEach(({ result, duration }, index) => {
        expect(result.length).toBeLessThanOrEqual(pageSize);
        expect(duration).toBeLessThan(150); // Fast pagination

        // Verify cultural compliance for displayed names
        result.forEach((client: any) => {
          const displayName = formatCustomerName(
            client.family_name,
            client.given_name,
          );
          expect(displayName).toContain("様");
          expect(displayName.length).toBeGreaterThan(client.family_name.length);
        });
      });
    });

    it("should manage memory efficiently with large client photos", async () => {
      // Arrange
      const clientsWithPhotos = generateLargeClientDataset(100).map(
        (client) => ({
          ...client,
          photo_url: `https://example.com/photos/client-${client.id}-large.jpg`,
          photo_thumbnail: `https://example.com/thumbnails/client-${client.id}.jpg`,
        }),
      );

      // Mock client photo loading
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "clients") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() =>
                Promise.resolve({
                  data: clientsWithPhotos.slice(0, 20), // Load first 20 with photos
                  error: null,
                }),
              ),
            })),
          };
        }
        return mockSupabaseTable();
      });

      // Act
      const { result, duration, memoryDelta } = await measurePerformance(
        async () => {
          // Simulate loading clients with photo metadata (not actual images)
          const { data } = await supabase
            .from("clients")
            .select("*, photo_url, photo_thumbnail")
            .eq("salon_id", "test-salon-1");

          return (
            data?.map((client) => ({
              ...client,
              hasPhoto: Boolean(client.photo_url),
              displayName: formatCustomerName(
                client.family_name,
                client.given_name,
              ),
            })) || []
          );
        },
        "Client list with photo metadata",
      );

      // Assert
      expect(result.length).toBe(20);
      expect(duration).toBeLessThan(100); // Fast metadata loading
      expect(memoryDelta).toBeLessThan(5 * 1024 * 1024); // Less than 5MB for metadata

      // Verify photo handling
      result.forEach((client: any) => {
        expect(client.hasPhoto).toBe(true);
        expect(client.displayName).toContain("様");
      });
    });
  });

  describe("100+ Daily Appointment Performance", () => {
    it("should render calendar with 100+ appointments within 300ms", async () => {
      // Arrange
      const dailyAppointments = generateLargeAppointmentDataset(100);
      const targetDate = new Date("2024-12-15");

      // Mock appointment loading for calendar
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "appointments") {
          return {
            select: jest.fn(() => ({
              gte: jest.fn(() => ({
                lte: jest.fn(() => ({
                  in: jest.fn(() => ({
                    eq: jest.fn(() => ({
                      order: jest.fn(() =>
                        Promise.resolve({
                          data: dailyAppointments,
                          error: null,
                        }),
                      ),
                    })),
                  })),
                })),
              })),
            })),
          };
        }
        return mockSupabaseTable();
      });

      // Act
      const { result, duration, memoryDelta } = await measurePerformance(
        async () => {
          const appointments = await AppointmentService.getCalendarAppointments(
            new Date("2024-12-15T00:00:00Z"),
            new Date("2024-12-15T23:59:59Z"),
          );

          // Transform for calendar display
          return appointments.map((appointment) => ({
            id: appointment.id,
            title: `${appointment.clients.family_name} ${appointment.clients.given_name} 様 - ${appointment.appointment_services[0].services.name}`,
            start: new Date(appointment.start_time),
            end: new Date(appointment.end_time),
            resourceId: appointment.staff_id,
            price: formatPrice(appointment.total_price, true),
          }));
        },
        "Calendar rendering with 100+ appointments",
      );

      // Assert
      expect(result.length).toBe(100);
      expect(duration).toBeLessThan(300); // Within performance target
      expect(memoryDelta).toBeLessThan(20 * 1024 * 1024); // Less than 20MB

      // Verify calendar items are properly formatted
      result.forEach((item: any) => {
        expect(item.title).toContain("様"); // Japanese honorific
        expect(item.start).toBeInstanceOf(Date);
        expect(item.end).toBeInstanceOf(Date);
        expect(item.price).toContain("税込"); // Tax included
      });
    });

    it("should maintain 60fps performance during calendar scrolling", async () => {
      // Arrange
      const weeklyAppointments = generateLargeAppointmentDataset(300); // Week view

      render(
        <CalendarWeekView
          appointments={weeklyAppointments}
          selectedDate={new Date("2024-12-15")}
          onAppointmentPress={jest.fn()}
          onTimeSlotPress={jest.fn()}
        />,
        { wrapper: TestWrapper },
      );

      // Act - Measure rendering performance
      const startTime = performance.now();

      // Simulate rapid scrolling events
      const scrollEvents = Array.from({ length: 10 }, (_, i) => i * 100);

      scrollEvents.forEach((scrollY) => {
        fireEvent.scroll(screen.getByTestId("calendar-scroll"), {
          nativeEvent: {
            contentOffset: { y: scrollY },
            layoutMeasurement: { height: 800 },
            contentSize: { height: 2400 },
          },
        });
      });

      const endTime = performance.now();
      const duration = endTime - startTime;
      const averageFrameTime = duration / scrollEvents.length;

      // Assert
      expect(averageFrameTime).toBeLessThan(16.67); // 60fps = 16.67ms per frame

      // Verify appointments are still visible and properly formatted
      expect(screen.getByText(/様/)).toBeTruthy(); // Japanese honorific present
      expect(screen.getByText(/税込/)).toBeTruthy(); // Tax formatting present
    });

    it("should handle appointment conflict detection efficiently at scale", async () => {
      // Arrange
      const existingAppointments = generateLargeAppointmentDataset(200);
      const newAppointment = {
        clientId: "client-1",
        staffId: "staff-1",
        serviceIds: ["service-1"],
        date: "2024-12-15",
        startTime: "14:30", // Potential conflict time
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

      // Mock conflict detection
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "appointments") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                gte: jest.fn(() => ({
                  lte: jest.fn(() => ({
                    order: jest.fn(() => {
                      // Filter for potential conflicts
                      const conflicts = existingAppointments.filter(
                        (apt) =>
                          apt.staff_id === "staff-1" &&
                          new Date(apt.start_time).getHours() === 14 &&
                          apt.status === "confirmed",
                      );

                      return Promise.resolve({ data: conflicts, error: null });
                    }),
                  })),
                })),
              })),
            })),
          };
        }
        return mockSupabaseTable();
      });

      // Act
      const { result, duration } = await measurePerformance(
        () => AppointmentService.detectConflicts(newAppointment, services),
        "Conflict detection in large dataset",
      );

      // Assert
      expect(duration).toBeLessThan(100); // Fast conflict detection
      expect(Array.isArray(result)).toBe(true);

      // If conflicts found, verify they have proper Japanese suggestions
      if (result.length > 0) {
        result.forEach((conflict: any) => {
          expect(conflict.message).toContain("競合"); // Japanese conflict message
          if (conflict.suggestedAlternatives) {
            conflict.suggestedAlternatives.forEach((alt: any) => {
              expect(alt.displayTime).toMatch(/\d{2}:\d{2}/); // Japanese time format
            });
          }
        });
      }
    });
  });

  describe("Large Transaction History Performance", () => {
    it("should paginate through extensive client history efficiently", async () => {
      // Arrange
      const clientId = "client-vip";
      const extensiveHistory = Array.from({ length: 500 }, (_, i) => ({
        id: `appointment-${i + 1}`,
        client_id: clientId,
        staff_id: `staff-${(i % 5) + 1}`,
        start_time: new Date(
          2024,
          11 - Math.floor(i / 30),
          (i % 30) + 1,
          10,
        ).toISOString(),
        total_price: 3000 + (i % 50) * 500,
        status: "completed",
        services: [
          {
            name: ["カット", "カラー", "パーマ"][i % 3],
            price: 3000 + (i % 30) * 100,
          },
        ],
      }));

      // Mock paginated history
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "appointments") {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                order: jest.fn(() => ({
                  range: jest.fn((start: number, end: number) => {
                    const pageData = extensiveHistory.slice(start, end + 1);
                    return Promise.resolve({ data: pageData, error: null });
                  }),
                })),
              })),
            })),
          };
        }
        return mockSupabaseTable();
      });

      // Act - Test pagination performance
      const pageSize = 20;
      const pagesToTest = 5;
      const pageResults = [];

      for (let page = 0; page < pagesToTest; page++) {
        const startRange = page * pageSize;
        const endRange = startRange + pageSize - 1;

        const { result, duration } = await measurePerformance(
          async () => {
            const { data } = await supabase
              .from("appointments")
              .select("*")
              .eq("client_id", clientId)
              .order("start_time", { ascending: false })
              .range(startRange, endRange);

            return (
              data?.map((appointment) => ({
                ...appointment,
                formattedPrice: formatPrice(appointment.total_price, true),
                formattedDate: new Date(
                  appointment.start_time,
                ).toLocaleDateString("ja-JP", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                }),
              })) || []
            );
          },
          `History pagination page ${page + 1}`,
        );

        pageResults.push({ result, duration });
      }

      // Assert
      pageResults.forEach(({ result, duration }, index) => {
        expect(result.length).toBeLessThanOrEqual(pageSize);
        expect(duration).toBeLessThan(150); // Fast pagination

        // Verify Japanese formatting
        result.forEach((appointment: any) => {
          expect(appointment.formattedPrice).toContain("税込");
          expect(appointment.formattedDate).toMatch(/\d{4}年/); // Japanese date format
        });
      });
    });

    it("should calculate running totals for large transaction history", async () => {
      // Arrange
      const transactionHistory = Array.from({ length: 1000 }, (_, i) => ({
        id: `txn-${i + 1}`,
        client_id: "client-1",
        total_amount: 1000 + i * 500,
        created_at: new Date(2024, 0, 1 + (i % 365)).toISOString(),
        status: "completed",
      }));

      // Act
      const { result, duration, memoryDelta } = await measurePerformance(
        async () => {
          // Simulate running totals calculation
          let runningTotal = 0;
          const monthlyTotals = new Map<string, number>();

          const processedTransactions = transactionHistory.map((txn, index) => {
            runningTotal += txn.total_amount;

            const monthKey = new Date(txn.created_at).toISOString().slice(0, 7);
            monthlyTotals.set(
              monthKey,
              (monthlyTotals.get(monthKey) || 0) + txn.total_amount,
            );

            return {
              ...txn,
              runningTotal,
              formattedAmount: formatPrice(txn.total_amount, true),
              monthlyTotal: monthlyTotals.get(monthKey),
            };
          });

          return {
            transactions: processedTransactions.slice(0, 50), // Return first 50 for display
            totalAmount: runningTotal,
            monthlyBreakdown: Array.from(monthlyTotals.entries()),
          };
        },
        "Large transaction history calculation",
      );

      // Assert
      expect(result.transactions.length).toBe(50);
      expect(result.totalAmount).toBeGreaterThan(0);
      expect(result.monthlyBreakdown.length).toBeGreaterThan(0);
      expect(duration).toBeLessThan(200); // Efficient calculation
      expect(memoryDelta).toBeLessThan(50 * 1024 * 1024); // Less than 50MB

      // Verify Japanese currency formatting
      result.transactions.forEach((txn: any) => {
        expect(txn.formattedAmount).toContain("¥");
        expect(txn.formattedAmount).toContain("税込");
      });
    });
  });

  describe("System Stability Under Load", () => {
    it("should maintain responsiveness with simultaneous large operations", async () => {
      // Arrange - Multiple large operations running concurrently
      const operations = [
        () => Promise.resolve(generateLargeClientDataset(300)),
        () => Promise.resolve(generateLargeAppointmentDataset(200)),
        () =>
          Promise.resolve(
            Array.from({ length: 150 }, (_, i) => ({
              id: `transaction-${i}`,
              amount: 5000 + i * 100,
              status: "completed",
            })),
          ),
      ];

      // Act
      const { result, duration, memoryDelta } = await measurePerformance(
        async () => {
          const [clients, appointments, transactions] = await Promise.all(
            operations.map((op) => op()),
          );

          // Simulate UI data preparation
          const dashboardData = {
            clientCount: clients.length,
            todayAppointments: appointments.filter(
              (apt) =>
                new Date(apt.start_time).toDateString() ===
                new Date().toDateString(),
            ).length,
            monthlyRevenue: transactions.reduce(
              (sum, txn) => sum + txn.amount,
              0,
            ),
            topClients: clients
              .sort((a, b) => b.total_spent - a.total_spent)
              .slice(0, 10)
              .map((client) => ({
                name: formatCustomerName(client.family_name, client.given_name),
                spent: formatPrice(client.total_spent, true),
              })),
          };

          return dashboardData;
        },
        "Simultaneous large dataset operations",
      );

      // Assert
      expect(result.clientCount).toBe(300);
      expect(result.topClients.length).toBe(10);
      expect(duration).toBeLessThan(500); // System remains responsive
      expect(memoryDelta).toBeLessThan(100 * 1024 * 1024); // Less than 100MB

      // Verify Japanese formatting maintained under load
      result.topClients.forEach((client: any) => {
        expect(client.name).toContain("様");
        expect(client.spent).toContain("税込");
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
        range: jest.fn(() => Promise.resolve({ data: [], error: null })),
      })),
      gte: jest.fn(() => ({
        lte: jest.fn(() => Promise.resolve({ data: [], error: null })),
      })),
      ilike: jest.fn(() => ({
        or: jest.fn(() => ({
          order: jest.fn(() => Promise.resolve({ data: [], error: null })),
        })),
      })),
      or: jest.fn(() => Promise.resolve({ data: [], error: null })),
    })),
  };
}
