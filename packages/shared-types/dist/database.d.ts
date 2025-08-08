/**
 * SalonX Database Type Definitions
 * ================================
 *
 * Complete TypeScript type definitions for all database tables.
 * These types ensure type safety across both Admin and POS systems.
 *
 * Design Principles:
 * - Multi-tenant architecture with salon_id on all tables
 * - Japanese business compliance (names, addresses, tax)
 * - Simplified from original (no over-engineering)
 * - Zero 'any' types for complete type safety
 */
export type Json = string | number | boolean | null | {
    [key: string]: Json | undefined;
} | Json[];
export interface Database {
    public: {
        Tables: {
            accounts: {
                Row: {
                    id: string;
                    owner_email: string;
                    stripe_customer_id: string | null;
                    current_plan: 'starter' | 'professional';
                    status: 'active' | 'suspended' | 'cancelled';
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    owner_email: string;
                    stripe_customer_id?: string | null;
                    current_plan?: 'starter' | 'professional';
                    status?: 'active' | 'suspended' | 'cancelled';
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    owner_email?: string;
                    stripe_customer_id?: string | null;
                    current_plan?: 'starter' | 'professional';
                    status?: 'active' | 'suspended' | 'cancelled';
                    updated_at?: string;
                };
            };
            salons: {
                Row: {
                    id: string;
                    account_id: string;
                    name: string;
                    name_kana: string | null;
                    phone: string | null;
                    email: string | null;
                    postal_code: string | null;
                    prefecture: string | null;
                    city: string | null;
                    address_line1: string | null;
                    address_line2: string | null;
                    business_hours: Json;
                    settings: Json;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    account_id: string;
                    name: string;
                    name_kana?: string | null;
                    phone?: string | null;
                    email?: string | null;
                    postal_code?: string | null;
                    prefecture?: string | null;
                    city?: string | null;
                    address_line1?: string | null;
                    address_line2?: string | null;
                    business_hours?: Json;
                    settings?: Json;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    name?: string;
                    name_kana?: string | null;
                    phone?: string | null;
                    email?: string | null;
                    postal_code?: string | null;
                    prefecture?: string | null;
                    city?: string | null;
                    address_line1?: string | null;
                    address_line2?: string | null;
                    business_hours?: Json;
                    settings?: Json;
                    updated_at?: string;
                };
            };
            users: {
                Row: {
                    id: string;
                    salon_id: string;
                    email: string;
                    name: string;
                    name_kana: string | null;
                    role: 'owner' | 'manager' | 'staff';
                    is_active: boolean;
                    phone: string | null;
                    avatar_url: string | null;
                    commission_rate: number | null;
                    settings: Json;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id: string;
                    salon_id: string;
                    email: string;
                    name: string;
                    name_kana?: string | null;
                    role?: 'owner' | 'manager' | 'staff';
                    is_active?: boolean;
                    phone?: string | null;
                    avatar_url?: string | null;
                    commission_rate?: number | null;
                    settings?: Json;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    email?: string;
                    name?: string;
                    name_kana?: string | null;
                    role?: 'owner' | 'manager' | 'staff';
                    is_active?: boolean;
                    phone?: string | null;
                    avatar_url?: string | null;
                    commission_rate?: number | null;
                    settings?: Json;
                    updated_at?: string;
                };
            };
            clients: {
                Row: {
                    id: string;
                    salon_id: string;
                    name: string;
                    name_kana: string | null;
                    phone: string | null;
                    email: string | null;
                    birthday: string | null;
                    gender: 'male' | 'female' | 'other' | null;
                    postal_code: string | null;
                    address: string | null;
                    notes: string | null;
                    tags: string[] | null;
                    is_walk_in: boolean;
                    settings: Json;
                    created_at: string;
                    updated_at: string;
                    created_by: string | null;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    name: string;
                    name_kana?: string | null;
                    phone?: string | null;
                    email?: string | null;
                    birthday?: string | null;
                    gender?: 'male' | 'female' | 'other' | null;
                    postal_code?: string | null;
                    address?: string | null;
                    notes?: string | null;
                    tags?: string[] | null;
                    is_walk_in?: boolean;
                    settings?: Json;
                    created_at?: string;
                    updated_at?: string;
                    created_by?: string | null;
                };
                Update: {
                    name?: string;
                    name_kana?: string | null;
                    phone?: string | null;
                    email?: string | null;
                    birthday?: string | null;
                    gender?: 'male' | 'female' | 'other' | null;
                    postal_code?: string | null;
                    address?: string | null;
                    notes?: string | null;
                    tags?: string[] | null;
                    is_walk_in?: boolean;
                    settings?: Json;
                    updated_at?: string;
                };
            };
            services: {
                Row: {
                    id: string;
                    salon_id: string;
                    category_id: string | null;
                    name: string;
                    name_kana: string | null;
                    description: string | null;
                    price: number;
                    duration_minutes: number;
                    is_active: boolean;
                    display_order: number;
                    created_at: string;
                    updated_at: string;
                    created_by: string | null;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    category_id?: string | null;
                    name: string;
                    name_kana?: string | null;
                    description?: string | null;
                    price: number;
                    duration_minutes: number;
                    is_active?: boolean;
                    display_order?: number;
                    created_at?: string;
                    updated_at?: string;
                    created_by?: string | null;
                };
                Update: {
                    category_id?: string | null;
                    name?: string;
                    name_kana?: string | null;
                    description?: string | null;
                    price?: number;
                    duration_minutes?: number;
                    is_active?: boolean;
                    display_order?: number;
                    updated_at?: string;
                };
            };
            appointments: {
                Row: {
                    id: string;
                    salon_id: string;
                    client_id: string;
                    staff_id: string;
                    start_time: string;
                    end_time: string;
                    status: 'confirmed' | 'completed' | 'cancelled' | 'no_show';
                    total_price: number | null;
                    notes: string | null;
                    is_walk_in: boolean;
                    cancelled_at: string | null;
                    cancelled_by: string | null;
                    cancellation_reason: string | null;
                    created_at: string;
                    updated_at: string;
                    created_by: string | null;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    client_id: string;
                    staff_id: string;
                    start_time: string;
                    end_time: string;
                    status?: 'confirmed' | 'completed' | 'cancelled' | 'no_show';
                    total_price?: number | null;
                    notes?: string | null;
                    is_walk_in?: boolean;
                    cancelled_at?: string | null;
                    cancelled_by?: string | null;
                    cancellation_reason?: string | null;
                    created_at?: string;
                    updated_at?: string;
                    created_by?: string | null;
                };
                Update: {
                    client_id?: string;
                    staff_id?: string;
                    start_time?: string;
                    end_time?: string;
                    status?: 'confirmed' | 'completed' | 'cancelled' | 'no_show';
                    total_price?: number | null;
                    notes?: string | null;
                    is_walk_in?: boolean;
                    cancelled_at?: string | null;
                    cancelled_by?: string | null;
                    cancellation_reason?: string | null;
                    updated_at?: string;
                };
            };
            transactions: {
                Row: {
                    id: string;
                    salon_id: string;
                    client_id: string | null;
                    appointment_id: string | null;
                    subtotal: number;
                    tax_amount: number;
                    discount_amount: number;
                    total_amount: number;
                    payment_method: 'cash' | 'card' | 'other';
                    payment_status: 'pending' | 'completed' | 'voided';
                    payment_reference: string | null;
                    amount_received: number | null;
                    change_given: number | null;
                    staff_id: string;
                    processed_by: string | null;
                    voided_by: string | null;
                    voided_at: string | null;
                    void_reason: string | null;
                    receipt_number: string | null;
                    notes: string | null;
                    created_at: string;
                    updated_at: string;
                    created_by: string;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    client_id?: string | null;
                    appointment_id?: string | null;
                    subtotal: number;
                    tax_amount?: number;
                    discount_amount?: number;
                    total_amount: number;
                    payment_method?: 'cash' | 'card' | 'other';
                    payment_status?: 'pending' | 'completed' | 'voided';
                    payment_reference?: string | null;
                    amount_received?: number | null;
                    change_given?: number | null;
                    staff_id: string;
                    processed_by?: string | null;
                    voided_by?: string | null;
                    voided_at?: string | null;
                    void_reason?: string | null;
                    receipt_number?: string | null;
                    notes?: string | null;
                    created_at?: string;
                    updated_at?: string;
                    created_by: string;
                };
                Update: {
                    client_id?: string | null;
                    appointment_id?: string | null;
                    subtotal?: number;
                    tax_amount?: number;
                    discount_amount?: number;
                    total_amount?: number;
                    payment_method?: 'cash' | 'card' | 'other';
                    payment_status?: 'pending' | 'completed' | 'voided';
                    payment_reference?: string | null;
                    amount_received?: number | null;
                    change_given?: number | null;
                    processed_by?: string | null;
                    voided_by?: string | null;
                    voided_at?: string | null;
                    void_reason?: string | null;
                    notes?: string | null;
                    updated_at?: string;
                };
            };
            user_profiles: {
                Row: {
                    user_id: string;
                    email: string;
                    salon_id: string;
                    salon_name: string;
                    role: 'owner' | 'manager' | 'staff';
                    family_name: string;
                    given_name: string;
                    display_name: string;
                    is_active: boolean;
                };
            };
        };
        Views: {
            user_profiles: {
                Row: {
                    user_id: string;
                    email: string;
                    salon_id: string;
                    salon_name: string;
                    role: 'owner' | 'manager' | 'staff';
                    family_name: string;
                    given_name: string;
                    display_name: string;
                    is_active: boolean;
                };
            };
        };
        Functions: {
            [_ in never]: never;
        };
        Enums: {
            [_ in never]: never;
        };
        CompositeTypes: {
            [_ in never]: never;
        };
    };
}
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row'];
export type TablesInsert<T extends keyof Database['public']['Tables']> = T extends keyof Database['public']['Tables'] ? 'Insert' extends keyof Database['public']['Tables'][T] ? Database['public']['Tables'][T]['Insert'] : never : never;
export type TablesUpdate<T extends keyof Database['public']['Tables']> = T extends keyof Database['public']['Tables'] ? 'Update' extends keyof Database['public']['Tables'][T] ? Database['public']['Tables'][T]['Update'] : never : never;
export type Account = Tables<'accounts'>;
export type Salon = Tables<'salons'>;
export type User = Tables<'users'>;
export type Client = Tables<'clients'>;
export type Service = Tables<'services'>;
export type Appointment = Tables<'appointments'>;
export type Transaction = Tables<'transactions'>;
export type UserProfile = Database['public']['Views']['user_profiles']['Row'];
export type { Product, Inventory, POSSession, CashReconciliation } from './database/index';
//# sourceMappingURL=database.d.ts.map