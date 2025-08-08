/**
 * POS Screen - 3-Section Layout System for iPad
 * Optimized for Japanese salon workflows with 60fps performance
 * Layout: Left Panel (Services/Products) | Middle Panel (Cart/Summary) | Right Panel (Payment/Calculator)
 */

import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  StyleSheet,
  Alert,
  SafeAreaView,
  StatusBar,
  Dimensions,
} from "react-native";
import { Text } from "react-native-paper";
import { JapaneseText } from "../theme/japaneseFonts";
import { SalonXTabletTheme } from "../theme/tabletTheme";
import { JAPANESE_TERMS } from "../utils/culturalCompliance";
import { TabletButton } from "../components/ui/TabletButton";
import { POSLeftPanel, POSItem } from "../components/pos/POSLeftPanel";
import { POSMiddlePanel, CartItem } from "../components/pos/POSMiddlePanel";
import { POSRightPanel, PaymentMethod } from "../components/pos/POSRightPanel";
import TransactionSuccessModal from "../components/pos/TransactionSuccessModal";
import CashDrawerManager from "../components/pos/CashDrawerManager";
import StaffSelectionModal from "../components/pos/StaffSelectionModal";
import AppointmentIntegrationPanel from "../components/pos/AppointmentIntegrationPanel";
import ClientSelectionModal from "../components/pos/ClientSelectionModal";
import EODReconciliationModal, {
  type EODData,
} from "../components/pos/EODReconciliationModal";
import POSLockScreen, {
  type EODSummaryData,
} from "../components/pos/POSLockScreen";
import useStaffManagement from "../hooks/useStaffManagement";
import usePOSAppointments from "../hooks/usePOSAppointments";
import ClientService from "../services/ClientService";
import EODService from "../services/EODService";
import TransactionService from "../services/TransactionService";
import { moderateScale } from "react-native-size-matters";
import * as Haptics from "expo-haptics";

// Import types from database and shared types
import type { Database } from "../../../../supabase/database.types";
import type { BusinessClient } from "@salonx/shared-types";
type Service = Database["public"]["Tables"]["services"]["Row"];
type Product = Database["public"]["Tables"]["products"]["Row"];

// Screen dimensions for responsive layout with tablet optimization
const getScreenDimensions = () => {
  const { width, height } = Dimensions.get("window");
  const isLandscape = width > height;
  const isTablet = Math.min(width, height) > 600; // iPad detection

  return {
    width,
    height,
    isLandscape,
    isTablet,
    aspectRatio: width / height,
    // Minimum section widths for usability
    minLeftPanelWidth: moderateScale(280),
    minMiddlePanelWidth: moderateScale(320),
    minRightPanelWidth: moderateScale(300),
  };
};

// Mock data for demonstration (in real app, would come from Supabase)
const mockServices: Service[] = [
  {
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
  },
  {
    id: "svc-2",
    salon_id: "salon-1",
    category_id: null,
    name: "カラー",
    name_kana: "からー",
    description: "ヘアカラーリング",
    price: 8000,
    duration_minutes: 120,
    is_active: true,
    display_order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    created_by: null,
  },
  {
    id: "svc-3",
    salon_id: "salon-1",
    category_id: null,
    name: "パーマ",
    name_kana: "ぱーま",
    description: "パーマネントウェーブ",
    price: 12000,
    duration_minutes: 180,
    is_active: true,
    display_order: 3,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    created_by: null,
  },
  {
    id: "svc-4",
    salon_id: "salon-1",
    category_id: null,
    name: "シャンプー・ブロー",
    name_kana: "しゃんぷー・ぶろー",
    description: "シャンプーとブロードライ",
    price: 2500,
    duration_minutes: 30,
    is_active: true,
    display_order: 4,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    created_by: null,
  },
];

const mockProducts: Product[] = [
  {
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
  },
  {
    id: "prd-2",
    salon_id: "salon-1",
    name: "トリートメント",
    name_kana: "とりーとめんと",
    sku: "TRT-001",
    barcode: null,
    category: "ヘアケア",
    description: "ディープトリートメント",
    cost_price: 2000,
    retail_price: 4500,
    supplier_id: null,
    is_trackable: true,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    created_by: null,
  },
  {
    id: "prd-3",
    salon_id: "salon-1",
    name: "ヘアワックス",
    name_kana: "へあわっくす",
    sku: "WAX-001",
    barcode: null,
    category: "スタイリング",
    description: "ナチュラルワックス",
    cost_price: 1200,
    retail_price: 2800,
    supplier_id: null,
    is_trackable: true,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    created_by: null,
  },
];

const POSScreen: React.FC = () => {
  // State management for 3-section coordination
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCashDrawerModalVisible, setIsCashDrawerModalVisible] =
    useState(false);
  const [cashDrawerOperation, setCashDrawerOperation] = useState<
    "open" | "manual_open" | "end_of_day"
  >("open");
  const [isProcessing, setIsProcessing] = useState(false);

  // Transaction success modal state
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [transactionDetails, setTransactionDetails] = useState<any>(null);
  const [clientProfile] = useState<any>(null); // Mock client profile - would come from selection

  // Staff selection modal state
  const [showStaffModal, setShowStaffModal] = useState(false);

  // Client selection modal state
  const [showClientModal, setShowClientModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<BusinessClient | null>(
    null,
  );

  // Appointment integration panel visibility
  const [showAppointmentPanel, setShowAppointmentPanel] = useState(true);

  // EOD (End of Day) state
  const [showEODModal, setShowEODModal] = useState(false);
  const [isPOSLocked, setIsPOSLocked] = useState(false);
  const [eodSummary, setEODSummary] = useState<EODSummaryData | null>(null);

  // Staff management hook
  const {
    staffList,
    selectedStaff,
    loading: staffLoading,
    selectStaff,
    clearStaffSelection,
    refreshStaffList,
    setStaffFromAppointment,
  } = useStaffManagement();

  // POS appointments hook
  const {
    appointments,
    selectedAppointment,
    loading: appointmentsLoading,
    selectAppointment,
    clearAppointmentSelection,
    refreshAppointments,
    getPrePopulatedCartItems,
    getSelectedClient,
    getSelectedStaff,
  } = usePOSAppointments();

  // Responsive layout calculations with memoization
  const screenDimensions = useMemo(() => getScreenDimensions(), []);
  const { isLandscape, isTablet } = screenDimensions;

  // Add item to cart
  const addToCart = useCallback(
    (item: POSItem) => {
      if (isProcessing) return;

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      setCart((prevCart) => {
        const existingItem = prevCart.find(
          (cartItem) => cartItem.id === item.id,
        );

        if (existingItem) {
          // Increment quantity for existing item
          const newQuantity = existingItem.quantity + 1;
          const originalTotal = item.price * newQuantity;
          const discountAmount = existingItem.discountPercentage
            ? Math.floor(
                originalTotal * (existingItem.discountPercentage / 100),
              )
            : 0;
          const finalPrice = originalTotal - discountAmount;

          return prevCart.map((cartItem) =>
            cartItem.id === item.id
              ? {
                  ...cartItem,
                  quantity: newQuantity,
                  totalPrice: originalTotal,
                  finalPrice: finalPrice,
                }
              : cartItem,
          );
        } else {
          // Add new item to cart
          return [
            ...prevCart,
            {
              ...item,
              quantity: 1,
              totalPrice: item.price,
              finalPrice: item.price,
            },
          ];
        }
      });
    },
    [isProcessing],
  );

  // Remove item from cart
  const removeFromCart = useCallback(
    (itemId: string) => {
      if (isProcessing) return;

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setCart((prevCart) => prevCart.filter((item) => item.id !== itemId));
    },
    [isProcessing],
  );

  // Update item quantity
  const updateQuantity = useCallback(
    (itemId: string, newQuantity: number) => {
      if (isProcessing) return;

      if (newQuantity <= 0) {
        removeFromCart(itemId);
        return;
      }

      setCart((prevCart) =>
        prevCart.map((cartItem) => {
          if (cartItem.id === itemId) {
            const basePrice = cartItem.price; // Use original unit price
            const originalTotal = basePrice * newQuantity;
            const discountAmount = cartItem.discountPercentage
              ? Math.floor(originalTotal * (cartItem.discountPercentage / 100))
              : 0;
            const finalPrice = originalTotal - discountAmount;

            return {
              ...cartItem,
              quantity: newQuantity,
              totalPrice: originalTotal,
              finalPrice: finalPrice,
            };
          }
          return cartItem;
        }),
      );
    },
    [isProcessing, removeFromCart],
  );

  // Apply discount to cart item
  const applyItemDiscount = useCallback(
    (itemId: string, discountPercentage: number) => {
      if (isProcessing) return;

      setCart((prevCart) =>
        prevCart.map((cartItem) => {
          if (cartItem.id === itemId) {
            const originalTotal = cartItem.price * cartItem.quantity;
            const discountAmount =
              discountPercentage > 0
                ? Math.floor(originalTotal * (discountPercentage / 100))
                : 0;
            const finalPrice = originalTotal - discountAmount;

            return {
              ...cartItem,
              discountPercentage:
                discountPercentage > 0 ? discountPercentage : undefined,
              discountAmount: discountAmount > 0 ? discountAmount : undefined,
              totalPrice: originalTotal,
              finalPrice: finalPrice,
            };
          }
          return cartItem;
        }),
      );

      if (discountPercentage > 0) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    },
    [isProcessing],
  );

  // Clear entire cart
  const clearCart = useCallback(() => {
    if (isProcessing) return;

    Alert.alert("カートをクリア", "すべての商品をカートから削除しますか？", [
      { text: "キャンセル", style: "cancel" },
      {
        text: "削除",
        style: "destructive",
        onPress: () => {
          setCart([]);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        },
      },
    ]);
  }, [isProcessing]);

  // Calculate cart total for payment panel
  const cartTotal = useMemo(() => {
    const subtotal = cart.reduce(
      (sum, item) => sum + (item.finalPrice || item.totalPrice),
      0,
    );
    const tax = Math.floor(subtotal * 0.1); // 10% consumption tax
    return subtotal + tax;
  }, [cart]);

  // Handle payment completion - BSM POS-001 Implementation with enhanced transaction service
  const handlePaymentComplete = useCallback(
    async (
      method: PaymentMethod,
      paidAmount?: number,
      changeAmount?: number,
    ) => {
      // CRITICAL: Validate client selection before payment
      if (!selectedClient) {
        Alert.alert("エラー", "お客様を選択してください", [
          { text: "OK", style: "default" },
        ]);
        return;
      }

      // CRITICAL: Validate staff selection before payment
      if (!selectedStaff) {
        Alert.alert("エラー", "スタッフを選択してください", [
          { text: "OK", style: "default" },
        ]);
        return;
      }

      // CRITICAL: Validate cart has items
      if (cart.length === 0) {
        Alert.alert("エラー", "カートに商品がありません", [
          { text: "OK", style: "default" },
        ]);
        return;
      }

      setIsProcessing(true);

      try {
        // BSM POS-001: Prepare transaction items with proper Japanese tax calculation
        const subtotal = cart.reduce((sum, item) => sum + item.finalPrice, 0);
        const taxAmount = Math.floor(subtotal * 0.1); // Japanese 10% consumption tax
        const discountAmount = cart.reduce(
          (sum, item) => sum + (item.discountAmount || 0),
          0,
        );
        const totalAmount = subtotal + taxAmount;

        const transactionItems = cart.map((item) => ({
          type: item.type as "service" | "product",
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          unitPrice: item.price,
          discountAmount: item.discountAmount || 0,
          totalPrice: item.finalPrice,
          taxRate: 0.1, // 10% Japanese consumption tax
          staffId: item.type === "service" ? selectedStaff.id : undefined,
          metadata: {
            originalPrice: item.price,
            discountPercentage: item.discountPercentage,
          },
        }));

        // BSM POS-001: Create atomic transaction with appointment linking
        const result =
          await TransactionService.createTransactionWithAppointment({
            clientId: selectedClient.id,
            appointmentId: selectedAppointment?.id,
            items: transactionItems,
            subtotal,
            taxAmount,
            discountAmount,
            totalAmount,
            paymentMethod: method === "cash" ? "cash" : "card",
            paymentStatus: "completed",
            amountReceived: paidAmount,
            changeGiven: changeAmount,
            staffId: selectedStaff.id,
            notes: `POS transaction - ${method} payment${selectedAppointment ? ` linked to appointment ${selectedAppointment.id}` : ""}`,
            syncStatus: "pending",
          });

        if (!result.success || !result.transaction) {
          throw new Error(result.error || "取引作成に失敗しました");
        }

        // BSM POS-002: Handle product inventory deduction (handled automatically in TransactionService)
        console.log("Transaction created successfully:", result.transaction.id);

        // Update client service history (for loyalty tracking)
        if (selectedClient && cart.length > 0) {
          try {
            await ClientService.addServiceHistoryEntry({
              clientId: selectedClient.id,
              transactionId: result.transaction.id!,
              items: cart,
              totalAmount: result.transaction.totalAmount,
              paymentMethod: method,
              staffId: selectedStaff.id,
              type: "pos_transaction",
            });
            console.log(
              "Service history updated for お客様:",
              selectedClient.formalName,
            );
          } catch (error) {
            console.warn("Service history update warning:", error);
            // Don't block transaction completion for non-critical history errors
          }
        }

        // Create enhanced transaction details for success modal
        const details = {
          id: result.transaction.id!,
          totalAmount: result.transaction.totalAmount,
          paymentMethod: method,
          paidAmount,
          changeAmount,
          receiptNumber: result.receiptNumber,
          items: cart.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            price: item.finalPrice,
            type: item.type,
          })),
          appointmentLinked: result.appointmentLinked,
          taxAmount,
          subtotal,
        };

        setTransactionDetails(details);
        setIsProcessing(false);
        setShowSuccessModal(true);

        // Success haptic feedback
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (error) {
        console.error("Payment processing failed:", error);
        setIsProcessing(false);

        Alert.alert(
          "決済エラー",
          `申し訳ございません、決済処理中にエラーが発生しました。\n\n${error instanceof Error ? error.message : "システムエラー"}\n\n※ オフライン決済として処理されます`,
          [
            { text: "OK", style: "default" },
            {
              text: "リトライ",
              style: "default",
              onPress: () =>
                handlePaymentComplete(method, paidAmount, changeAmount),
            },
          ],
        );
      }
    },
    [cart, cartTotal, selectedClient, selectedStaff, selectedAppointment],
  );

  // Handle cash drawer operations
  const handleOpenCashDrawer = useCallback(
    (operation: "open" | "manual_open" | "end_of_day" = "open") => {
      setCashDrawerOperation(operation);
      setIsCashDrawerModalVisible(true);
    },
    [],
  );

  // Handle cash drawer opened successfully
  const handleCashDrawerOpened = useCallback(() => {
    console.log("Cash drawer opened for operation:", cashDrawerOperation);
    // In real app, would interface with cash drawer hardware
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  }, [cashDrawerOperation]);

  // Handle transaction success modal completion
  const handleTransactionComplete = useCallback(() => {
    // Clear cart after successful transaction
    setCart([]);
    setShowSuccessModal(false);
    setTransactionDetails(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  }, []);

  // Handle email sent callback
  const handleEmailSent = useCallback(() => {
    console.log("Receipt email sent successfully");
  }, []);

  // Handle staff selection
  const handleStaffSelection = useCallback(
    async (staff: any) => {
      await selectStaff(staff);
      setShowStaffModal(false);
    },
    [selectStaff],
  );

  // Handle staff modal open
  const handleStaffModalOpen = useCallback(() => {
    setShowStaffModal(true);
  }, []);

  // Handle staff modal close
  const handleStaffModalClose = useCallback(() => {
    setShowStaffModal(false);
  }, []);

  // Handle client selection
  const handleClientSelection = useCallback((client: BusinessClient) => {
    setSelectedClient(client);
    setShowClientModal(false);
  }, []);

  // Handle client modal open
  const handleClientModalOpen = useCallback(() => {
    setShowClientModal(true);
  }, []);

  // Handle client modal close
  const handleClientModalClose = useCallback(() => {
    setShowClientModal(false);
  }, []);

  // Handle appointment selection
  const handleAppointmentSelection = useCallback(
    async (appointment: any) => {
      selectAppointment(appointment);

      // Auto-populate staff from appointment
      if (appointment.staff) {
        await setStaffFromAppointment(appointment.staffId);
      }

      // Auto-populate client from appointment
      if (appointment.client) {
        // Convert appointment client to BusinessClient format
        const appointmentClient: BusinessClient = {
          id: appointment.clientId,
          salonId: appointment.salonId,
          familyName: appointment.client.familyName || "",
          givenName: appointment.client.givenName || "",
          nameRomaji: appointment.client.nameRomaji || "",
          phone: appointment.client.phone || "",
          email: appointment.client.email,
          displayName:
            appointment.client.displayName ||
            `${appointment.client.familyName || ""} ${appointment.client.givenName || ""}`,
          formalName:
            appointment.client.formalName ||
            `${appointment.client.familyName || ""} ${appointment.client.givenName || ""} 様`,
          formattedPhone:
            appointment.client.formattedPhone || appointment.client.phone,
          totalVisits: appointment.client.totalVisits || 0,
          totalSpent: appointment.client.totalSpent || 0,
          preferences: null,
          photoConsent: false,
          marketingConsent: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          loyaltyLevel: appointment.client.loyaltyLevel || "new",
        };
        setSelectedClient(appointmentClient);
      }

      // Pre-populate cart with appointment services
      const prePopulatedItems = getPrePopulatedCartItems();
      if (prePopulatedItems.length > 0) {
        // Convert POS cart items to regular cart items
        const cartItems = prePopulatedItems.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          type: item.type,
          quantity: item.quantity,
          totalPrice: item.price * item.quantity,
        }));
        setCart(cartItems);
      }
    },
    [selectAppointment, setStaffFromAppointment, getPrePopulatedCartItems],
  );

  // Handle walk-in selection
  const handleWalkInSelection = useCallback(() => {
    clearAppointmentSelection();
    // Clear pre-populated items and selections for fresh walk-in
    setCart([]);
    setSelectedClient(null);
  }, [clearAppointmentSelection]);

  // Toggle appointment panel
  const toggleAppointmentPanel = useCallback(() => {
    setShowAppointmentPanel((prev) => !prev);
  }, []);

  // ============================================
  // EOD (End of Day) HANDLERS
  // ============================================

  // Handle EOD modal open
  const handleEODModalOpen = useCallback(() => {
    if (cart.length > 0) {
      Alert.alert(
        "カート内に商品があります",
        "営業終了処理を開始する前に、すべての取引を完了してください。",
        [{ text: "OK", style: "default" }],
      );
      return;
    }

    setShowEODModal(true);
  }, [cart.length]);

  // Handle EOD completion
  const handleEODComplete = useCallback(
    async (eodData: EODData) => {
      try {
        // Create EOD summary for lock screen
        const summary: EODSummaryData = {
          date: new Date().toISOString().split("T")[0],
          totalRevenue: eodData.transactionSummary.todayTotal,
          transactionCount: eodData.transactionSummary.todayCount,
          cashVariance: eodData.variance,
          staffCount: eodData.staffBreakdown.length,
          closedBy: selectedStaff?.name || "管理者",
          closedAt: new Date().toLocaleTimeString("ja-JP", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          }),
        };

        setEODSummary(summary);
        setShowEODModal(false);

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (error) {
        Alert.alert(
          "エラー",
          "申し訳ございません、営業終了処理中にエラーが発生しました",
        );
        console.error("EOD completion failed:", error);
      }
    },
    [selectedStaff],
  );

  // Handle POS lock
  const handlePOSLock = useCallback(() => {
    setIsPOSLocked(true);

    // Clear all active sessions and cart data
    setCart([]);
    setSelectedClient(null);
    clearStaffSelection();
    setShowAppointmentPanel(false);

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  }, [clearStaffSelection]);

  // Handle emergency unlock
  const handleEmergencyUnlock = useCallback(async () => {
    try {
      if (
        !selectedStaff ||
        !["manager", "owner"].includes(selectedStaff.role)
      ) {
        Alert.alert("エラー", "申し訳ございません、管理者権限が必要です");
        return;
      }

      const success = await EODService.unlockPOSSystem(
        selectedStaff.id,
        "emergency_unlock",
      );

      if (success) {
        setIsPOSLocked(false);
        setEODSummary(null);

        Alert.alert(
          "緊急ロック解除",
          "POSシステムのロックが解除されました。\n限定的な機能が利用可能です。",
          [{ text: "OK", style: "default" }],
        );

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Alert.alert("エラー", "申し訳ございません、ロック解除に失敗しました");
      }
    } catch (error) {
      Alert.alert(
        "エラー",
        "申し訳ございません、緊急ロック解除中にエラーが発生しました",
      );
      console.error("Emergency unlock failed:", error);
    }
  }, [selectedStaff]);

  // Handle new day start
  const handleNewDayStart = useCallback(() => {
    setIsPOSLocked(false);
    setEODSummary(null);

    // Reset all state for new business day
    setCart([]);
    setSelectedClient(null);
    clearStaffSelection();
    setShowAppointmentPanel(true);

    Alert.alert("新しい営業日開始", "新しい営業日が開始されました。", [
      { text: "OK", style: "default" },
    ]);

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [clearStaffSelection]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={SalonXTabletTheme.colors.surface}
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <JapaneseText style={styles.headerTitle} weight="bold">
            POS レジシステム
          </JapaneseText>
          <Text style={styles.headerSubtitle}>
            {isPOSLocked ? "営業終了・システムロック中" : "営業中・00:18"}
          </Text>
        </View>
        <View style={styles.headerMiddle}>
          {/* Staff Selection Button */}
          <TabletButton
            size="medium"
            variant={selectedStaff ? "primary" : "outline"}
            onPress={handleStaffModalOpen}
            icon="account"
            style={styles.staffButton}
            disabled={isProcessing || staffLoading || isPOSLocked}
          >
            {selectedStaff ? selectedStaff.name : "スタッフ未選択"}
          </TabletButton>

          {/* Client Selection Button */}
          <TabletButton
            size="medium"
            variant={selectedClient ? "primary" : "outline"}
            onPress={handleClientModalOpen}
            icon="account-heart"
            style={styles.clientButton}
            disabled={isProcessing || isPOSLocked}
          >
            {selectedClient ? selectedClient.displayName : "お客様未選択"}
          </TabletButton>

          {/* Appointment Panel Toggle */}
          <TabletButton
            size="medium"
            variant="outline"
            onPress={toggleAppointmentPanel}
            icon={showAppointmentPanel ? "calendar-check" : "calendar"}
            style={styles.appointmentToggle}
            disabled={isProcessing || isPOSLocked}
          >
            予約 ({appointments.length})
          </TabletButton>
        </View>
        <View style={styles.headerRight}>
          <TabletButton
            size="medium"
            variant="outline"
            onPress={() => handleOpenCashDrawer("manual_open")}
            icon="cash-register"
            style={styles.drawerButton}
            disabled={isProcessing || isPOSLocked}
          >
            ドロワーを開く
          </TabletButton>

          <TabletButton
            size="medium"
            variant="warning"
            onPress={handleEODModalOpen}
            icon="calendar-clock"
            style={styles.eodButton}
            disabled={isProcessing || isPOSLocked}
          >
            営業終了
          </TabletButton>
        </View>
      </View>

      {/* Main POS Content - Only show if not locked */}
      {!isPOSLocked && (
        <>
          {/* Appointment Integration Panel */}
          {showAppointmentPanel && (
            <View style={styles.appointmentPanelContainer}>
              <AppointmentIntegrationPanel
                appointments={appointments}
                selectedAppointmentId={selectedAppointment?.id || null}
                onAppointmentSelected={handleAppointmentSelection}
                onWalkInSelected={handleWalkInSelection}
                loading={appointmentsLoading}
                onRefresh={refreshAppointments}
                showWalkInOption={true}
              />
            </View>
          )}

          {/* 3-Section Layout */}
          <View style={styles.mainContent(screenDimensions)}>
            {/* Left Panel - Services/Products Selection */}
            <View style={styles.leftSection(screenDimensions)}>
              <POSLeftPanel
                services={mockServices}
                products={mockProducts}
                onAddToCart={addToCart}
                disabled={isProcessing}
              />
            </View>

            {/* Middle Panel - Cart & Transaction Summary */}
            <View style={styles.middleSection(screenDimensions)}>
              <POSMiddlePanel
                cart={cart}
                onRemoveFromCart={removeFromCart}
                onUpdateQuantity={updateQuantity}
                onApplyItemDiscount={applyItemDiscount}
                onClearCart={clearCart}
                disabled={isProcessing}
              />
            </View>

            {/* Right Panel - Payment Methods & Calculator */}
            <View style={styles.rightSection(screenDimensions)}>
              <POSRightPanel
                totalAmount={cartTotal}
                onPaymentComplete={handlePaymentComplete}
                disabled={isProcessing}
                isCartEmpty={cart.length === 0}
              />
            </View>
          </View>
        </>
      )}

      {/* Cash Drawer Manager Modal */}
      <CashDrawerManager
        visible={isCashDrawerModalVisible}
        onDismiss={() => setIsCashDrawerModalVisible(false)}
        onDrawerOpened={handleCashDrawerOpened}
        operationType={cashDrawerOperation}
      />

      {/* Transaction Success Modal */}
      {transactionDetails && (
        <TransactionSuccessModal
          visible={showSuccessModal}
          onDismiss={() => setShowSuccessModal(false)}
          transactionDetails={transactionDetails}
          clientProfile={clientProfile}
          onEmailSent={handleEmailSent}
          onComplete={handleTransactionComplete}
        />
      )}

      {/* Staff Selection Modal */}
      <StaffSelectionModal
        visible={showStaffModal}
        staffList={staffList}
        selectedStaffId={selectedStaff?.id || null}
        appointmentStaffId={selectedAppointment?.staffId || null}
        onStaffSelected={handleStaffSelection}
        onDismiss={handleStaffModalClose}
        loading={staffLoading}
        disabled={isProcessing}
      />

      {/* Client Selection Modal */}
      <ClientSelectionModal
        visible={showClientModal}
        onDismiss={handleClientModalClose}
        onClientSelect={handleClientSelection}
        selectedClientId={selectedClient?.id || null}
        showCreateOption={true}
        title="お客様を選択してください"
        placeholder="お客様のお名前・電話番号で検索"
      />

      {/* EOD Reconciliation Modal */}
      <EODReconciliationModal
        visible={showEODModal}
        onDismiss={() => setShowEODModal(false)}
        onEODComplete={handleEODComplete}
        onPOSLocked={handlePOSLock}
      />

      {/* POS Lock Screen Overlay */}
      {isPOSLocked && (
        <POSLockScreen
          isLocked={isPOSLocked}
          eodSummary={eodSummary}
          onEmergencyUnlock={handleEmergencyUnlock}
          onNewDayStart={handleNewDayStart}
          showEmergencyUnlock={true}
          showNewDayStart={false} // Only allow new day start from admin interface
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: SalonXTabletTheme.spacing.lg,
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: SalonXTabletTheme.colors.outline,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerLeft: {
    flex: 1,
  },
  headerMiddle: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(12),
    flex: 2,
    justifyContent: "center",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    justifyContent: "flex-end",
  },
  headerTitle: {
    fontSize: moderateScale(24),
    color: SalonXTabletTheme.colors.onSurface,
  },
  headerSubtitle: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginTop: 4,
  },
  staffButton: {
    marginVertical: 0,
    minWidth: moderateScale(160),
  },
  clientButton: {
    marginVertical: 0,
    minWidth: moderateScale(160),
  },
  appointmentToggle: {
    marginVertical: 0,
    minWidth: moderateScale(120),
  },
  drawerButton: {
    marginVertical: 0,
  },
  eodButton: {
    marginVertical: 0,
    marginLeft: moderateScale(8),
  },
  appointmentPanelContainer: {
    height: moderateScale(160),
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    borderBottomWidth: 1,
    borderBottomColor: SalonXTabletTheme.colors.outline,
  },
  // Dynamic styles based on screen dimensions
  mainContent: (dimensions: ReturnType<typeof getScreenDimensions>) => ({
    flex: 1,
    flexDirection: dimensions.isLandscape ? "row" : "column",
    padding: SalonXTabletTheme.spacing.md,
    gap: SalonXTabletTheme.spacing.md,
  }),
  leftSection: (dimensions: ReturnType<typeof getScreenDimensions>) => ({
    flex: dimensions.isLandscape ? 2 : 1,
    minWidth: dimensions.isLandscape ? dimensions.minLeftPanelWidth : undefined,
    maxWidth: dimensions.isLandscape ? dimensions.width * 0.45 : undefined,
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderRadius: moderateScale(12),
    padding: SalonXTabletTheme.spacing.md,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  }),
  middleSection: (dimensions: ReturnType<typeof getScreenDimensions>) => ({
    flex: dimensions.isLandscape ? 1.5 : 1,
    minWidth: dimensions.isLandscape
      ? dimensions.minMiddlePanelWidth
      : undefined,
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderRadius: moderateScale(12),
    padding: SalonXTabletTheme.spacing.md,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  }),
  rightSection: (dimensions: ReturnType<typeof getScreenDimensions>) => ({
    flex: dimensions.isLandscape ? 1.2 : 1,
    minWidth: dimensions.isLandscape
      ? dimensions.minRightPanelWidth
      : undefined,
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderRadius: moderateScale(12),
    padding: SalonXTabletTheme.spacing.md,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  }),
});

export default POSScreen;
