/**
 * SalonX Database Type Definitions - Complete Schema
 * =================================================
 * 
 * Comprehensive TypeScript type definitions for all database tables.
 * These types ensure type safety across both Admin and POS systems.
 * 
 * Design Principles:
 * - Multi-tenant architecture with salon_id on all tables
 * - Japanese business compliance (names, addresses, tax)
 * - Simplified from original (no over-engineering)
 * - Zero 'any' types for complete type safety
 * - Professional naming (no Marvel references)
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      // ============================================
      // FOUNDATION TABLES
      // ============================================
      
      accounts: {
        Row: {
          id: string
          owner_email: string
          stripe_customer_id: string | null
          current_plan: 'starter' | 'professional'
          status: 'active' | 'suspended' | 'cancelled'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          owner_email: string
          stripe_customer_id?: string | null
          current_plan?: 'starter' | 'professional'
          status?: 'active' | 'suspended' | 'cancelled'
          created_at?: string
          updated_at?: string
        }
        Update: {
          owner_email?: string
          stripe_customer_id?: string | null
          current_plan?: 'starter' | 'professional'
          status?: 'active' | 'suspended' | 'cancelled'
          updated_at?: string
        }
      }

      salons: {
        Row: {
          id: string
          account_id: string
          name: string
          name_kana: string | null
          phone: string | null
          email: string | null
          postal_code: string | null
          prefecture: string | null
          city: string | null
          address_line1: string | null
          address_line2: string | null
          business_hours: Json
          settings: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          account_id: string
          name: string
          name_kana?: string | null
          phone?: string | null
          email?: string | null
          postal_code?: string | null
          prefecture?: string | null
          city?: string | null
          address_line1?: string | null
          address_line2?: string | null
          business_hours?: Json
          settings?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          name_kana?: string | null
          phone?: string | null
          email?: string | null
          postal_code?: string | null
          prefecture?: string | null
          city?: string | null
          address_line1?: string | null
          address_line2?: string | null
          business_hours?: Json
          settings?: Json
          updated_at?: string
        }
      }

      users: {
        Row: {
          id: string
          salon_id: string
          email: string
          name: string
          name_kana: string | null
          role: 'owner' | 'manager' | 'staff'
          is_active: boolean
          phone: string | null
          avatar_url: string | null
          commission_rate: number | null
          settings: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          salon_id: string
          email: string
          name: string
          name_kana?: string | null
          role?: 'owner' | 'manager' | 'staff'
          is_active?: boolean
          phone?: string | null
          avatar_url?: string | null
          commission_rate?: number | null
          settings?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          email?: string
          name?: string
          name_kana?: string | null
          role?: 'owner' | 'manager' | 'staff'
          is_active?: boolean
          phone?: string | null
          avatar_url?: string | null
          commission_rate?: number | null
          settings?: Json
          updated_at?: string
        }
      }

      // ============================================
      // CUSTOMER MANAGEMENT
      // ============================================

      clients: {
        Row: {
          id: string
          salon_id: string
          name: string
          name_kana: string | null
          phone: string | null
          email: string | null
          birthday: string | null
          gender: 'male' | 'female' | 'other' | null
          postal_code: string | null
          address: string | null
          notes: string | null
          tags: string[] | null
          is_walk_in: boolean
          settings: Json
          created_at: string
          updated_at: string
          created_by: string | null
        }
        Insert: {
          id?: string
          salon_id: string
          name: string
          name_kana?: string | null
          phone?: string | null
          email?: string | null
          birthday?: string | null
          gender?: 'male' | 'female' | 'other' | null
          postal_code?: string | null
          address?: string | null
          notes?: string | null
          tags?: string[] | null
          is_walk_in?: boolean
          settings?: Json
          created_at?: string
          updated_at?: string
          created_by?: string | null
        }
        Update: {
          name?: string
          name_kana?: string | null
          phone?: string | null
          email?: string | null
          birthday?: string | null
          gender?: 'male' | 'female' | 'other' | null
          postal_code?: string | null
          address?: string | null
          notes?: string | null
          tags?: string[] | null
          is_walk_in?: boolean
          settings?: Json
          updated_at?: string
        }
      }

      // ============================================
      // SERVICE & APPOINTMENT MANAGEMENT
      // ============================================

      services: {
        Row: {
          id: string
          salon_id: string
          category_id: string | null
          name: string
          name_kana: string | null
          description: string | null
          price: number
          duration_minutes: number
          is_active: boolean
          display_order: number
          created_at: string
          updated_at: string
          created_by: string | null
        }
        Insert: {
          id?: string
          salon_id: string
          category_id?: string | null
          name: string
          name_kana?: string | null
          description?: string | null
          price: number
          duration_minutes: number
          is_active?: boolean
          display_order?: number
          created_at?: string
          updated_at?: string
          created_by?: string | null
        }
        Update: {
          category_id?: string | null
          name?: string
          name_kana?: string | null
          description?: string | null
          price?: number
          duration_minutes?: number
          is_active?: boolean
          display_order?: number
          updated_at?: string
        }
      }

      appointments: {
        Row: {
          id: string
          salon_id: string
          client_id: string
          staff_id: string
          start_time: string
          end_time: string
          status: 'confirmed' | 'completed' | 'cancelled' | 'no_show'
          total_price: number | null
          notes: string | null
          is_walk_in: boolean
          cancelled_at: string | null
          cancelled_by: string | null
          cancellation_reason: string | null
          created_at: string
          updated_at: string
          created_by: string | null
        }
        Insert: {
          id?: string
          salon_id: string
          client_id: string
          staff_id: string
          start_time: string
          end_time: string
          status?: 'confirmed' | 'completed' | 'cancelled' | 'no_show'
          total_price?: number | null
          notes?: string | null
          is_walk_in?: boolean
          cancelled_at?: string | null
          cancelled_by?: string | null
          cancellation_reason?: string | null
          created_at?: string
          updated_at?: string
          created_by?: string | null
        }
        Update: {
          client_id?: string
          staff_id?: string
          start_time?: string
          end_time?: string
          status?: 'confirmed' | 'completed' | 'cancelled' | 'no_show'
          total_price?: number | null
          notes?: string | null
          is_walk_in?: boolean
          cancelled_at?: string | null
          cancelled_by?: string | null
          cancellation_reason?: string | null
          updated_at?: string
        }
      }

      // ============================================
      // POINT OF SALE
      // ============================================

      transactions: {
        Row: {
          id: string
          salon_id: string
          client_id: string | null
          appointment_id: string | null
          subtotal: number
          tax_amount: number
          discount_amount: number
          total_amount: number
          payment_method: 'cash' | 'card' | 'other'
          payment_status: 'pending' | 'completed' | 'voided'
          payment_reference: string | null
          amount_received: number | null
          change_given: number | null
          staff_id: string
          processed_by: string | null
          voided_by: string | null
          voided_at: string | null
          void_reason: string | null
          receipt_number: string | null
          notes: string | null
          created_at: string
          updated_at: string
          created_by: string
        }
        Insert: {
          id?: string
          salon_id: string
          client_id?: string | null
          appointment_id?: string | null
          subtotal: number
          tax_amount?: number
          discount_amount?: number
          total_amount: number
          payment_method?: 'cash' | 'card' | 'other'
          payment_status?: 'pending' | 'completed' | 'voided'
          payment_reference?: string | null
          amount_received?: number | null
          change_given?: number | null
          staff_id: string
          processed_by?: string | null
          voided_by?: string | null
          voided_at?: string | null
          void_reason?: string | null
          receipt_number?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
          created_by: string
        }
        Update: {
          client_id?: string | null
          appointment_id?: string | null
          subtotal?: number
          tax_amount?: number
          discount_amount?: number
          total_amount?: number
          payment_method?: 'cash' | 'card' | 'other'
          payment_status?: 'pending' | 'completed' | 'voided'
          payment_reference?: string | null
          amount_received?: number | null
          change_given?: number | null
          processed_by?: string | null
          voided_by?: string | null
          voided_at?: string | null
          void_reason?: string | null
          notes?: string | null
          updated_at?: string
        }
      }

      // ============================================
      // INVENTORY MANAGEMENT
      // ============================================

      products: {
        Row: {
          id: string
          salon_id: string
          name: string
          name_kana: string | null
          brand: string | null
          category: 'hair_product' | 'styling_tool' | 'color' | 'chemical' | 'supply' | 'other'
          sku: string | null
          barcode: string | null
          unit_price: number
          unit_cost: number | null
          unit_type: 'ml' | 'g' | 'piece' | 'bottle' | 'tube' | 'other'
          size_value: number | null
          size_unit: string | null
          supplier: string | null
          supplier_product_code: string | null
          low_stock_threshold: number
          reorder_quantity: number | null
          is_service_product: boolean
          is_retail_product: boolean
          is_active: boolean
          notes: string | null
          created_at: string
          updated_at: string
          created_by: string | null
        }
        Insert: {
          id?: string
          salon_id: string
          name: string
          name_kana?: string | null
          brand?: string | null
          category?: 'hair_product' | 'styling_tool' | 'color' | 'chemical' | 'supply' | 'other'
          sku?: string | null
          barcode?: string | null
          unit_price: number
          unit_cost?: number | null
          unit_type?: 'ml' | 'g' | 'piece' | 'bottle' | 'tube' | 'other'
          size_value?: number | null
          size_unit?: string | null
          supplier?: string | null
          supplier_product_code?: string | null
          low_stock_threshold?: number
          reorder_quantity?: number | null
          is_service_product?: boolean
          is_retail_product?: boolean
          is_active?: boolean
          notes?: string | null
          created_at?: string
          updated_at?: string
          created_by?: string | null
        }
        Update: {
          name?: string
          name_kana?: string | null
          brand?: string | null
          category?: 'hair_product' | 'styling_tool' | 'color' | 'chemical' | 'supply' | 'other'
          sku?: string | null
          barcode?: string | null
          unit_price?: number
          unit_cost?: number | null
          unit_type?: 'ml' | 'g' | 'piece' | 'bottle' | 'tube' | 'other'
          size_value?: number | null
          size_unit?: string | null
          supplier?: string | null
          supplier_product_code?: string | null
          low_stock_threshold?: number
          reorder_quantity?: number | null
          is_service_product?: boolean
          is_retail_product?: boolean
          is_active?: boolean
          notes?: string | null
          updated_at?: string
        }
      }

      inventory: {
        Row: {
          id: string
          salon_id: string
          product_id: string
          current_stock: number
          reserved_stock: number
          min_stock_level: number
          max_stock_level: number | null
          last_restock_date: string | null
          last_restock_quantity: number | null
          last_count_date: string | null
          last_count_quantity: number | null
          last_count_by: string | null
          location: string | null
          batch_number: string | null
          expiry_date: string | null
          supplier_ref: string | null
          cost_per_unit: number | null
          created_at: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          id?: string
          salon_id: string
          product_id: string
          current_stock?: number
          reserved_stock?: number
          min_stock_level?: number
          max_stock_level?: number | null
          last_restock_date?: string | null
          last_restock_quantity?: number | null
          last_count_date?: string | null
          last_count_quantity?: number | null
          last_count_by?: string | null
          location?: string | null
          batch_number?: string | null
          expiry_date?: string | null
          supplier_ref?: string | null
          cost_per_unit?: number | null
          created_at?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          current_stock?: number
          reserved_stock?: number
          min_stock_level?: number
          max_stock_level?: number | null
          last_restock_date?: string | null
          last_restock_quantity?: number | null
          last_count_date?: string | null
          last_count_quantity?: number | null
          last_count_by?: string | null
          location?: string | null
          batch_number?: string | null
          expiry_date?: string | null
          supplier_ref?: string | null
          cost_per_unit?: number | null
          updated_at?: string
          updated_by?: string | null
        }
      }

      inventory_logs: {
        Row: {
          id: string
          salon_id: string
          product_id: string
          transaction_type: 'purchase' | 'sale' | 'adjustment' | 'waste' | 'transfer' | 'count'
          quantity_change: number
          quantity_before: number
          quantity_after: number
          unit_cost: number | null
          total_cost: number | null
          reference_id: string | null
          reference_type: 'transaction' | 'appointment' | 'manual' | 'system' | null
          notes: string | null
          batch_number: string | null
          location: string | null
          performed_by: string
          created_at: string
        }
        Insert: {
          id?: string
          salon_id: string
          product_id: string
          transaction_type: 'purchase' | 'sale' | 'adjustment' | 'waste' | 'transfer' | 'count'
          quantity_change: number
          quantity_before: number
          quantity_after: number
          unit_cost?: number | null
          total_cost?: number | null
          reference_id?: string | null
          reference_type?: 'transaction' | 'appointment' | 'manual' | 'system' | null
          notes?: string | null
          batch_number?: string | null
          location?: string | null
          performed_by: string
          created_at?: string
        }
        Update: {
          notes?: string | null
        }
      }

      // ============================================
      // CASH MANAGEMENT
      // ============================================

      pos_sessions: {
        Row: {
          id: string
          salon_id: string
          staff_id: string
          session_date: string
          start_time: string
          end_time: string | null
          starting_cash: number
          ending_cash: number | null
          expected_cash: number | null
          cash_variance: number | null
          total_cash_sales: number | null
          total_card_sales: number | null
          total_other_sales: number | null
          transaction_count: number | null
          notes: string | null
          status: 'open' | 'closed' | 'reconciled'
          closed_by: string | null
          reconciled_by: string | null
          reconciled_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          salon_id: string
          staff_id: string
          session_date?: string
          start_time?: string
          end_time?: string | null
          starting_cash: number
          ending_cash?: number | null
          expected_cash?: number | null
          cash_variance?: number | null
          total_cash_sales?: number | null
          total_card_sales?: number | null
          total_other_sales?: number | null
          transaction_count?: number | null
          notes?: string | null
          status?: 'open' | 'closed' | 'reconciled'
          closed_by?: string | null
          reconciled_by?: string | null
          reconciled_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          end_time?: string | null
          ending_cash?: number | null
          expected_cash?: number | null
          cash_variance?: number | null
          total_cash_sales?: number | null
          total_card_sales?: number | null
          total_other_sales?: number | null
          transaction_count?: number | null
          notes?: string | null
          status?: 'open' | 'closed' | 'reconciled'
          closed_by?: string | null
          reconciled_by?: string | null
          reconciled_at?: string | null
          updated_at?: string
        }
      }

      cash_reconciliations: {
        Row: {
          id: string
          salon_id: string
          pos_session_id: string
          reconciliation_date: string
          expected_cash: number
          actual_cash: number
          variance: number
          denomination_1yen: number | null
          denomination_5yen: number | null
          denomination_10yen: number | null
          denomination_50yen: number | null
          denomination_100yen: number | null
          denomination_500yen: number | null
          denomination_1000yen: number | null
          denomination_2000yen: number | null
          denomination_5000yen: number | null
          denomination_10000yen: number | null
          notes: string | null
          discrepancy_reason: string | null
          performed_by: string
          verified_by: string | null
          status: 'pending' | 'approved' | 'rejected'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          salon_id: string
          pos_session_id: string
          reconciliation_date?: string
          expected_cash: number
          actual_cash: number
          variance?: number
          denomination_1yen?: number | null
          denomination_5yen?: number | null
          denomination_10yen?: number | null
          denomination_50yen?: number | null
          denomination_100yen?: number | null
          denomination_500yen?: number | null
          denomination_1000yen?: number | null
          denomination_2000yen?: number | null
          denomination_5000yen?: number | null
          denomination_10000yen?: number | null
          notes?: string | null
          discrepancy_reason?: string | null
          performed_by: string
          verified_by?: string | null
          status?: 'pending' | 'approved' | 'rejected'
          created_at?: string
          updated_at?: string
        }
        Update: {
          expected_cash?: number
          actual_cash?: number
          variance?: number
          denomination_1yen?: number | null
          denomination_5yen?: number | null
          denomination_10yen?: number | null
          denomination_50yen?: number | null
          denomination_100yen?: number | null
          denomination_500yen?: number | null
          denomination_1000yen?: number | null
          denomination_2000yen?: number | null
          denomination_5000yen?: number | null
          denomination_10000yen?: number | null
          notes?: string | null
          discrepancy_reason?: string | null
          verified_by?: string | null
          status?: 'pending' | 'approved' | 'rejected'
          updated_at?: string
        }
      }
    }
    Views: {
      user_profiles: {
        Row: {
          user_id: string
          email: string
          salon_id: string
          salon_name: string
          role: 'owner' | 'manager' | 'staff'
          family_name: string
          given_name: string
          display_name: string
          is_active: boolean
        }
      }
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// ============================================
// TYPE ALIASES FOR CLEANER USAGE
// ============================================

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type TablesInsert<T extends keyof Database['public']['Tables']> = 
  T extends keyof Database['public']['Tables'] 
    ? 'Insert' extends keyof Database['public']['Tables'][T] 
      ? Database['public']['Tables'][T]['Insert'] 
      : never 
    : never
export type TablesUpdate<T extends keyof Database['public']['Tables']> = 
  T extends keyof Database['public']['Tables'] 
    ? 'Update' extends keyof Database['public']['Tables'][T] 
      ? Database['public']['Tables'][T]['Update'] 
      : never 
    : never

// ============================================
// SPECIFIC TABLE TYPES
// ============================================

// Foundation Tables
export type Account = Tables<'accounts'>
export type AccountInsert = TablesInsert<'accounts'>
export type AccountUpdate = TablesUpdate<'accounts'>

export type Salon = Tables<'salons'>
export type SalonInsert = TablesInsert<'salons'>
export type SalonUpdate = TablesUpdate<'salons'>

export type User = Tables<'users'>
export type UserInsert = TablesInsert<'users'>
export type UserUpdate = TablesUpdate<'users'>

// Customer Management
export type Client = Tables<'clients'>
export type ClientInsert = TablesInsert<'clients'>
export type ClientUpdate = TablesUpdate<'clients'>

// Service & Appointment Management
export type Service = Tables<'services'>
export type ServiceInsert = TablesInsert<'services'>
export type ServiceUpdate = TablesUpdate<'services'>

export type Appointment = Tables<'appointments'>
export type AppointmentInsert = TablesInsert<'appointments'>
export type AppointmentUpdate = TablesUpdate<'appointments'>

// Point of Sale
export type Transaction = Tables<'transactions'>
export type TransactionInsert = TablesInsert<'transactions'>
export type TransactionUpdate = TablesUpdate<'transactions'>

// Inventory Management
export type Product = Tables<'products'>
export type ProductInsert = TablesInsert<'products'>
export type ProductUpdate = TablesUpdate<'products'>

export type Inventory = Tables<'inventory'>
export type InventoryInsert = TablesInsert<'inventory'>
export type InventoryUpdate = TablesUpdate<'inventory'>

export type InventoryLog = Tables<'inventory_logs'>
export type InventoryLogInsert = TablesInsert<'inventory_logs'>
export type InventoryLogUpdate = TablesUpdate<'inventory_logs'>

// Cash Management
export type POSSession = Tables<'pos_sessions'>
export type POSSessionInsert = TablesInsert<'pos_sessions'>
export type POSSessionUpdate = TablesUpdate<'pos_sessions'>

export type CashReconciliation = Tables<'cash_reconciliations'>
export type CashReconciliationInsert = TablesInsert<'cash_reconciliations'>
export type CashReconciliationUpdate = TablesUpdate<'cash_reconciliations'>

// Views
export type UserProfile = Database['public']['Views']['user_profiles']['Row']

// ============================================
// BUSINESS LOGIC TYPES
// ============================================

// Japanese Currency Denomination Helper
export interface JapaneseCurrencyCount {
  yen_1: number
  yen_5: number
  yen_10: number
  yen_50: number
  yen_100: number
  yen_500: number
  yen_1000: number
  yen_2000: number
  yen_5000: number
  yen_10000: number
}

// Inventory Movement Types
export type InventoryTransactionType = 'purchase' | 'sale' | 'adjustment' | 'waste' | 'transfer' | 'count'
export type InventoryReferenceType = 'transaction' | 'appointment' | 'manual' | 'system'

// Payment Types
export type PaymentMethod = 'cash' | 'card' | 'other'
export type PaymentStatus = 'pending' | 'completed' | 'voided'

// Appointment Statuses
export type AppointmentStatus = 'confirmed' | 'completed' | 'cancelled' | 'no_show'

// User Roles
export type UserRole = 'owner' | 'manager' | 'staff'

// Product Categories
export type ProductCategory = 'hair_product' | 'styling_tool' | 'color' | 'chemical' | 'supply' | 'other'

// Product Unit Types
export type ProductUnitType = 'ml' | 'g' | 'piece' | 'bottle' | 'tube' | 'other'

// Session Statuses
export type SessionStatus = 'open' | 'closed' | 'reconciled'

// Reconciliation Statuses
export type ReconciliationStatus = 'pending' | 'approved' | 'rejected'

// Account Statuses
export type AccountStatus = 'active' | 'suspended' | 'cancelled'

// Account Plans
export type AccountPlan = 'starter' | 'professional'

// Gender Types
export type Gender = 'male' | 'female' | 'other'