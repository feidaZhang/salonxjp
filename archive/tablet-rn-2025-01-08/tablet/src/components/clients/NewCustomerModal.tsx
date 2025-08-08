/**
 * NewCustomerModal Component for SalonX Tablet
 *
 * Professional customer registration modal matching epic3-crm-new-customer.png mockup:
 * - Japanese name field with automatic family/given name splitting
 * - Roman alphabet name field for international clients
 * - Phone number with XXX-XXXX-XXXX formatting
 * - Email and LINE ID fields
 * - Complete validation with Japanese error messages
 * - Cultural compliance (お客様 terminology, proper keigo)
 * - Auto-clear form after successful submission
 *
 * Cultural Compliance:
 * - All customer references use お客様
 * - Error messages use polite keigo
 * - Success messages with proper Japanese terminology
 * - Phone formatting follows Japanese standards
 */

import React, { useState, useRef, useCallback } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {
  Modal,
  Text,
  TextInput,
  Card,
  Button,
  Snackbar,
  ActivityIndicator,
  Divider,
  IconButton,
  Portal,
} from "react-native-paper";
import { moderateScale } from "react-native-size-matters";

// Theme and utilities
import { SalonXTabletTheme } from "../../theme/tabletTheme";
import { JapaneseText } from "../../theme/japaneseFonts";
import { TabletButton } from "../ui/TabletButton";
import {
  JAPANESE_TERMS,
  formatJapanesePhone,
  getErrorMessage,
  getSuccessMessage,
} from "../../utils/culturalCompliance";

// Hooks and services
import { useCreateClient } from "../../hooks/useClients";

// Types
import type { BusinessClient, ClientFormData } from "@salonx/shared-types";

// ============================================
// INTERFACES & TYPES
// ============================================

export interface NewCustomerModalProps {
  visible: boolean;
  onDismiss: () => void;
  onSuccess: (client: BusinessClient) => void;
}

interface FormData {
  japaneseName: string;
  romanName: string;
  phone: string;
  email: string;
  lineId: string;
}

interface FormErrors {
  japaneseName?: string;
  phone?: string;
  email?: string;
  lineId?: string;
  general?: string;
}

// ============================================
// MAIN COMPONENT
// ============================================

const NewCustomerModal: React.FC<NewCustomerModalProps> = ({
  visible,
  onDismiss,
  onSuccess,
}) => {
  // ============================================
  // STATE MANAGEMENT
  // ============================================

  const [formData, setFormData] = useState<FormData>({
    japaneseName: "",
    romanName: "",
    phone: "",
    email: "",
    lineId: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  // Refs for form focus management
  const romanNameRef = useRef<any>(null);
  const phoneRef = useRef<any>(null);
  const emailRef = useRef<any>(null);
  const lineIdRef = useRef<any>(null);

  // Create client mutation
  const createClientMutation = useCreateClient();

  // ============================================
  // FORM HANDLERS
  // ============================================

  const resetForm = useCallback(() => {
    setFormData({
      japaneseName: "",
      romanName: "",
      phone: "",
      email: "",
      lineId: "",
    });
    setErrors({});
    setErrorMessage("");
    setShowError(false);
    setShowSuccess(false);
  }, []);

  const updateFormData = useCallback(
    (field: keyof FormData, value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }));

      // Clear field error when user starts typing
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    },
    [errors],
  );

  const handlePhoneChange = useCallback(
    (text: string) => {
      // Remove all non-numeric characters first
      const cleaned = text.replace(/\D/g, "");

      // Format as user types
      let formatted = cleaned;
      if (cleaned.length >= 3) {
        formatted = cleaned.slice(0, 3);
        if (cleaned.length >= 7) {
          formatted += `-${cleaned.slice(3, 7)}`;
          if (cleaned.length >= 11) {
            formatted += `-${cleaned.slice(7, 11)}`;
          } else if (cleaned.length > 7) {
            formatted += `-${cleaned.slice(7)}`;
          }
        } else if (cleaned.length > 3) {
          formatted += `-${cleaned.slice(3)}`;
        }
      }

      updateFormData("phone", formatted);
    },
    [updateFormData],
  );

  const handleLineIdChange = useCallback(
    (text: string) => {
      // Ensure LINE ID starts with @
      let lineId = text;
      if (lineId && !lineId.startsWith("@")) {
        lineId = "@" + lineId.replace(/^@+/, ""); // Remove existing @ symbols and add one
      }
      updateFormData("lineId", lineId);
    },
    [updateFormData],
  );

  // ============================================
  // VALIDATION
  // ============================================

  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    // Japanese name is required
    if (!formData.japaneseName.trim()) {
      newErrors.japaneseName = "お名前（日本語）を入力してください";
    }

    // Phone is required and must be valid Japanese format
    if (!formData.phone.trim()) {
      newErrors.phone = "電話番号を入力してください";
    } else {
      const phoneDigits = formData.phone.replace(/\D/g, "");
      if (phoneDigits.length !== 10 && phoneDigits.length !== 11) {
        newErrors.phone = "正しい電話番号の形式で入力してください";
      }
    }

    // Email validation (optional but must be valid if provided)
    if (formData.email.trim()) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(formData.email.trim())) {
        newErrors.email = "正しいメールアドレスの形式で入力してください";
      }
    }

    // LINE ID validation (optional but must be valid if provided)
    if (formData.lineId.trim()) {
      const lineIdPattern = /^@[a-zA-Z0-9._-]+$/;
      if (!lineIdPattern.test(formData.lineId.trim())) {
        newErrors.lineId =
          "正しいLINE IDの形式で入力してください（@から始まる英数字）";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  // ============================================
  // FORM SUBMISSION
  // ============================================

  const handleSubmit = useCallback(async () => {
    if (!validateForm()) {
      setErrorMessage(JAPANESE_TERMS.validationError);
      setShowError(true);
      return;
    }

    try {
      // Split Japanese name into family name and given name
      const nameParts = formData.japaneseName.trim().split(/\s+/);
      const familyName = nameParts[0] || "";
      const givenName = nameParts.slice(1).join(" ") || "";

      const clientData: ClientFormData = {
        familyName,
        givenName,
        nameRomaji: formData.romanName.trim() || undefined,
        phone: formData.phone.trim(),
        email: formData.email.trim() || undefined,
        lineId: formData.lineId.trim() || undefined,
        isWalkIn: false,
      };

      const result = await createClientMutation.mutateAsync(clientData);

      if (result.success && result.data) {
        setShowSuccess(true);
        onSuccess(result.data);
        setTimeout(() => {
          resetForm();
          onDismiss();
        }, 1500);
      } else {
        throw new Error(result.error?.message || "お客様の登録に失敗しました");
      }
    } catch (error) {
      console.error("Client creation failed:", error);
      const message =
        error instanceof Error ? error.message : JAPANESE_TERMS.genericError;
      setErrorMessage(message);
      setShowError(true);
    }
  }, [
    validateForm,
    formData,
    createClientMutation,
    onSuccess,
    onDismiss,
    resetForm,
  ]);

  const handleCancel = useCallback(() => {
    resetForm();
    onDismiss();
  }, [resetForm, onDismiss]);

  // ============================================
  // RENDER
  // ============================================

  const isLoading = createClientMutation.isPending;

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={isLoading ? undefined : onDismiss}
        contentContainerStyle={styles.modalContainer}
        dismissable={!isLoading}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardAvoid}
        >
          <Card
            style={styles.card}
            elevation={SalonXTabletTheme.salon.elevation.modal}
          >
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>
                新規{JAPANESE_TERMS.customer}登録
              </Text>
              <IconButton
                icon="close"
                size={moderateScale(24)}
                onPress={isLoading ? undefined : handleCancel}
                disabled={isLoading}
                style={styles.closeButton}
              />
            </View>

            <Divider />

            <ScrollView
              style={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.formContainer}>
                {/* Japanese Name Field (Required) */}
                <View style={styles.formSection}>
                  <JapaneseText style={styles.sectionLabel}>
                    名前（日本語）*
                  </JapaneseText>
                  <TextInput
                    label="お客様のお名前を入力してください"
                    value={formData.japaneseName}
                    onChangeText={(text) =>
                      updateFormData("japaneseName", text)
                    }
                    mode="outlined"
                    style={styles.input}
                    error={!!errors.japaneseName}
                    disabled={isLoading}
                    placeholder="田中 太郎"
                    onSubmitEditing={() => romanNameRef.current?.focus()}
                    returnKeyType="next"
                  />
                  {errors.japaneseName && (
                    <Text style={styles.errorText}>{errors.japaneseName}</Text>
                  )}
                </View>

                {/* Roman Name Field */}
                <View style={styles.formSection}>
                  <JapaneseText style={styles.sectionLabel}>
                    名前（英語）
                  </JapaneseText>
                  <TextInput
                    ref={romanNameRef}
                    label="Tanaka Taro (任意)"
                    value={formData.romanName}
                    onChangeText={(text) => updateFormData("romanName", text)}
                    mode="outlined"
                    style={styles.input}
                    disabled={isLoading}
                    placeholder="Tanaka Taro"
                    onSubmitEditing={() => phoneRef.current?.focus()}
                    returnKeyType="next"
                  />
                </View>

                {/* Phone Number Field (Required) */}
                <View style={styles.formSection}>
                  <JapaneseText style={styles.sectionLabel}>
                    電話番号 *
                  </JapaneseText>
                  <TextInput
                    ref={phoneRef}
                    label="090-1234-5678"
                    value={formData.phone}
                    onChangeText={handlePhoneChange}
                    mode="outlined"
                    style={styles.input}
                    error={!!errors.phone}
                    disabled={isLoading}
                    placeholder="090-1234-5678"
                    keyboardType="phone-pad"
                    maxLength={13} // 090-1234-5678 format
                    onSubmitEditing={() => emailRef.current?.focus()}
                    returnKeyType="next"
                  />
                  {errors.phone && (
                    <Text style={styles.errorText}>{errors.phone}</Text>
                  )}
                </View>

                {/* Email Field */}
                <View style={styles.formSection}>
                  <JapaneseText style={styles.sectionLabel}>
                    メールアドレス
                  </JapaneseText>
                  <TextInput
                    ref={emailRef}
                    label="example@mail.com (任意)"
                    value={formData.email}
                    onChangeText={(text) => updateFormData("email", text)}
                    mode="outlined"
                    style={styles.input}
                    error={!!errors.email}
                    disabled={isLoading}
                    placeholder="example@mail.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    onSubmitEditing={() => lineIdRef.current?.focus()}
                    returnKeyType="next"
                  />
                  {errors.email && (
                    <Text style={styles.errorText}>{errors.email}</Text>
                  )}
                </View>

                {/* LINE ID Field */}
                <View style={styles.formSection}>
                  <JapaneseText style={styles.sectionLabel}>
                    LINE ID
                  </JapaneseText>
                  <TextInput
                    ref={lineIdRef}
                    label="@lineid (任意)"
                    value={formData.lineId}
                    onChangeText={handleLineIdChange}
                    mode="outlined"
                    style={styles.input}
                    error={!!errors.lineId}
                    disabled={isLoading}
                    placeholder="@example_line_id"
                    autoCapitalize="none"
                    onSubmitEditing={handleSubmit}
                    returnKeyType="done"
                  />
                  {errors.lineId && (
                    <Text style={styles.errorText}>{errors.lineId}</Text>
                  )}
                </View>
              </View>
            </ScrollView>

            {/* Action Buttons */}
            <View style={styles.actions}>
              <TabletButton
                variant="secondary"
                onPress={handleCancel}
                disabled={isLoading}
                style={styles.cancelButton}
              >
                キャンセル
              </TabletButton>

              <TabletButton
                variant="primary"
                onPress={handleSubmit}
                loading={isLoading}
                disabled={isLoading}
                style={styles.addButton}
              >
                {isLoading ? (
                  <ActivityIndicator
                    animating={true}
                    color="#FFFFFF"
                    size="small"
                  />
                ) : (
                  "追加"
                )}
              </TabletButton>
            </View>
          </Card>
        </KeyboardAvoidingView>

        {/* Error Snackbar */}
        <Snackbar
          visible={showError}
          onDismiss={() => setShowError(false)}
          duration={4000}
          style={styles.errorSnackbar}
          action={{
            label: "閉じる",
            onPress: () => setShowError(false),
          }}
        >
          <JapaneseText style={styles.snackbarText}>
            {errorMessage}
          </JapaneseText>
        </Snackbar>

        {/* Success Snackbar */}
        <Snackbar
          visible={showSuccess}
          onDismiss={() => setShowSuccess(false)}
          duration={1500}
          style={styles.successSnackbar}
        >
          <JapaneseText style={styles.snackbarText}>
            お客様を登録しました
          </JapaneseText>
        </Snackbar>
      </Modal>
    </Portal>
  );
};

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    padding: moderateScale(16),
  },
  keyboardAvoid: {
    width: "100%",
    maxWidth: moderateScale(600),
  },
  card: {
    width: "100%",
    maxHeight: "95%",
    borderRadius: SalonXTabletTheme.salon.borderRadius.large,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: moderateScale(24),
    paddingBottom: moderateScale(16),
  },
  title: {
    fontSize: moderateScale(24),
    fontWeight: "700",
    color: SalonXTabletTheme.colors.primary,
  },
  closeButton: {
    margin: 0,
  },
  scrollContent: {
    flex: 1,
  },
  formContainer: {
    padding: moderateScale(24),
    paddingTop: moderateScale(16),
  },
  formSection: {
    marginBottom: moderateScale(24),
  },
  sectionLabel: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(8),
  },
  input: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    fontSize: moderateScale(16),
  },
  errorText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.error,
    marginTop: moderateScale(4),
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: moderateScale(16),
    padding: moderateScale(24),
    paddingTop: moderateScale(16),
  },
  cancelButton: {
    flex: 1,
  },
  addButton: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.secondary,
  },
  errorSnackbar: {
    backgroundColor: SalonXTabletTheme.colors.error,
  },
  successSnackbar: {
    backgroundColor:
      SalonXTabletTheme.colors.success || SalonXTabletTheme.colors.primary,
  },
  snackbarText: {
    color: SalonXTabletTheme.colors.onError,
    fontSize: moderateScale(14),
  },
});

export default NewCustomerModal;
