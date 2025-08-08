/**
 * Cash Payment Modal - iPad Optimized with Performance Monitoring
 * Professional cash handling with change calculation
 * Week 4 POS Core - Integrated with performance monitoring system
 */

import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from "react";
import { View, StyleSheet, Alert, Animated } from "react-native";
import {
  Modal,
  Portal,
  Card,
  Text,
  TextInput,
  IconButton,
} from "react-native-paper";
import { JapaneseText } from "../../theme/japaneseFonts";
import { SalonXTabletTheme } from "../../theme/tabletTheme";
import {
  formatPrice,
  JAPANESE_TERMS,
  getErrorMessage,
} from "../../utils/culturalCompliance";
import { TabletButton } from "../ui/TabletButton";
import { moderateScale } from "react-native-size-matters";
import * as Haptics from "expo-haptics";
import { useUnifiedPerformance } from "../../utils/performance";
import {
  TransactionService,
  TransactionItem,
} from "../../services/TransactionService";
import { CashDrawerService } from "../../services/CashDrawerService";

interface CashPaymentModalProps {
  visible: boolean;
  onDismiss: () => void;
  totalAmount: number;
  onPaymentComplete: (
    transactionId: string,
    paidAmount: number,
    changeAmount: number,
  ) => void;
  onOpenCashDrawer?: () => void;
  salonId?: string;
  staffId: string;
  customerId?: string;
  appointmentId?: string;
  transactionItems: TransactionItem[];
}

// BSM POS-003: Japanese cash denominations for efficient payment processing
const QUICK_AMOUNTS = [1000, 2000, 5000, 10000, 20000];
const JAPANESE_DENOMINATIONS = {
  notes: [10000, 5000, 2000, 1000],
  coins: [500, 100, 50, 10, 5, 1],
};

export const CashPaymentModal: React.FC<CashPaymentModalProps> = ({
  visible,
  onDismiss,
  totalAmount,
  onPaymentComplete,
  onOpenCashDrawer,
  salonId,
  staffId,
  customerId,
  appointmentId,
  transactionItems,
}) => {
  // Performance monitoring integration
  const {
    startTransaction,
    completeTransaction,
    measureOperation,
    measureCalculation,
  } = useUnifiedPerformance({ salonId, staffId });

  // State management
  const [paidAmount, setPaidAmount] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [, setShowNumpad] = useState(false);
  const [transactionId, setTransactionId] = useState<string>();

  // Animation for modal entrance
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  // Parse paid amount as number with performance monitoring
  const paidNumber = useMemo(() => {
    return measureCalculation(
      "parse_paid_amount",
      () => {
        const parsed = parseInt(paidAmount.replace(/[^\d]/g, ""));
        return isNaN(parsed) ? 0 : parsed;
      },
      { inputLength: paidAmount.length },
    );
  }, [paidAmount, measureCalculation]);

  // BSM POS-003: Calculate change with Japanese currency rules (no fractions)
  const changeAmount = useMemo(() => {
    return measureCalculation(
      "calculate_change",
      () => {
        const change = Math.max(0, paidNumber - totalAmount);
        // Ensure change is whole yen (no fractions in Japanese currency)
        return Math.floor(change);
      },
      {
        paidAmount: paidNumber,
        totalAmount,
        taxIncluded: true,
      },
    );
  }, [paidNumber, totalAmount, measureCalculation]);

  // BSM POS-003: Calculate change breakdown by denomination
  const changeBreakdown = useMemo(() => {
    if (changeAmount === 0) return null;

    let remaining = changeAmount;
    const breakdown: Array<{
      denomination: number;
      count: number;
      type: "note" | "coin";
    }> = [];

    // Notes first (largest to smallest)
    JAPANESE_DENOMINATIONS.notes.forEach((note) => {
      const count = Math.floor(remaining / note);
      if (count > 0) {
        breakdown.push({ denomination: note, count, type: "note" });
        remaining -= count * note;
      }
    });

    // Then coins (largest to smallest)
    JAPANESE_DENOMINATIONS.coins.forEach((coin) => {
      const count = Math.floor(remaining / coin);
      if (count > 0) {
        breakdown.push({ denomination: coin, count, type: "coin" });
        remaining -= count * coin;
      }
    });

    return breakdown;
  }, [changeAmount]);

  // Check if payment is sufficient
  const isPaymentSufficient = useMemo(() => {
    return paidNumber >= totalAmount;
  }, [paidNumber, totalAmount]);

  // Animate modal entrance
  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 300,
          friction: 10,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0.9);
      opacityAnim.setValue(0);
    }
  }, [visible]);

  // Reset form when modal opens and start transaction monitoring
  useEffect(() => {
    if (visible) {
      setPaidAmount("");
      setIsProcessing(false);
      setShowNumpad(false);

      // Start performance transaction
      const txnId = startTransaction(`cash_payment_${Date.now()}`);
      setTransactionId(txnId);
    }
  }, [visible, startTransaction]);

  // Handle quick amount selection
  const handleQuickAmount = useCallback((amount: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPaidAmount(amount.toString());
  }, []);

  // BSM POS-003: Handle exact amount with Japanese currency rounding
  const handleExactAmount = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Ensure exact amount is whole yen (Japanese currency has no fractions)
    const exactAmount = Math.ceil(totalAmount); // Round up to nearest yen if needed
    setPaidAmount(exactAmount.toString());
  }, [totalAmount]);

  // Format input as Japanese currency
  const formatInputAmount = useCallback((value: string) => {
    const numbers = value.replace(/[^\d]/g, "");
    if (numbers === "") return "";

    const num = parseInt(numbers);
    return new Intl.NumberFormat("ja-JP").format(num);
  }, []);

  // Handle amount input change
  const handleAmountChange = useCallback(
    (text: string) => {
      const formatted = formatInputAmount(text);
      setPaidAmount(formatted);
    },
    [formatInputAmount],
  );

  // Handle payment completion with atomic transaction system
  const handleComplete = useCallback(async () => {
    if (!isPaymentSufficient) {
      Alert.alert("エラー", "お支払い金額が不足しています", [
        { text: "OK", style: "default" },
      ]);
      return;
    }

    try {
      setIsProcessing(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

      // Measure the entire payment completion process
      await measureOperation(
        "complete_cash_payment",
        async () => {
          // Calculate transaction details
          const subtotal = transactionItems.reduce(
            (sum, item) => sum + item.totalPrice,
            0,
          );
          const taxAmount = Math.floor(subtotal * 0.1); // 10% consumption tax
          const discountAmount = 0; // No discount for now

          // Create atomic transaction
          const transactionResult = await TransactionService.createTransaction({
            clientId: customerId,
            appointmentId,
            items: transactionItems,
            subtotal,
            taxAmount,
            discountAmount,
            totalAmount,
            paymentMethod: "cash",
            paymentStatus: "completed",
            amountReceived: paidNumber,
            changeGiven: changeAmount,
            staffId,
            notes: `Cash payment - Received: ¥${paidNumber.toLocaleString()}, Change: ¥${changeAmount.toLocaleString()}`,
            syncStatus: "pending",
          });

          if (!transactionResult.success) {
            throw new Error(
              transactionResult.error || "Transaction creation failed",
            );
          }

          // Open cash drawer if handler provided
          if (onOpenCashDrawer) {
            await measureOperation(
              "open_cash_drawer",
              async () => {
                onOpenCashDrawer();
                await CashDrawerService.openDrawer();
                // Simulate drawer opening delay
                await new Promise((resolve) => setTimeout(resolve, 200));
              },
              { operationType: "cash_drawer" },
            );
          }

          // Record cash payment in drawer session
          await CashDrawerService.recordCashPayment(
            transactionResult.transaction!.id!,
            paidNumber,
            changeAmount,
          );

          // Complete payment callback with transaction ID
          onPaymentComplete(
            transactionResult.transaction!.id!,
            paidNumber,
            changeAmount,
          );

          // Return transaction for logging
          return transactionResult.transaction;
        },
        {
          paidAmount: paidNumber,
          changeAmount,
          totalAmount,
          customerId,
          appointmentId,
          itemCount: transactionItems.length,
          paymentMethod: "cash",
        },
      );

      // Complete performance transaction
      if (transactionId) {
        completeTransaction(true, undefined, {
          method: "cash",
          amount: paidNumber,
          change: changeAmount,
          atomic: true,
        });
      }

      // BSM POS-003: Enhanced success feedback with Japanese receipt format
      const changeBreakdownText =
        changeBreakdown && changeBreakdown.length > 0
          ? "\n\nお釣り内訳:\n" +
            changeBreakdown
              .map(
                (item) =>
                  `¥${item.denomination.toLocaleString()} × ${item.count}枚`,
              )
              .join("\n")
          : "";

      Alert.alert(
        "決済完了",
        `${JAPANESE_TERMS.thankYou}\n\nお預かり: ${formatPrice(paidNumber, false)}\nお釣り: ${formatPrice(changeAmount, false)}${changeBreakdownText}\n\n※ 在庫が自動更新されました\n※ レシートが発行されます`,
        [
          {
            text: "OK",
            onPress: () => {
              onDismiss();
              setIsProcessing(false);
            },
          },
        ],
      );
    } catch (error) {
      setIsProcessing(false);

      // Complete transaction with error
      if (transactionId) {
        completeTransaction(
          false,
          error instanceof Error ? error.message : "Payment failed",
        );
      }

      // Show specific error message
      const errorMessage =
        error instanceof Error ? error.message : getErrorMessage("generic");

      Alert.alert(
        "エラー",
        `${errorMessage}\n\n※ オフライン処理に切り替わります`,
        [{ text: "OK", style: "default" }],
      );

      console.error("Cash payment processing failed:", error);
    }
  }, [
    isPaymentSufficient,
    paidNumber,
    changeAmount,
    totalAmount,
    customerId,
    appointmentId,
    transactionItems,
    staffId,
    transactionId,
    onPaymentComplete,
    onOpenCashDrawer,
    onDismiss,
    measureOperation,
    completeTransaction,
  ]);

  // Handle cancel
  const handleCancel = useCallback(() => {
    Alert.alert("決済をキャンセル", "決済処理を中止しますか？", [
      { text: "いいえ", style: "cancel" },
      {
        text: "はい",
        style: "destructive",
        onPress: () => {
          onDismiss();
          setPaidAmount("");
          setIsProcessing(false);
        },
      },
    ]);
  }, [onDismiss]);

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={handleCancel}
        contentContainerStyle={styles.modalContainer}
        dismissable={!isProcessing}
      >
        <Animated.View
          style={[
            styles.modalContent,
            {
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}
        >
          <Card style={styles.paymentCard} mode="elevated">
            {/* Header */}
            <Card.Title
              title="現金決済"
              titleStyle={styles.modalTitle}
              subtitle={`${JAPANESE_TERMS.total}: ${formatPrice(totalAmount, true)}`}
              subtitleStyle={styles.modalSubtitle}
              right={() => (
                <IconButton
                  icon="close"
                  size={moderateScale(24)}
                  onPress={handleCancel}
                  disabled={isProcessing}
                />
              )}
            />

            <Card.Content>
              {/* Payment Amount Input */}
              <View style={styles.inputSection}>
                <Text style={styles.inputLabel}>お預かり金額</Text>
                <TextInput
                  mode="outlined"
                  value={paidAmount ? `¥${paidAmount}` : ""}
                  onChangeText={handleAmountChange}
                  placeholder="金額を入力"
                  keyboardType="numeric"
                  style={styles.amountInput}
                  contentStyle={styles.amountInputContent}
                  disabled={isProcessing}
                  left={<TextInput.Icon icon="currency-jpy" />}
                  autoFocus={true}
                  selectTextOnFocus={true}
                />
              </View>

              {/* Quick Amount Buttons */}
              <View style={styles.quickAmountSection}>
                <Text style={styles.sectionLabel}>クイック金額</Text>
                <View style={styles.quickAmountGrid}>
                  {QUICK_AMOUNTS.map((amount) => (
                    <TabletButton
                      key={amount}
                      size="medium"
                      variant="outline"
                      onPress={() => handleQuickAmount(amount)}
                      style={styles.quickAmountButton}
                      disabled={isProcessing}
                    >
                      ¥{new Intl.NumberFormat("ja-JP").format(amount)}
                    </TabletButton>
                  ))}
                  <TabletButton
                    size="medium"
                    variant="secondary"
                    onPress={handleExactAmount}
                    style={styles.quickAmountButton}
                    disabled={isProcessing}
                  >
                    ちょうど
                  </TabletButton>
                </View>
              </View>

              {/* Payment Summary */}
              <View style={styles.summarySection}>
                <Text style={styles.sectionLabel}>決済内容</Text>
                <Card style={styles.summaryCard} mode="outlined">
                  <Card.Content>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>
                        {JAPANESE_TERMS.total} ({JAPANESE_TERMS.taxIncluded}):
                      </Text>
                      <Text style={styles.summaryValue}>
                        {formatPrice(totalAmount, true)}
                      </Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>お預かり:</Text>
                      <Text
                        style={[
                          styles.summaryValue,
                          !isPaymentSufficient &&
                            paidNumber > 0 &&
                            styles.insufficientAmount,
                        ]}
                      >
                        {paidNumber > 0 ? formatPrice(paidNumber, true) : "¥0"}
                      </Text>
                    </View>
                    <View style={[styles.summaryRow, styles.changeRow]}>
                      <JapaneseText style={styles.changeLabel} weight="bold">
                        お釣り:
                      </JapaneseText>
                      <JapaneseText
                        style={[
                          styles.changeValue,
                          changeAmount > 0 && styles.positiveChange,
                        ]}
                        weight="bold"
                      >
                        {formatPrice(changeAmount, true)}
                      </JapaneseText>
                    </View>

                    {/* BSM POS-003: Change breakdown by Japanese denomination */}
                    {changeBreakdown && changeBreakdown.length > 0 && (
                      <View style={styles.changeBreakdownSection}>
                        <Text style={styles.breakdownLabel}>お釣り内訳:</Text>
                        <View style={styles.breakdownGrid}>
                          {changeBreakdown.map((item, index) => (
                            <View key={index} style={styles.breakdownItem}>
                              <Text style={styles.breakdownDenomination}>
                                ¥{item.denomination.toLocaleString()}
                              </Text>
                              <Text style={styles.breakdownCount}>
                                × {item.count}
                              </Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                  </Card.Content>
                </Card>
              </View>

              {/* Action Buttons */}
              <View style={styles.actionButtons}>
                <TabletButton
                  size="large"
                  variant="outline"
                  onPress={handleCancel}
                  style={styles.cancelButton}
                  disabled={isProcessing}
                  fullWidth
                >
                  キャンセル
                </TabletButton>
                <TabletButton
                  size="large"
                  variant="success"
                  onPress={handleComplete}
                  style={styles.completeButton}
                  disabled={!isPaymentSufficient || isProcessing}
                  loading={isProcessing}
                  icon="check"
                  fullWidth
                >
                  決済完了
                </TabletButton>
              </View>
            </Card.Content>
          </Card>
        </Animated.View>
      </Modal>
    </Portal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    padding: SalonXTabletTheme.spacing.lg,
  },
  modalContent: {
    width: "100%",
    maxWidth: moderateScale(600),
    maxHeight: "90%",
  },
  paymentCard: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    elevation: SalonXTabletTheme.salon.elevation.modal,
  },
  modalTitle: {
    fontSize: moderateScale(20),
    fontWeight: "600",
    color: SalonXTabletTheme.colors.onSurface,
  },
  modalSubtitle: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.primary,
    fontWeight: "600",
  },
  inputSection: {
    marginBottom: SalonXTabletTheme.spacing.lg,
  },
  inputLabel: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: SalonXTabletTheme.spacing.sm,
  },
  amountInput: {
    backgroundColor: SalonXTabletTheme.colors.surface,
  },
  amountInputContent: {
    fontSize: moderateScale(20),
    fontWeight: "600",
    textAlign: "right",
  },
  quickAmountSection: {
    marginBottom: SalonXTabletTheme.spacing.lg,
  },
  sectionLabel: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: SalonXTabletTheme.spacing.sm,
  },
  quickAmountGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SalonXTabletTheme.spacing.sm,
  },
  quickAmountButton: {
    flex: 1,
    minWidth: moderateScale(100),
    marginVertical: 0,
  },
  summarySection: {
    marginBottom: SalonXTabletTheme.spacing.lg,
  },
  summaryCard: {
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: SalonXTabletTheme.spacing.xs,
  },
  summaryLabel: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurface,
  },
  summaryValue: {
    fontSize: moderateScale(14),
    fontWeight: "600",
    color: SalonXTabletTheme.colors.onSurface,
  },
  insufficientAmount: {
    color: SalonXTabletTheme.colors.error,
  },
  changeRow: {
    marginTop: SalonXTabletTheme.spacing.sm,
    paddingTop: SalonXTabletTheme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: SalonXTabletTheme.colors.outline,
  },
  changeLabel: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface,
  },
  changeValue: {
    fontSize: moderateScale(18),
    color: SalonXTabletTheme.colors.onSurface,
  },
  positiveChange: {
    color: SalonXTabletTheme.colors.success,
  },
  actionButtons: {
    flexDirection: "row",
    gap: SalonXTabletTheme.spacing.md,
  },
  cancelButton: {
    flex: 1,
    marginVertical: 0,
  },
  completeButton: {
    flex: 1,
    marginVertical: 0,
  },
  // BSM POS-003: Japanese change breakdown styles
  changeBreakdownSection: {
    marginTop: SalonXTabletTheme.spacing.md,
    paddingTop: SalonXTabletTheme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: SalonXTabletTheme.colors.outline,
  },
  breakdownLabel: {
    fontSize: moderateScale(12),
    fontWeight: "500",
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: SalonXTabletTheme.spacing.xs,
  },
  breakdownGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SalonXTabletTheme.spacing.xs,
  },
  breakdownItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(4),
    borderRadius: moderateScale(4),
    minWidth: moderateScale(80),
  },
  breakdownDenomination: {
    fontSize: moderateScale(11),
    fontWeight: "600",
    color: SalonXTabletTheme.colors.onSurface,
    marginRight: moderateScale(4),
  },
  breakdownCount: {
    fontSize: moderateScale(10),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
  },
});

export default CashPaymentModal;
