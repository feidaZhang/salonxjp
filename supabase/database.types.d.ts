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
                    capacity: number | null;
                    shift_start: string | null;
                    shift_end: string | null;
                    break_slots: Json | null;
                    capacity_history: Json | null;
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
                    capacity?: number | null;
                    shift_start?: string | null;
                    shift_end?: string | null;
                    break_slots?: Json | null;
                    capacity_history?: Json | null;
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
                    capacity?: number | null;
                    shift_start?: string | null;
                    shift_end?: string | null;
                    break_slots?: Json | null;
                    capacity_history?: Json | null;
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
            client_photos: {
                Row: {
                    id: string;
                    salon_id: string;
                    client_id: string;
                    photo_url: string;
                    thumbnail_url: string | null;
                    caption: string | null;
                    service_id: string | null;
                    appointment_id: string | null;
                    created_at: string;
                    created_by: string;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    client_id: string;
                    photo_url: string;
                    thumbnail_url?: string | null;
                    caption?: string | null;
                    service_id?: string | null;
                    appointment_id?: string | null;
                    created_at?: string;
                    created_by: string;
                };
                Update: {
                    caption?: string | null;
                };
            };
            client_notes: {
                Row: {
                    id: string;
                    salon_id: string;
                    client_id: string;
                    appointment_id: string | null;
                    note: string;
                    is_private: boolean;
                    created_at: string;
                    created_by: string;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    client_id: string;
                    appointment_id?: string | null;
                    note: string;
                    is_private?: boolean;
                    created_at?: string;
                    created_by: string;
                };
                Update: {
                    note?: string;
                    is_private?: boolean;
                };
            };
            service_categories: {
                Row: {
                    id: string;
                    salon_id: string;
                    name: string;
                    name_kana: string | null;
                    display_order: number;
                    color: string | null;
                    is_active: boolean;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    name: string;
                    name_kana?: string | null;
                    display_order?: number;
                    color?: string | null;
                    is_active?: boolean;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    name?: string;
                    name_kana?: string | null;
                    display_order?: number;
                    color?: string | null;
                    is_active?: boolean;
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
                    service_ids: string[] | null;
                    is_break: boolean | null;
                    is_overlapping: boolean | null;
                    audit_log: Json | null;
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
                    service_ids?: string[] | null;
                    is_break?: boolean | null;
                    is_overlapping?: boolean | null;
                    audit_log?: Json | null;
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
                    service_ids?: string[] | null;
                    is_break?: boolean | null;
                    is_overlapping?: boolean | null;
                    audit_log?: Json | null;
                    cancelled_at?: string | null;
                    cancelled_by?: string | null;
                    cancellation_reason?: string | null;
                    updated_at?: string;
                };
            };
            appointment_services: {
                Row: {
                    id: string;
                    salon_id: string;
                    appointment_id: string;
                    service_id: string;
                    staff_id: string;
                    price: number;
                    duration_minutes: number;
                    display_order: number;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    appointment_id: string;
                    service_id: string;
                    staff_id: string;
                    price: number;
                    duration_minutes: number;
                    display_order?: number;
                    created_at?: string;
                };
                Update: {
                    staff_id?: string;
                    price?: number;
                    duration_minutes?: number;
                    display_order?: number;
                };
            };
            products: {
                Row: {
                    id: string;
                    salon_id: string;
                    name: string;
                    name_kana: string | null;
                    sku: string | null;
                    barcode: string | null;
                    category: string | null;
                    description: string | null;
                    cost_price: number;
                    retail_price: number;
                    supplier_id: string | null;
                    is_trackable: boolean;
                    is_active: boolean;
                    created_at: string;
                    updated_at: string;
                    created_by: string | null;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    name: string;
                    name_kana?: string | null;
                    sku?: string | null;
                    barcode?: string | null;
                    category?: string | null;
                    description?: string | null;
                    cost_price?: number;
                    retail_price: number;
                    supplier_id?: string | null;
                    is_trackable?: boolean;
                    is_active?: boolean;
                    created_at?: string;
                    updated_at?: string;
                    created_by?: string | null;
                };
                Update: {
                    name?: string;
                    name_kana?: string | null;
                    sku?: string | null;
                    barcode?: string | null;
                    category?: string | null;
                    description?: string | null;
                    cost_price?: number;
                    retail_price?: number;
                    supplier_id?: string | null;
                    is_trackable?: boolean;
                    is_active?: boolean;
                    updated_at?: string;
                };
            };
            inventory: {
                Row: {
                    id: string;
                    salon_id: string;
                    product_id: string;
                    current_stock: number;
                    minimum_stock: number;
                    maximum_stock: number | null;
                    last_restocked_at: string | null;
                    last_counted_at: string | null;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    product_id: string;
                    current_stock?: number;
                    minimum_stock?: number;
                    maximum_stock?: number | null;
                    last_restocked_at?: string | null;
                    last_counted_at?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    current_stock?: number;
                    minimum_stock?: number;
                    maximum_stock?: number | null;
                    last_restocked_at?: string | null;
                    last_counted_at?: string | null;
                    updated_at?: string;
                };
            };
            inventory_movements: {
                Row: {
                    id: string;
                    salon_id: string;
                    product_id: string;
                    movement_type: 'purchase' | 'sale' | 'adjustment' | 'return' | 'damage';
                    quantity: number;
                    reference_type: 'transaction' | 'manual' | 'appointment' | null;
                    reference_id: string | null;
                    notes: string | null;
                    created_at: string;
                    created_by: string;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    product_id: string;
                    movement_type: 'purchase' | 'sale' | 'adjustment' | 'return' | 'damage';
                    quantity: number;
                    reference_type?: 'transaction' | 'manual' | 'appointment' | null;
                    reference_id?: string | null;
                    notes?: string | null;
                    created_at?: string;
                    created_by: string;
                };
                Update: {
                    notes?: string | null;
                };
            };
            suppliers: {
                Row: {
                    id: string;
                    salon_id: string;
                    name: string;
                    name_kana: string | null;
                    contact_person: string | null;
                    phone: string | null;
                    email: string | null;
                    address: string | null;
                    payment_terms: string | null;
                    is_active: boolean;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    name: string;
                    name_kana?: string | null;
                    contact_person?: string | null;
                    phone?: string | null;
                    email?: string | null;
                    address?: string | null;
                    payment_terms?: string | null;
                    is_active?: boolean;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    name?: string;
                    name_kana?: string | null;
                    contact_person?: string | null;
                    phone?: string | null;
                    email?: string | null;
                    address?: string | null;
                    payment_terms?: string | null;
                    is_active?: boolean;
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
            transaction_items: {
                Row: {
                    id: string;
                    salon_id: string;
                    transaction_id: string;
                    item_type: 'service' | 'product';
                    item_id: string;
                    item_name: string;
                    quantity: number;
                    unit_price: number;
                    discount_amount: number;
                    total_price: number;
                    tax_rate: number;
                    staff_id: string | null;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    transaction_id: string;
                    item_type: 'service' | 'product';
                    item_id: string;
                    item_name: string;
                    quantity: number;
                    unit_price: number;
                    discount_amount?: number;
                    total_price: number;
                    tax_rate?: number;
                    staff_id?: string | null;
                    created_at?: string;
                };
                Update: {
                    quantity?: number;
                    discount_amount?: number;
                    total_price?: number;
                };
            };
            cash_management: {
                Row: {
                    id: string;
                    salon_id: string;
                    date: string;
                    opening_balance: number;
                    closing_balance: number | null;
                    expected_balance: number | null;
                    variance: number | null;
                    cash_sales: number;
                    cash_payments: number;
                    notes: string | null;
                    closed_by: string | null;
                    closed_at: string | null;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    date: string;
                    opening_balance: number;
                    closing_balance?: number | null;
                    expected_balance?: number | null;
                    variance?: number | null;
                    cash_sales?: number;
                    cash_payments?: number;
                    notes?: string | null;
                    closed_by?: string | null;
                    closed_at?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    opening_balance?: number;
                    closing_balance?: number | null;
                    expected_balance?: number | null;
                    variance?: number | null;
                    cash_sales?: number;
                    cash_payments?: number;
                    notes?: string | null;
                    closed_by?: string | null;
                    closed_at?: string | null;
                    updated_at?: string;
                };
            };
            staff_schedules: {
                Row: {
                    id: string;
                    salon_id: string;
                    staff_id: string;
                    date: string;
                    start_time: string | null;
                    end_time: string | null;
                    break_start: string | null;
                    break_end: string | null;
                    is_available: boolean;
                    notes: string | null;
                    created_at: string;
                    updated_at: string;
                    created_by: string | null;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    staff_id: string;
                    date: string;
                    start_time?: string | null;
                    end_time?: string | null;
                    break_start?: string | null;
                    break_end?: string | null;
                    is_available?: boolean;
                    notes?: string | null;
                    created_at?: string;
                    updated_at?: string;
                    created_by?: string | null;
                };
                Update: {
                    start_time?: string | null;
                    end_time?: string | null;
                    break_start?: string | null;
                    break_end?: string | null;
                    is_available?: boolean;
                    notes?: string | null;
                    updated_at?: string;
                };
            };
            staff_commissions: {
                Row: {
                    id: string;
                    salon_id: string;
                    staff_id: string;
                    transaction_id: string;
                    service_amount: number;
                    product_amount: number;
                    commission_rate: number;
                    commission_amount: number;
                    status: 'pending' | 'approved' | 'paid';
                    paid_at: string | null;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    staff_id: string;
                    transaction_id: string;
                    service_amount: number;
                    product_amount: number;
                    commission_rate: number;
                    commission_amount: number;
                    status?: 'pending' | 'approved' | 'paid';
                    paid_at?: string | null;
                    created_at?: string;
                };
                Update: {
                    status?: 'pending' | 'approved' | 'paid';
                    paid_at?: string | null;
                };
            };
            salon_settings: {
                Row: {
                    id: string;
                    salon_id: string;
                    setting_key: string;
                    setting_value: Json;
                    setting_type: 'business' | 'pos' | 'appointment' | 'notification' | 'other';
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    setting_key: string;
                    setting_value: Json;
                    setting_type?: 'business' | 'pos' | 'appointment' | 'notification' | 'other';
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    setting_value?: Json;
                    updated_at?: string;
                };
            };
            tax_rates: {
                Row: {
                    id: string;
                    salon_id: string;
                    name: string;
                    rate: number;
                    is_default: boolean;
                    is_active: boolean;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    name: string;
                    rate: number;
                    is_default?: boolean;
                    is_active?: boolean;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    name?: string;
                    rate?: number;
                    is_default?: boolean;
                    is_active?: boolean;
                    updated_at?: string;
                };
            };
            daily_summaries: {
                Row: {
                    id: string;
                    salon_id: string;
                    date: string;
                    total_sales: number;
                    service_sales: number;
                    product_sales: number;
                    appointment_count: number;
                    completed_count: number;
                    cancelled_count: number;
                    no_show_count: number;
                    new_client_count: number;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    date: string;
                    total_sales?: number;
                    service_sales?: number;
                    product_sales?: number;
                    appointment_count?: number;
                    completed_count?: number;
                    cancelled_count?: number;
                    no_show_count?: number;
                    new_client_count?: number;
                    created_at?: string;
                };
                Update: {
                    total_sales?: number;
                    service_sales?: number;
                    product_sales?: number;
                    appointment_count?: number;
                    completed_count?: number;
                    cancelled_count?: number;
                    no_show_count?: number;
                    new_client_count?: number;
                };
            };
            audit_logs: {
                Row: {
                    id: string;
                    salon_id: string;
                    user_id: string;
                    action: string;
                    resource: string;
                    resource_id: string | null;
                    old_data: Json | null;
                    new_data: Json | null;
                    ip_address: string | null;
                    user_agent: string | null;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    user_id: string;
                    action: string;
                    resource: string;
                    resource_id?: string | null;
                    old_data?: Json | null;
                    new_data?: Json | null;
                    ip_address?: string | null;
                    user_agent?: string | null;
                    created_at?: string;
                };
                Update: {};
            };
            sync_queue: {
                Row: {
                    id: string;
                    salon_id: string;
                    device_id: string;
                    operation: 'create' | 'update' | 'delete';
                    table_name: string;
                    record_id: string;
                    data: Json;
                    retry_count: number;
                    status: 'pending' | 'processing' | 'completed' | 'failed';
                    error_message: string | null;
                    created_at: string;
                    processed_at: string | null;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    device_id: string;
                    operation: 'create' | 'update' | 'delete';
                    table_name: string;
                    record_id: string;
                    data: Json;
                    retry_count?: number;
                    status?: 'pending' | 'processing' | 'completed' | 'failed';
                    error_message?: string | null;
                    created_at?: string;
                    processed_at?: string | null;
                };
                Update: {
                    retry_count?: number;
                    status?: 'pending' | 'processing' | 'completed' | 'failed';
                    error_message?: string | null;
                    processed_at?: string | null;
                };
            };
            notifications: {
                Row: {
                    id: string;
                    salon_id: string;
                    user_id: string | null;
                    type: 'appointment' | 'inventory' | 'system' | 'promotion';
                    title: string;
                    message: string;
                    data: Json | null;
                    is_read: boolean;
                    read_at: string | null;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    user_id?: string | null;
                    type: 'appointment' | 'inventory' | 'system' | 'promotion';
                    title: string;
                    message: string;
                    data?: Json | null;
                    is_read?: boolean;
                    read_at?: string | null;
                    created_at?: string;
                };
                Update: {
                    is_read?: boolean;
                    read_at?: string | null;
                };
            };
            staff_break_slots: {
                Row: {
                    id: string;
                    salon_id: string;
                    staff_id: string;
                    day_of_week: number;
                    start_time: string;
                    end_time: string;
                    break_type: 'lunch' | 'rest' | 'personal';
                    is_active: boolean;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    salon_id: string;
                    staff_id: string;
                    day_of_week: number;
                    start_time: string;
                    end_time: string;
                    break_type?: 'lunch' | 'rest' | 'personal';
                    is_active?: boolean;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    day_of_week?: number;
                    start_time?: string;
                    end_time?: string;
                    break_type?: 'lunch' | 'rest' | 'personal';
                    is_active?: boolean;
                    updated_at?: string;
                };
            };
            staff_capacity_summary: {
                Row: {
                    salon_id: string;
                    staff_id: string;
                    staff_name: string;
                    capacity: number | null;
                    shift_start: string | null;
                    shift_end: string | null;
                    break_slots: Json | null;
                    is_active: boolean;
                    today_bookings: number | null;
                    today_appointments: Json | null;
                };
                Insert: never;
                Update: never;
            };
        };
        Enums: {
            user_role: ['owner', 'manager', 'staff'];
            appointment_status: ['confirmed', 'completed', 'cancelled', 'no_show'];
            payment_method: ['cash', 'card', 'other'];
            payment_status: ['pending', 'completed', 'voided'];
            transaction_status: ['pending', 'processing', 'completed', 'failed', 'refunded', 'voided'];
            movement_type: ['purchase', 'sale', 'adjustment', 'return', 'damage'];
            notification_type: ['appointment', 'inventory', 'system', 'promotion'];
            setting_type: ['business', 'pos', 'appointment', 'notification', 'other'];
            sync_status: ['pending', 'processing', 'completed', 'failed'];
            commission_status: ['pending', 'approved', 'paid'];
        };
        Views: {};
        Functions: {};
    };
}
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row'];
export type InsertTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert'];
export type UpdateTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update'];
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T];
export type Account = Tables<'accounts'>;
export type Salon = Tables<'salons'>;
export type User = Tables<'users'>;
export type Client = Tables<'clients'>;
export type Service = Tables<'services'>;
export type Appointment = Tables<'appointments'>;
export type Product = Tables<'products'>;
export type Transaction = Tables<'transactions'>;
export type UserRole = Enums<'user_role'>;
export type AppointmentStatus = Enums<'appointment_status'>;
export type PaymentMethod = Enums<'payment_method'>;
export type PaymentStatus = Enums<'payment_status'>;
//# sourceMappingURL=database.types.d.ts.map