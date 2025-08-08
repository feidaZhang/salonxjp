/**
 * Customer Management Types - CLEAN REBUILD
 *
 * Cultural Compliance: お客様 terminology enforced
 * BSM Support: CLIENT-001 through CLIENT-006 scenarios
 * Type Safety: Zero 'any' types - strict enforcement
 */

import { Customer } from "./CoreTypes";

/**
 * BSM CLIENT-001: Customer search and registration
 */
export interface CustomerSearchParams {
  query: string;
  searchType: "name" | "phone" | "email" | "all";
  salonId: string;
  limit?: number;
}

export interface CustomerSearchResult {
  customers: Customer[];
  totalFound: number;
  searchTime: number;
  searchRank?: number;
}

/**
 * BSM CLIENT-002: Customer profile management
 */
export interface CustomerRegistration {
  familyName: string;
  givenName: string;
  phone: string;
  email?: string;
  salonId: string;
  notes?: string;
  preferences?: CustomerPreferences;
}

export interface CustomerPreferences {
  preferredStaff?: string[];
  preferredServices?: string[];
  allergies?: string[];
  communicationPreference: "phone" | "email" | "sms";
  visitFrequency?: "weekly" | "biweekly" | "monthly" | "occasional";
}

/**
 * BSM CLIENT-003: Customer service history
 */
export interface CustomerServiceHistory {
  customerId: string;
  visits: ServiceVisit[];
  totalVisits: number;
  totalSpent: number;
  averageSpent: number;
  lastVisit?: Date;
  loyaltyLevel: CustomerLoyaltyLevel;
}

export interface ServiceVisit {
  id: string;
  appointmentId: string;
  date: Date;
  services: ServiceRecord[];
  staffMembers: string[];
  totalAmount: number;
  notes?: string;
  photos?: CustomerPhoto[];
}

export interface ServiceRecord {
  serviceId: string;
  serviceName: string;
  duration: number;
  price: number;
  staffId: string;
  staffName: string;
}

/**
 * BSM CLIENT-004: Customer photo management
 */
export interface CustomerPhoto {
  id: string;
  customerId: string;
  appointmentId?: string;
  url: string;
  thumbnailUrl?: string;
  description?: string;
  tags?: string[];
  takenAt: Date;
  takenBy: string; // staffId
  isBeforePhoto: boolean;
  isAfterPhoto: boolean;
  salonId: string;
}

export interface PhotoUploadRequest {
  customerId: string;
  appointmentId?: string;
  imageData: string; // base64 or file reference
  description?: string;
  tags?: string[];
  isBeforePhoto: boolean;
  isAfterPhoto: boolean;
}

/**
 * BSM CLIENT-005: Customer loyalty and analytics
 */
export type CustomerLoyaltyLevel = "new" | "regular" | "vip" | "inactive";

export interface CustomerAnalytics {
  customerId: string;
  loyaltyLevel: CustomerLoyaltyLevel;
  metrics: CustomerMetrics;
  trends: CustomerTrends;
  recommendations: CustomerRecommendation[];
}

export interface CustomerMetrics {
  totalVisits: number;
  totalSpent: number;
  averageVisitValue: number;
  visitFrequency: number; // visits per month
  lastVisitDaysAgo: number;
  favoriteServices: string[];
  preferredStaff: string[];
}

export interface CustomerTrends {
  spendingTrend: "increasing" | "stable" | "decreasing";
  visitFrequencyTrend: "increasing" | "stable" | "decreasing";
  servicePreferenceTrend: string[];
  riskOfChurn: "low" | "medium" | "high";
}

export interface CustomerRecommendation {
  type: "service" | "product" | "promotion" | "retention";
  title: string;
  description: string;
  priority: "low" | "medium" | "high";
  expectedValue?: number;
}

/**
 * BSM CLIENT-006: Customer notes and communication
 */
export interface CustomerNote {
  id: string;
  customerId: string;
  staffId: string;
  staffName: string;
  content: string;
  category: "general" | "service" | "preference" | "complaint" | "compliment";
  isPrivate: boolean;
  createdAt: Date;
  updatedAt: Date;
  salonId: string;
}

export interface CustomerCommunication {
  id: string;
  customerId: string;
  type: "sms" | "email" | "call" | "in_person";
  direction: "inbound" | "outbound";
  subject?: string;
  content: string;
  sentBy?: string; // staffId
  sentAt: Date;
  status: "sent" | "delivered" | "read" | "replied" | "failed";
  salonId: string;
}

/**
 * Customer update operations with validation
 */
export interface CustomerUpdateRequest {
  customerId: string;
  updates: Partial<CustomerRegistration>;
  updatedBy: string; // staffId
  reason?: string;
}

export interface CustomerMergeRequest {
  primaryCustomerId: string;
  duplicateCustomerId: string;
  mergeStrategy: "keep_primary" | "merge_all" | "custom";
  customMergeRules?: CustomerMergeRule[];
  performedBy: string; // staffId
}

export interface CustomerMergeRule {
  field: keyof Customer;
  action: "keep_primary" | "keep_duplicate" | "combine";
}

/**
 * Cultural compliance validation
 */
export interface CustomerDisplayName {
  displayName: string; // "Family Given"
  formalName: string; // "Family Given 様"
  familyNameFirst: string; // Japanese standard
}

/**
 * Search optimization for Japanese text
 */
export interface JapaneseSearchConfig {
  enableKanji: boolean;
  enableHiragana: boolean;
  enableKatakana: boolean;
  enableRomaji: boolean;
  fuzzyMatching: boolean;
  phoneticMatching: boolean;
}
