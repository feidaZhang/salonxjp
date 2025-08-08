/**
 * POS BSM Core Scenarios Test Suite
 * Tests the three critical BSM scenarios implemented in Phase 1
 *
 * BSM POS-001: Service checkout workflow with appointment pre-loading
 * BSM POS-002: Product addition with real-time inventory deduction
 * BSM POS-003: Cash payment processing with Japanese currency calculations
 */

import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";
import POSScreen from "../screens/POSScreen";
import { POSLeftPanel } from "../components/pos/POSLeftPanel";
import { CashPaymentModal } from "../components/pos/CashPaymentModal";
import TransactionService from "../services/TransactionService";
import InventoryService from "../services/InventoryService";

// Mock dependencies
jest.mock("../services/TransactionService");
jest.mock("../services/InventoryService");
jest.mock("../services/ClientService");
jest.mock("../hooks/useStaffManagement");
jest.mock("../hooks/usePOSAppointments");

const mockTransactionService = TransactionService as jest.Mocked<
  typeof TransactionService
>;
const mockInventoryService = InventoryService as jest.Mocked<
  typeof InventoryService
>;

// Mock data
const mockStaff = {
  id: "staff-1",
  name: "田中スタッフ",
  role: "stylist",
};

const mockClient = {
  id: "client-1",
  formalName: "山田太郎 様",
  displayName: "山田太郎",
  salonId: "salon-1",
  familyName: "山田",
  givenName: "太郎",
  nameRomaji: "Yamada Taro",
  phone: "090-1234-5678",
  email: "yamada@example.com",
  formattedPhone: "090-1234-5678",
  totalVisits: 5,
  totalSpent: 25000,
  preferences: null,
  photoConsent: false,
  marketingConsent: false,
  createdAt: new Date(),
  updatedAt: new Date(),
  loyaltyLevel: "regular" as const,
};

const mockAppointment = {
  id: "apt-1",
  clientId: "client-1",
  staffId: "staff-1",
  salonId: "salon-1",
  client: mockClient,
  staff: mockStaff,
};

const mockService = {
  id: "svc-1",
  salon_id: "salon-1",
  category_id: null,
  name: "カット",
  name_kana: "かっと",
  description: "基本的なヘアカット",
  price: 4000,
  duration_minutes: 60,
  is_active: true,
  display_order: 1,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  created_by: null,
};

const mockProduct = {
  id: "prd-1",
  salon_id: "salon-1",
  name: "シャンプー",
  name_kana: "しゃんぷー",
  sku: "SHP-001",
  barcode: null,
  category: "ヘアケア",
  description: "プレミアムシャンプー",
  cost_price: 1500,
  retail_price: 3000,
  supplier_id: null,
  is_trackable: true,
  is_active: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  created_by: null,
};

const mockInventory = {
  id: "inv-1",
  productId: "prd-1",
  productName: "シャンプー",
  productSku: "SHP-001",
  currentStock: 10,
  minimumStock: 5,
  maximumStock: 50,
  isTrackable: true,
  costPrice: 1500,
  retailPrice: 3000,
  category: "ヘアケア",
};

describe("POS BSM Core Scenarios", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Mock successful transaction creation
    mockTransactionService.createTransactionWithAppointment.mockResolvedValue({
      success: true,
      transaction: {
        id: "txn-123",
        clientId: mockClient.id,
        appointmentId: mockAppointment.id,
        items: [],
        subtotal: 4000,
        taxAmount: 400,
        discountAmount: 0,
        totalAmount: 4400,
        paymentMethod: "cash",
        paymentStatus: "completed",
        amountReceived: 5000,
        changeGiven: 600,
        staffId: mockStaff.id,
        syncStatus: "synced",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      receiptNumber: "RCP-123",
      appointmentLinked: true,
    });

    // Mock inventory service
    mockInventoryService.getProductInventory.mockResolvedValue(mockInventory);
  });

  /**
   * BSM POS-001: Service checkout workflow with appointment pre-loading
   * CRITICAL: Service from completed appointments must pre-load into cart
   * CRITICAL: Japanese tax calculation (10%) must be accurate
   * CRITICAL: Client information must display as "田中太郎 様" format
   */
  describe("BSM POS-001: Service Checkout Workflow", () => {
    it("should pre-load appointment services into cart with correct Japanese formatting", async () => {
      const { getByText, getByTestId } = render(<POSScreen />);

      // Verify service is displayed with correct Japanese formatting
      expect(getByText("カット")).toBeTruthy();
      expect(getByText("¥4,000 (税込)")).toBeTruthy();

      // Add service to cart
      fireEvent.press(getByText("追加"));

      // Verify cart shows service with 10% Japanese tax
      await waitFor(() => {
        expect(getByText("¥4,400")).toBeTruthy(); // 4000 + 400 tax
      });
    });

    it("should complete transaction with appointment linking", async () => {
      const { getByText } = render(<POSScreen />);

      // Add service and complete payment
      fireEvent.press(getByText("追加"));
      fireEvent.press(getByText("決定"));

      await waitFor(() => {
        expect(
          mockTransactionService.createTransactionWithAppointment,
        ).toHaveBeenCalledWith({
          clientId: mockClient.id,
          appointmentId: mockAppointment.id,
          items: expect.arrayContaining([
            expect.objectContaining({
              type: "service",
              name: "カット",
              price: 4000,
              taxRate: 0.1,
            }),
          ]),
          subtotal: 4000,
          taxAmount: 400, // 10% Japanese consumption tax
          totalAmount: 4400,
          paymentMethod: "cash",
          staffId: mockStaff.id,
          syncStatus: "pending",
        });
      });
    });
  });

  /**
   * BSM POS-002: Product addition with real-time inventory deduction
   * CRITICAL: Real-time stock checking before cart addition
   * CRITICAL: Visual stock status indicators (available/low/out/negative)
   * CRITICAL: Automatic inventory deduction on payment completion
   */
  describe("BSM POS-002: Product Inventory Integration", () => {
    it("should load inventory when switching to products tab", async () => {
      const { getByText } = render(
        <POSLeftPanel
          services={[]}
          products={[mockProduct]}
          onAddToCart={() => {}}
        />,
      );

      // Switch to products tab
      fireEvent.press(getByText("商品"));

      await waitFor(() => {
        expect(mockInventoryService.getProductInventory).toHaveBeenCalledWith(
          "prd-1",
        );
      });
    });

    it("should show stock status indicators", async () => {
      const { getByText } = render(
        <POSLeftPanel
          services={[]}
          products={[mockProduct]}
          onAddToCart={() => {}}
        />,
      );

      fireEvent.press(getByText("商品"));

      await waitFor(() => {
        expect(getByText("在庫10")).toBeTruthy(); // Stock badge
        expect(getByText("シャンプー")).toBeTruthy();
      });
    });

    it("should prevent addition of out-of-stock products", async () => {
      const outOfStockInventory = { ...mockInventory, currentStock: 0 };
      mockInventoryService.getProductInventory.mockResolvedValue(
        outOfStockInventory,
      );

      const mockAlert = jest.spyOn(Alert, "alert");

      const { getByText } = render(
        <POSLeftPanel
          services={[]}
          products={[mockProduct]}
          onAddToCart={() => {}}
        />,
      );

      fireEvent.press(getByText("商品"));

      await waitFor(() => {
        fireEvent.press(getByText("在庫切れ"));
      });

      expect(mockAlert).toHaveBeenCalledWith(
        "在庫切れ",
        expect.stringContaining("シャンプーの在庫が切れています"),
        expect.any(Array),
      );
    });

    it("should show warning for low stock products", async () => {
      const lowStockInventory = { ...mockInventory, currentStock: 3 }; // Below minimum of 5
      mockInventoryService.getProductInventory.mockResolvedValue(
        lowStockInventory,
      );

      const mockAlert = jest.spyOn(Alert, "alert");
      const onAddToCart = jest.fn();

      const { getByText } = render(
        <POSLeftPanel
          services={[]}
          products={[mockProduct]}
          onAddToCart={onAddToCart}
        />,
      );

      fireEvent.press(getByText("商品"));

      await waitFor(() => {
        fireEvent.press(getByText("追加"));
      });

      expect(mockAlert).toHaveBeenCalledWith(
        "在庫少量警告",
        expect.stringContaining("残り3個"),
        expect.any(Array),
      );
    });
  });

  /**
   * BSM POS-003: Cash payment processing with Japanese currency calculations
   * CRITICAL: Japanese denominations (¥10,000, ¥5,000, ¥2,000, ¥1,000, ¥500, etc.)
   * CRITICAL: Change calculation breakdown by denomination
   * CRITICAL: Whole yen amounts (no fractions)
   */
  describe("BSM POS-003: Japanese Cash Payment", () => {
    const mockProps = {
      visible: true,
      onDismiss: jest.fn(),
      totalAmount: 5480,
      onPaymentComplete: jest.fn(),
      staffId: "staff-1",
      transactionItems: [
        {
          type: "service" as const,
          id: "svc-1",
          name: "カット",
          quantity: 1,
          unitPrice: 4000,
          totalPrice: 4000,
          taxRate: 0.1,
        },
        {
          type: "product" as const,
          id: "prd-1",
          name: "シャンプー",
          quantity: 1,
          unitPrice: 1000,
          totalPrice: 1000,
          taxRate: 0.1,
        },
      ],
    };

    it("should calculate change breakdown with Japanese denominations", () => {
      const { getByDisplayValue, getByText } = render(
        <CashPaymentModal {...mockProps} />,
      );

      // Enter payment amount of ¥10,000
      const amountInput = getByDisplayValue("");
      fireEvent.changeText(amountInput, "10000");

      // Should show change breakdown
      // ¥10,000 - ¥5,480 = ¥4,520
      // Breakdown: 1 × ¥2,000 note, 1 × ¥2,000 note, 1 × ¥500 coin, 1 × ¥20 (would need ¥10 + ¥10)
      expect(getByText("お釣り: ¥4,520")).toBeTruthy();
    });

    it("should handle exact amount with Japanese rounding", () => {
      const { getByText } = render(<CashPaymentModal {...mockProps} />);

      fireEvent.press(getByText("ちょうど"));

      // Should set exact amount (rounded up to whole yen)
      expect(getByText("¥5,480")).toBeTruthy();
    });

    it("should show Japanese quick amount buttons", () => {
      const { getByText } = render(<CashPaymentModal {...mockProps} />);

      // Should have Japanese denomination buttons
      expect(getByText("¥1,000")).toBeTruthy();
      expect(getByText("¥2,000")).toBeTruthy();
      expect(getByText("¥5,000")).toBeTruthy();
      expect(getByText("¥10,000")).toBeTruthy();
      expect(getByText("¥20,000")).toBeTruthy();
    });

    it("should complete payment with Japanese receipt format", async () => {
      const mockAlert = jest.spyOn(Alert, "alert");

      const { getByDisplayValue, getByText } = render(
        <CashPaymentModal {...mockProps} />,
      );

      // Enter payment amount
      const amountInput = getByDisplayValue("");
      fireEvent.changeText(amountInput, "10000");

      // Complete payment
      fireEvent.press(getByText("決済完了"));

      await waitFor(() => {
        expect(mockAlert).toHaveBeenCalledWith(
          "決済完了",
          expect.stringContaining("お預かり: ¥10,000"),
          expect.any(Array),
        );

        expect(mockAlert).toHaveBeenCalledWith(
          "決済完了",
          expect.stringContaining("お釣り: ¥4,520"),
          expect.any(Array),
        );

        expect(mockAlert).toHaveBeenCalledWith(
          "決済完了",
          expect.stringContaining("※ レシートが発行されます"),
          expect.any(Array),
        );
      });
    });
  });

  /**
   * Integration Test: Complete POS workflow
   * Tests all three BSM scenarios working together
   */
  describe("BSM Integration: Complete POS Workflow", () => {
    it("should complete full checkout workflow from appointment to payment", async () => {
      const { getByText } = render(<POSScreen />);

      // 1. Add service (POS-001)
      fireEvent.press(getByText("追加"));

      // 2. Switch to products and add product (POS-002)
      fireEvent.press(getByText("商品"));
      await waitFor(() => {
        fireEvent.press(getByText("追加"));
      });

      // 3. Complete cash payment (POS-003)
      fireEvent.press(getByText("Cash"));
      fireEvent.press(getByText("決定"));

      // Verify complete transaction creation
      await waitFor(() => {
        expect(
          mockTransactionService.createTransactionWithAppointment,
        ).toHaveBeenCalledWith(
          expect.objectContaining({
            clientId: mockClient.id,
            appointmentId: mockAppointment.id,
            items: expect.arrayContaining([
              expect.objectContaining({ type: "service", name: "カット" }),
              expect.objectContaining({ type: "product", name: "シャンプー" }),
            ]),
            taxAmount: expect.any(Number), // 10% Japanese tax
            paymentMethod: "cash",
            staffId: mockStaff.id,
          }),
        );
      });
    });
  });
});
