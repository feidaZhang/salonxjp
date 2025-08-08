/**
 * TypeScript interfaces for TransactionService.ts
 * Created to eliminate 'any' types and provide strict type safety for POS operations
 *
 * This file contains business logic interfaces for Japanese salon transaction processing
 */

/**
 * Database appointment result from Supabase RPC
 * Maps to get_active_appointments_for_pos function return type
 */
export interface DatabaseAppointmentResult {
  appointment_id: string;
  client_id: string;
  client_name: string;
  client_formal_name: string;
  staff_id: string;
  staff_name: string;
  start_time: string;
  end_time: string;
  status: string;
  total_price?: number;
  services?: Array<{
    serviceId: string;
    serviceName: string;
    price: number;
    durationMinutes: number;
    staffId: string;
    staffName: string;
  }>;
  can_checkout?: boolean;
  time_remaining_minutes?: number;
}

/**
 * Database client search result from optimized search RPC
 * Maps to search_clients_optimized function return type
 */
export interface DatabaseClientSearchResult {
  id: string;
  family_name: string;
  given_name: string;
  phone: string;
  email: string;
  last_visit?: string;
  total_visits?: number;
  total_spent?: number;
  search_rank: number;
}

/**
 * Enhanced client search result for POS UI
 * Business logic interface with calculated fields
 */
export interface POSClientSearchResult {
  id: string;
  displayName: string;
  formalName: string;
  phone: string;
  email: string;
  lastVisit?: Date;
  totalVisits: number;
  totalSpent: number;
  searchRank: number;
  loyaltyLevel: "new" | "regular" | "vip";
}

/**
 * Database transaction with items from complex queries
 * Used for void operations and full transaction retrieval
 */
export interface DatabaseTransactionWithItems {
  id: string;
  client_id?: string;
  appointment_id?: string;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  amount_received?: number;
  change_given?: number;
  staff_id: string;
  processed_by?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  transaction_items?: DatabaseTransactionItem[];
}

/**
 * Database transaction item for revenue calculations
 * Used in today's statistics aggregation and inventory operations
 */
export interface DatabaseTransactionItem {
  item_type: "service" | "product";
  item_id: string;
  item_name: string;
  quantity: number;
  unit_price: number;
  discount_amount?: number;
  total_price: number;
  tax_rate: number;
  staff_id?: string;
}

/**
 * Database transaction for statistics with items
 * Used in getTodayStats revenue breakdown
 */
export interface DatabaseTransactionWithRevenue {
  total_amount: number;
  payment_method: string;
  created_at: string;
  transaction_items: DatabaseTransactionItem[];
}

/**
 * Enhanced search result with business logic
 * Used for client search operations in POS
 */
export interface EnhancedClientSearchResult {
  clients: POSClientSearchResult[];
  searchTime: number;
}
