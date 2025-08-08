/**
 * Core TypeScript definitions for SalonXJP Tablet POS
 * CLEAN REBUILD - Zero tolerance for 'any' types
 *
 * Cultural Compliance: お客様 terminology enforced
 * Multi-tenant: salon_id isolation via RLS
 */

/**
 * Japanese salon business operations
 * All customer references use お客様 terminology
 */
export interface SalonOperationsContext {
  salonId: string;
  staffId: string;
  currentSession: SessionInfo;
  culturalCompliance: CulturalSettings;
}

export interface SessionInfo {
  sessionId: string;
  startTime: Date;
  staffMember: StaffMember;
  deviceId: string;
  isActive: boolean;
}

export interface StaffMember {
  id: string;
  name: string;
  role: "staff" | "manager" | "owner";
  permissions: StaffPermission[];
  salonId: string;
}

export interface StaffPermission {
  action: "pos_transactions" | "client_management" | "appointments" | "reports";
  granted: boolean;
}

/**
 * Cultural compliance settings for Japanese salon operations
 * Enforces proper terminology and business practices
 */
export interface CulturalSettings {
  customerTerm: "お客様"; // Enforced - no alternatives
  currencyFormat: "¥";
  dateFormat: "YYYY年MM月DD日";
  honorificRequired: true;
  taxRate: 0.1; // 10% consumption tax
}

/**
 * Core customer entity - always referred to as お客様
 */
export interface Customer {
  id: string;
  familyName: string;
  givenName: string;
  displayName: string; // "Family Given"
  formalName: string; // "Family Given 様"
  phone: string;
  email: string;
  salonId: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Service offering with Japanese pricing (tax-inclusive)
 */
export interface Service {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  basePrice: number; // Before tax
  taxInclusivePrice: number; // With 10% consumption tax
  category: ServiceCategory;
  salonId: string;
}

export type ServiceCategory =
  | "cut"
  | "color"
  | "perm"
  | "treatment"
  | "styling";

/**
 * POS transaction with Japanese business compliance
 */
export interface Transaction {
  id: string;
  customerId: string | null;
  staffId: string;
  salonId: string;
  items: TransactionItem[];
  subtotal: number;
  taxAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
  processedAt: Date;
}

export interface TransactionItem {
  serviceId: string;
  serviceName: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  totalPrice: number;
  staffId: string;
}

export type PaymentMethod = "cash" | "card" | "digital";
export type TransactionStatus = "pending" | "completed" | "voided";

/**
 * Error handling with Japanese keigo
 */
export interface BusinessError {
  code: string;
  message: string;
  userMessage: string; // In polite Japanese keigo
  context?: Record<string, unknown>;
}

/**
 * API Response wrapper ensuring type safety
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: BusinessError;
  timestamp: Date;
}
