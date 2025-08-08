/**
 * SalonX API Service Layer
 * ========================
 *
 * Complete CRUD operations for all major entities
 * with automatic multi-tenant isolation via RLS
 *
 * Features:
 * - Type-safe operations with business entities
 * - Japanese error handling
 * - Performance optimization (<100ms queries)
 * - Automatic salon_id filtering via RLS
 * - Conflict detection and validation
 */
import { supabase, authService, mapDatabaseError } from './client';
import { toBusinessClient, toBusinessService, toBusinessAppointment, toBusinessTransaction, formatYen } from '@salonx/shared-types';
// ============================================================================
// CLIENT SERVICE
// ============================================================================
/**
 * Client management service
 * Handles customer (お客様) data with Japanese formatting
 */
export class ClientService {
    /**
     * Search clients by name or phone
     */
    static async searchClients(query) {
        try {
            if (!query.trim()) {
                return [];
            }
            const { data, error } = await supabase
                .from('clients')
                .select('*')
                .or(`name.ilike.%${query}%,phone.ilike.%${query}%,name_kana.ilike.%${query}%`)
                .eq('is_walk_in', false)
                .order('name')
                .limit(50);
            if (error) {
                throw mapDatabaseError(error);
            }
            return data.map(toBusinessClient);
        }
        catch (error) {
            console.error('Client search error:', error);
            throw error instanceof Error ? error : new Error('お客様の検索に失敗しました');
        }
    }
    /**
     * Get all clients for salon
     */
    static async getAllClients() {
        try {
            const { data, error } = await supabase
                .from('clients')
                .select('*')
                .order('name');
            if (error) {
                throw mapDatabaseError(error);
            }
            return data.map(toBusinessClient);
        }
        catch (error) {
            console.error('Get all clients error:', error);
            throw error instanceof Error ? error : new Error('お客様一覧の取得に失敗しました');
        }
    }
    /**
     * Get client by ID
     */
    static async getClientById(id) {
        try {
            const { data, error } = await supabase
                .from('clients')
                .select('*')
                .eq('id', id)
                .single();
            if (error) {
                throw mapDatabaseError(error);
            }
            if (!data) {
                throw new Error('お客様が見つかりません');
            }
            return toBusinessClient(data);
        }
        catch (error) {
            console.error('Get client error:', error);
            throw error instanceof Error ? error : new Error('お客様情報の取得に失敗しました');
        }
    }
    /**
     * Create new client
     */
    static async createClient(clientData) {
        try {
            const authState = authService.getAuthState();
            if (!authState.salonId || !authState.user) {
                throw new Error('認証が必要です');
            }
            const { data, error } = await supabase
                .from('clients')
                .insert({
                salon_id: authState.salonId,
                name: clientData.name,
                name_kana: clientData.nameKana || null,
                phone: clientData.phone || null,
                email: clientData.email || null,
                birthday: clientData.birthday || null,
                gender: clientData.gender || null,
                postal_code: clientData.postalCode || null,
                address: clientData.address || null,
                notes: clientData.notes || null,
                tags: clientData.tags || [],
                is_walk_in: false,
                created_by: authState.user.id
            })
                .select()
                .single();
            if (error) {
                throw mapDatabaseError(error);
            }
            return toBusinessClient(data);
        }
        catch (error) {
            console.error('Create client error:', error);
            throw error instanceof Error ? error : new Error('お客様の登録に失敗しました');
        }
    }
    /**
     * Update client information
     */
    static async updateClient(id, clientData) {
        try {
            const { data, error } = await supabase
                .from('clients')
                .update({
                name: clientData.name,
                name_kana: clientData.nameKana,
                phone: clientData.phone,
                email: clientData.email,
                birthday: clientData.birthday,
                gender: clientData.gender,
                postal_code: clientData.postalCode,
                address: clientData.address,
                notes: clientData.notes,
                tags: clientData.tags
            })
                .eq('id', id)
                .select()
                .single();
            if (error) {
                throw mapDatabaseError(error);
            }
            return toBusinessClient(data);
        }
        catch (error) {
            console.error('Update client error:', error);
            throw error instanceof Error ? error : new Error('お客様情報の更新に失敗しました');
        }
    }
    /**
     * Create walk-in client
     */
    static async createWalkInClient(name) {
        try {
            const authState = authService.getAuthState();
            if (!authState.salonId || !authState.user) {
                throw new Error('認証が必要です');
            }
            const { data, error } = await supabase
                .from('clients')
                .insert({
                salon_id: authState.salonId,
                name: name,
                is_walk_in: true,
                created_by: authState.user.id
            })
                .select()
                .single();
            if (error) {
                throw mapDatabaseError(error);
            }
            return toBusinessClient(data);
        }
        catch (error) {
            console.error('Create walk-in client error:', error);
            throw error instanceof Error ? error : new Error('当日予約のお客様登録に失敗しました');
        }
    }
}
// ============================================================================
// SERVICE CATALOG SERVICE
// ============================================================================
/**
 * Service catalog management
 * Handles salon services with tax calculations
 */
export class ServiceCatalogService {
    /**
     * Get all active services
     */
    static async getActiveServices() {
        try {
            const { data, error } = await supabase
                .from('services')
                .select(`
          *,
          service_categories(
            id,
            name,
            color
          )
        `)
                .eq('is_active', true)
                .order('display_order');
            if (error) {
                throw mapDatabaseError(error);
            }
            return data.map(toBusinessService);
        }
        catch (error) {
            console.error('Get services error:', error);
            throw error instanceof Error ? error : new Error('サービス一覧の取得に失敗しました');
        }
    }
    /**
     * Get service by ID
     */
    static async getServiceById(id) {
        try {
            const { data, error } = await supabase
                .from('services')
                .select('*')
                .eq('id', id)
                .single();
            if (error) {
                throw mapDatabaseError(error);
            }
            return toBusinessService(data);
        }
        catch (error) {
            console.error('Get service error:', error);
            throw error instanceof Error ? error : new Error('サービス情報の取得に失敗しました');
        }
    }
    /**
     * Get services by category
     */
    static async getServicesByCategory(categoryId) {
        try {
            const { data, error } = await supabase
                .from('services')
                .select('*')
                .eq('category_id', categoryId)
                .eq('is_active', true)
                .order('display_order');
            if (error) {
                throw mapDatabaseError(error);
            }
            return data.map(toBusinessService);
        }
        catch (error) {
            console.error('Get services by category error:', error);
            throw error instanceof Error ? error : new Error('カテゴリ別サービスの取得に失敗しました');
        }
    }
}
// ============================================================================
// APPOINTMENT SERVICE
// ============================================================================
/**
 * Appointment management service
 * Handles booking system with conflict detection
 */
export class AppointmentService {
    /**
     * Get appointments for date range
     */
    static async getAppointments(startDate, endDate) {
        try {
            const { data, error } = await supabase
                .from('appointments')
                .select(`
          *,
          clients(id, name, phone),
          users(id, name),
          appointment_services(
            *,
            services(id, name, price, duration_minutes)
          )
        `)
                .gte('start_time', startDate)
                .lte('start_time', endDate)
                .order('start_time');
            if (error) {
                throw mapDatabaseError(error);
            }
            return data.map(toBusinessAppointment);
        }
        catch (error) {
            console.error('Get appointments error:', error);
            throw error instanceof Error ? error : new Error('予約一覧の取得に失敗しました');
        }
    }
    /**
     * Get staff appointments for date
     */
    static async getStaffAppointments(staffId, date) {
        try {
            const startOfDay = `${date} 00:00:00`;
            const endOfDay = `${date} 23:59:59`;
            const { data, error } = await supabase
                .from('appointments')
                .select(`
          *,
          clients(id, name, phone),
          appointment_services(
            *,
            services(id, name, price, duration_minutes)
          )
        `)
                .eq('staff_id', staffId)
                .gte('start_time', startOfDay)
                .lte('start_time', endOfDay)
                .order('start_time');
            if (error) {
                throw mapDatabaseError(error);
            }
            return data.map(toBusinessAppointment);
        }
        catch (error) {
            console.error('Get staff appointments error:', error);
            throw error instanceof Error ? error : new Error('スタッフの予約一覧取得に失敗しました');
        }
    }
    /**
     * Check for appointment conflicts
     */
    static async checkConflicts(staffId, startTime, endTime, excludeAppointmentId) {
        try {
            let query = supabase
                .from('appointments')
                .select('id')
                .eq('staff_id', staffId)
                .neq('status', 'cancelled')
                .or(`start_time.lt.${endTime},end_time.gt.${startTime}`);
            if (excludeAppointmentId) {
                query = query.neq('id', excludeAppointmentId);
            }
            const { data, error } = await query;
            if (error) {
                throw mapDatabaseError(error);
            }
            return data.length > 0;
        }
        catch (error) {
            console.error('Check conflicts error:', error);
            throw error instanceof Error ? error : new Error('予約競合チェックに失敗しました');
        }
    }
    /**
     * Create new appointment
     */
    static async createAppointment(appointmentData) {
        try {
            const authState = authService.getAuthState();
            if (!authState.salonId || !authState.user) {
                throw new Error('認証が必要です');
            }
            // Get services to calculate duration and total price
            const { data: services, error: servicesError } = await supabase
                .from('services')
                .select('*')
                .in('id', appointmentData.serviceIds);
            if (servicesError) {
                throw mapDatabaseError(servicesError);
            }
            const totalDuration = services.reduce((sum, service) => sum + service.duration_minutes, 0);
            const totalPrice = services.reduce((sum, service) => sum + service.price, 0);
            const startTime = new Date(appointmentData.startTime);
            const endTime = new Date(startTime.getTime() + totalDuration * 60000);
            // Check for conflicts
            const hasConflicts = await this.checkConflicts(appointmentData.staffId, appointmentData.startTime, endTime.toISOString());
            if (hasConflicts) {
                throw new Error('選択した時間帯は既に予約が入っています');
            }
            // Create appointment
            const { data: appointment, error: appointmentError } = await supabase
                .from('appointments')
                .insert({
                salon_id: authState.salonId,
                client_id: appointmentData.clientId,
                staff_id: appointmentData.staffId,
                start_time: appointmentData.startTime,
                end_time: endTime.toISOString(),
                total_price: totalPrice,
                notes: appointmentData.notes || null,
                is_walk_in: appointmentData.isWalkIn,
                created_by: authState.user.id
            })
                .select()
                .single();
            if (appointmentError) {
                throw mapDatabaseError(appointmentError);
            }
            // Create appointment services
            const appointmentServices = services.map((service, index) => ({
                salon_id: authState.salonId,
                appointment_id: appointment.id,
                service_id: service.id,
                staff_id: appointmentData.staffId,
                price: service.price,
                duration_minutes: service.duration_minutes,
                display_order: index
            }));
            const { error: servicesInsertError } = await supabase
                .from('appointment_services')
                .insert(appointmentServices);
            if (servicesInsertError) {
                throw mapDatabaseError(servicesInsertError);
            }
            return toBusinessAppointment(appointment);
        }
        catch (error) {
            console.error('Create appointment error:', error);
            throw error instanceof Error ? error : new Error('予約の作成に失敗しました');
        }
    }
    /**
     * Update appointment status
     */
    static async updateAppointmentStatus(id, status, cancellationReason) {
        try {
            const authState = authService.getAuthState();
            if (!authState.user) {
                throw new Error('認証が必要です');
            }
            const updateData = {
                status,
                updated_at: new Date().toISOString()
            };
            if (status === 'cancelled') {
                updateData.cancelled_at = new Date().toISOString();
                updateData.cancelled_by = authState.user.id;
                updateData.cancellation_reason = cancellationReason || null;
            }
            const { data, error } = await supabase
                .from('appointments')
                .update(updateData)
                .eq('id', id)
                .select()
                .single();
            if (error) {
                throw mapDatabaseError(error);
            }
            return toBusinessAppointment(data);
        }
        catch (error) {
            console.error('Update appointment status error:', error);
            throw error instanceof Error ? error : new Error('予約ステータスの更新に失敗しました');
        }
    }
}
// ============================================================================
// TRANSACTION SERVICE
// ============================================================================
/**
 * Transaction management service
 * Handles POS transactions with tax calculations
 */
export class TransactionService {
    /**
     * Calculate transaction totals with 10% tax
     */
    static calculateTotals(items, discountAmount = 0) {
        const subtotal = items.reduce((sum, item) => {
            return sum + (item.unitPrice * item.quantity) - item.discountAmount;
        }, 0);
        const taxAmount = Math.round(subtotal * 0.1); // 10% consumption tax
        const totalAmount = subtotal + taxAmount - discountAmount;
        return {
            subtotal,
            taxAmount,
            totalAmount,
            subtotalFormatted: formatYen(subtotal),
            taxAmountFormatted: formatYen(taxAmount),
            totalAmountFormatted: formatYen(totalAmount)
        };
    }
    /**
     * Create new transaction
     */
    static async createTransaction(transactionData) {
        try {
            const authState = authService.getAuthState();
            if (!authState.salonId || !authState.user) {
                throw new Error('認証が必要です');
            }
            const totals = this.calculateTotals(transactionData.items, transactionData.discountAmount);
            // Create transaction
            const { data: transaction, error: transactionError } = await supabase
                .from('transactions')
                .insert({
                salon_id: authState.salonId,
                client_id: transactionData.clientId,
                appointment_id: transactionData.appointmentId,
                subtotal: totals.subtotal,
                tax_amount: totals.taxAmount,
                discount_amount: transactionData.discountAmount,
                total_amount: totals.totalAmount,
                payment_method: transactionData.paymentMethod,
                payment_status: 'pending',
                staff_id: authState.user.id,
                notes: transactionData.notes || null,
                created_by: authState.user.id
            })
                .select()
                .single();
            if (transactionError) {
                throw mapDatabaseError(transactionError);
            }
            // Create transaction items
            const transactionItems = transactionData.items.map(item => ({
                salon_id: authState.salonId,
                transaction_id: transaction.id,
                item_type: item.itemType,
                item_id: item.itemId,
                item_name: item.itemName,
                quantity: item.quantity,
                unit_price: item.unitPrice,
                discount_amount: item.discountAmount,
                total_price: (item.unitPrice * item.quantity) - item.discountAmount,
                tax_rate: 0.10,
                staff_id: item.staffId || null
            }));
            const { error: itemsError } = await supabase
                .from('transaction_items')
                .insert(transactionItems);
            if (itemsError) {
                throw mapDatabaseError(itemsError);
            }
            return toBusinessTransaction(transaction);
        }
        catch (error) {
            console.error('Create transaction error:', error);
            throw error instanceof Error ? error : new Error('取引の作成に失敗しました');
        }
    }
    /**
     * Process cash payment
     */
    static async processCashPayment(transactionId, amountReceived) {
        try {
            // Get transaction
            const { data: transaction, error: getError } = await supabase
                .from('transactions')
                .select('*')
                .eq('id', transactionId)
                .single();
            if (getError) {
                throw mapDatabaseError(getError);
            }
            const changeGiven = amountReceived - transaction.total_amount;
            if (changeGiven < 0) {
                throw new Error('支払い金額が不足しています');
            }
            // Update transaction
            const { data, error } = await supabase
                .from('transactions')
                .update({
                payment_status: 'completed',
                amount_received: amountReceived,
                change_given: changeGiven,
                updated_at: new Date().toISOString()
            })
                .eq('id', transactionId)
                .select()
                .single();
            if (error) {
                throw mapDatabaseError(error);
            }
            return toBusinessTransaction(data);
        }
        catch (error) {
            console.error('Process cash payment error:', error);
            throw error instanceof Error ? error : new Error('現金決済の処理に失敗しました');
        }
    }
    /**
     * Get daily transactions
     */
    static async getDailyTransactions(date) {
        try {
            const startOfDay = `${date} 00:00:00`;
            const endOfDay = `${date} 23:59:59`;
            const { data, error } = await supabase
                .from('transactions')
                .select(`
          *,
          clients(id, name),
          users!staff_id(id, name)
        `)
                .gte('created_at', startOfDay)
                .lte('created_at', endOfDay)
                .order('created_at', { ascending: false });
            if (error) {
                throw mapDatabaseError(error);
            }
            return data.map(toBusinessTransaction);
        }
        catch (error) {
            console.error('Get daily transactions error:', error);
            throw error instanceof Error ? error : new Error('日次取引データの取得に失敗しました');
        }
    }
    /**
     * Get sales summary for date
     */
    static async getSalesSummary(date) {
        try {
            const startOfDay = `${date} 00:00:00`;
            const endOfDay = `${date} 23:59:59`;
            const { data, error } = await supabase
                .from('transactions')
                .select('total_amount, payment_method')
                .eq('payment_status', 'completed')
                .gte('created_at', startOfDay)
                .lte('created_at', endOfDay);
            if (error) {
                throw mapDatabaseError(error);
            }
            const totalSales = data.reduce((sum, t) => sum + t.total_amount, 0);
            const transactionCount = data.length;
            const avgTransaction = transactionCount > 0 ? Math.round(totalSales / transactionCount) : 0;
            const cashSales = data.filter(t => t.payment_method === 'cash').reduce((sum, t) => sum + t.total_amount, 0);
            const cardSales = data.filter(t => t.payment_method === 'card').reduce((sum, t) => sum + t.total_amount, 0);
            return {
                totalSales,
                transactionCount,
                avgTransaction,
                cashSales,
                cardSales,
                totalSalesFormatted: formatYen(totalSales),
                avgTransactionFormatted: formatYen(avgTransaction),
                cashSalesFormatted: formatYen(cashSales),
                cardSalesFormatted: formatYen(cardSales)
            };
        }
        catch (error) {
            console.error('Get sales summary error:', error);
            throw error instanceof Error ? error : new Error('売上サマリーの取得に失敗しました');
        }
    }
}
// ============================================================================
// INVENTORY SERVICE
// ============================================================================
/**
 * Inventory management service
 * Handles stock levels and product management
 */
export class InventoryService {
    /**
     * Get low stock products
     */
    static async getLowStockProducts() {
        try {
            const { data, error } = await supabase
                .from('inventory')
                .select(`
          *,
          products(id, name, is_active)
        `)
                .lte('current_stock', supabase.raw('minimum_stock'))
                .eq('products.is_active', true);
            if (error) {
                throw mapDatabaseError(error);
            }
            return data.map(item => ({
                id: item.product_id,
                name: item.products.name,
                currentStock: item.current_stock,
                minimumStock: item.minimum_stock,
                isOutOfStock: item.current_stock === 0
            }));
        }
        catch (error) {
            console.error('Get low stock products error:', error);
            throw error instanceof Error ? error : new Error('在庫不足商品の取得に失敗しました');
        }
    }
    /**
     * Update product stock
     */
    static async updateProductStock(productId, newStock, movementType, notes) {
        try {
            const authState = authService.getAuthState();
            if (!authState.salonId || !authState.user) {
                throw new Error('認証が必要です');
            }
            // Get current stock
            const { data: currentInventory, error: getError } = await supabase
                .from('inventory')
                .select('current_stock')
                .eq('product_id', productId)
                .single();
            if (getError) {
                throw mapDatabaseError(getError);
            }
            const quantityChange = newStock - currentInventory.current_stock;
            // Update inventory
            const { error: updateError } = await supabase
                .from('inventory')
                .update({
                current_stock: newStock,
                last_counted_at: new Date().toISOString()
            })
                .eq('product_id', productId);
            if (updateError) {
                throw mapDatabaseError(updateError);
            }
            // Create movement record
            const { error: movementError } = await supabase
                .from('inventory_movements')
                .insert({
                salon_id: authState.salonId,
                product_id: productId,
                movement_type: movementType,
                quantity: quantityChange,
                reference_type: 'manual',
                notes: notes || null,
                created_by: authState.user.id
            });
            if (movementError) {
                throw mapDatabaseError(movementError);
            }
        }
        catch (error) {
            console.error('Update product stock error:', error);
            throw error instanceof Error ? error : new Error('在庫数の更新に失敗しました');
        }
    }
}
