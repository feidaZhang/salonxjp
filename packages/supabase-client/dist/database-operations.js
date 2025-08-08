/**
 * SalonX Multi-Tenant Database Operations
 *
 * Type-safe database utilities with automatic tenant isolation via RLS.
 * All operations respect salon boundaries and include Japanese compliance.
 *
 * Features:
 * - Automatic RLS filtering by salon_id from JWT
 * - Japanese cultural compliance validation
 * - Optimistic updates for better UX
 * - Performance monitoring and error handling
 * - Type-safe operations using shared types
 */
import { toBusinessClient, toBusinessAppointment, toBusinessService } from '@salonx/shared-types';
import { createClient } from './client';
import { getErrorMessage, validateJapaneseCompliance, formatJapanesePhone, formatJapanesePostalCode, formatCurrency, calculateTaxAmount } from '@salonx/japanese-compliance';
/**
 * Base class for multi-tenant database operations
 * Provides common functionality for all entity operations
 */
class BaseDatabaseOperations {
    constructor(tableName) {
        this.supabase = createClient();
        this.tableName = tableName;
    }
    /**
     * Get all records for the current salon
     * RLS automatically filters by salon_id
     */
    async getAll(select = '*') {
        const startTime = performance.now();
        try {
            const { data, error } = await this.supabase
                .from(this.tableName)
                .select(select)
                .order('created_at', { ascending: false });
            if (error) {
                console.error(`[SalonX] Error fetching ${this.tableName}:`, error.message);
                throw new Error(getErrorMessage('server'));
            }
            this.logPerformance('getAll', startTime);
            return data;
        }
        catch (error) {
            this.logPerformance('getAll', startTime, error);
            throw error;
        }
    }
    /**
     * Get a single record by ID
     * RLS ensures only salon-scoped records are returned
     */
    async getById(id, select = '*') {
        const startTime = performance.now();
        try {
            const { data, error } = await this.supabase
                .from(this.tableName)
                .select(select)
                .eq('id', id)
                .single();
            if (error) {
                if (error.code === 'PGRST116') {
                    // Row not found or RLS blocked access
                    return null;
                }
                console.error(`[SalonX] Error fetching ${this.tableName} by ID:`, error.message);
                throw new Error(getErrorMessage('server'));
            }
            this.logPerformance('getById', startTime);
            return data;
        }
        catch (error) {
            this.logPerformance('getById', startTime, error);
            throw error;
        }
    }
    /**
     * Create a new record
     * salon_id is automatically set from JWT claims
     */
    async create(data) {
        const startTime = performance.now();
        try {
            // Validate Japanese compliance if applicable
            this.validateJapaneseCompliance(data);
            const { data: result, error } = await this.supabase
                .from(this.tableName)
                .insert(data)
                .select()
                .single();
            if (error) {
                console.error(`[SalonX] Error creating ${this.tableName}:`, error.message);
                throw new Error(getErrorMessage('server'));
            }
            this.logPerformance('create', startTime);
            console.info(`[SalonX] Created ${this.tableName}:`, result.id);
            return result;
        }
        catch (error) {
            this.logPerformance('create', startTime, error);
            throw error;
        }
    }
    /**
     * Update an existing record
     * RLS ensures only salon-scoped records can be updated
     */
    async update(id, data) {
        const startTime = performance.now();
        try {
            // Validate Japanese compliance if applicable
            this.validateJapaneseCompliance(data);
            const { data: result, error } = await this.supabase
                .from(this.tableName)
                .update(data)
                .eq('id', id)
                .select()
                .single();
            if (error) {
                if (error.code === 'PGRST116') {
                    throw new Error('更新する権限がありません');
                }
                console.error(`[SalonX] Error updating ${this.tableName}:`, error.message);
                throw new Error(getErrorMessage('server'));
            }
            this.logPerformance('update', startTime);
            console.info(`[SalonX] Updated ${this.tableName}:`, id);
            return result;
        }
        catch (error) {
            this.logPerformance('update', startTime, error);
            throw error;
        }
    }
    /**
     * Delete a record (soft delete where applicable)
     * RLS ensures only salon-scoped records can be deleted
     */
    async delete(id) {
        const startTime = performance.now();
        try {
            const { error } = await this.supabase
                .from(this.tableName)
                .delete()
                .eq('id', id);
            if (error) {
                if (error.code === 'PGRST116') {
                    throw new Error('削除する権限がありません');
                }
                console.error(`[SalonX] Error deleting ${this.tableName}:`, error.message);
                throw new Error(getErrorMessage('server'));
            }
            this.logPerformance('delete', startTime);
            console.info(`[SalonX] Deleted ${this.tableName}:`, id);
            return true;
        }
        catch (error) {
            this.logPerformance('delete', startTime, error);
            throw error;
        }
    }
    /**
     * Search records with filters
     * RLS automatically scopes to current salon
     */
    async search(column, value, select = '*') {
        const startTime = performance.now();
        try {
            const { data, error } = await this.supabase
                .from(this.tableName)
                .select(select)
                .ilike(column, `%${value}%`)
                .order('created_at', { ascending: false })
                .limit(50); // Reasonable limit for search results
            if (error) {
                console.error(`[SalonX] Error searching ${this.tableName}:`, error.message);
                throw new Error(getErrorMessage('server'));
            }
            this.logPerformance('search', startTime);
            return data;
        }
        catch (error) {
            this.logPerformance('search', startTime, error);
            throw error;
        }
    }
    /**
     * Validate Japanese cultural compliance
     */
    validateJapaneseCompliance(data) {
        if (process.env.NEXT_PUBLIC_CULTURAL_VALIDATION !== 'strict') {
            return;
        }
        const dataString = JSON.stringify(data).toLowerCase();
        const result = validateJapaneseCompliance(dataString);
        if (!result.isValid) {
            console.error('[SalonX] Cultural compliance violation:', result.violations);
            throw new Error(`文化的コンプライアンス違反: ${result.violations.join(', ')}`);
        }
    }
    /**
     * Log performance metrics
     */
    logPerformance(operation, startTime, error) {
        const duration = performance.now() - startTime;
        const logLevel = duration > 100 ? 'warn' : 'debug';
        if (error) {
            console.error(`[SalonX] ${this.tableName}.${operation} failed after ${duration.toFixed(2)}ms:`, error);
        }
        else {
            console[logLevel](`[SalonX] ${this.tableName}.${operation} completed in ${duration.toFixed(2)}ms`);
        }
        // Performance monitoring (could integrate with APM tools)
        if (duration > 200) {
            console.warn(`[SalonX] Slow query detected: ${this.tableName}.${operation} took ${duration.toFixed(2)}ms`);
        }
    }
}
/**
 * Client (Customer) Database Operations
 * Manages お客様 data with Japanese compliance
 */
export class ClientOperations extends BaseDatabaseOperations {
    constructor() {
        super('clients');
    }
    async getAllClients() {
        const clients = await this.getAll('id, name, name_kana, phone, email, birthday, created_at, updated_at');
        return clients.map(this.transformToBusinessClient);
    }
    async getClientById(id) {
        const client = await this.getById(id);
        return client ? this.transformToBusinessClient(client) : null;
    }
    async createClient(clientData) {
        // Use the name directly from BusinessClient interface
        const name = clientData.name;
        const dbData = {
            name,
            name_kana: clientData.nameKana || '',
            phone: clientData.phone ? formatJapanesePhone(clientData.phone) : null,
            email: clientData.email || null,
            birthday: clientData.birthday || null,
            gender: clientData.gender || null,
            postal_code: clientData.postalCode ? formatJapanesePostalCode(clientData.postalCode) : null,
            address: clientData.address || null,
            notes: clientData.notes || null,
            tags: clientData.tags || null,
            is_walk_in: clientData.isWalkIn || false
        };
        const created = await this.create(dbData);
        return this.transformToBusinessClient(created);
    }
    async updateClient(id, updates) {
        const dbUpdates = {};
        if (updates.name) {
            dbUpdates.name = updates.name;
        }
        if (updates.nameKana)
            dbUpdates.name_kana = updates.nameKana;
        if (updates.phone)
            dbUpdates.phone = formatJapanesePhone(updates.phone);
        if (updates.email)
            dbUpdates.email = updates.email;
        if (updates.birthday)
            dbUpdates.birthday = updates.birthday;
        if (updates.gender)
            dbUpdates.gender = updates.gender;
        if (updates.postalCode)
            dbUpdates.postal_code = formatJapanesePostalCode(updates.postalCode);
        if (updates.address)
            dbUpdates.address = updates.address;
        if (updates.notes)
            dbUpdates.notes = updates.notes;
        if (updates.tags)
            dbUpdates.tags = updates.tags;
        if (updates.isWalkIn !== undefined)
            dbUpdates.is_walk_in = updates.isWalkIn;
        const updated = await this.update(id, dbUpdates);
        return this.transformToBusinessClient(updated);
    }
    async searchClients(query) {
        // Search by name and phone
        const results = await Promise.all([
            this.search('name', query),
            this.search('phone', query)
        ]);
        // Combine and deduplicate results
        const allResults = [...results[0], ...results[1]];
        const seen = new Set();
        const uniqueResults = allResults.filter(client => {
            if (!client || typeof client !== 'object' || !('id' in client)) {
                return false;
            }
            const id = client.id;
            if (seen.has(id)) {
                return false;
            }
            seen.add(id);
            return true;
        });
        return uniqueResults.map(this.transformToBusinessClient);
    }
    transformToBusinessClient(dbClient) {
        // Use the proper transformation function from shared-types
        return toBusinessClient(dbClient);
    }
}
/**
 * Appointment Database Operations
 * Manages 予約 data with staff and client relationships
 */
export class AppointmentOperations extends BaseDatabaseOperations {
    constructor() {
        super('appointments');
    }
    async getAllAppointments(date) {
        let query = this.supabase
            .from('appointments')
            .select(`
        id, start_time, end_time, status, total_price, notes, is_walk_in,
        client:clients(id, name, phone),
        staff:users(id, name, role),
        services:appointment_services(
          id, price, duration_minutes,
          service:services(id, name, price, duration_minutes)
        )
      `)
            .order('start_time', { ascending: true });
        if (date) {
            const startOfDay = `${date}T00:00:00.000Z`;
            const endOfDay = `${date}T23:59:59.999Z`;
            query = query.gte('start_time', startOfDay).lte('start_time', endOfDay);
        }
        const { data, error } = await query;
        if (error) {
            console.error('[SalonX] Error fetching appointments:', error.message);
            throw new Error(getErrorMessage('server'));
        }
        return data.map(this.transformToBusinessAppointment);
    }
    async getAppointmentById(id) {
        const { data, error } = await this.supabase
            .from('appointments')
            .select(`
        id, start_time, end_time, status, total_price, notes, is_walk_in,
        client:clients(id, name, phone),
        staff:users(id, name, role),
        services:appointment_services(
          id, price, duration_minutes,
          service:services(id, name, price, duration_minutes)
        )
      `)
            .eq('id', id)
            .single();
        if (error) {
            if (error.code === 'PGRST116')
                return null;
            console.error('[SalonX] Error fetching appointment:', error.message);
            throw new Error(getErrorMessage('server'));
        }
        return this.transformToBusinessAppointment(data);
    }
    transformToBusinessAppointment(dbAppointment) {
        // Use the proper transformation function from shared-types
        return toBusinessAppointment(dbAppointment);
    }
}
/**
 * Service Database Operations
 * Manages service catalog with pricing
 */
export class ServiceOperations extends BaseDatabaseOperations {
    constructor() {
        super('services');
    }
    async getAllServices() {
        const services = await this.getAll(`
      id, name, name_kana, description, price, duration_minutes, is_active, display_order,
      category:service_categories(id, name, color)
    `);
        return services.map(this.transformToBusinessService);
    }
    async getActiveServices() {
        const { data, error } = await this.supabase
            .from('services')
            .select(`
        id, name, name_kana, description, price, duration_minutes, display_order,
        category:service_categories(id, name, color)
      `)
            .eq('is_active', true)
            .order('display_order', { ascending: true });
        if (error) {
            console.error('[SalonX] Error fetching active services:', error.message);
            throw new Error(getErrorMessage('server'));
        }
        return data.map(this.transformToBusinessService);
    }
    transformToBusinessService(dbService) {
        // Use the proper transformation function from shared-types
        return toBusinessService(dbService);
    }
}
/**
 * Transaction Database Operations
 * Manages POS transactions with Japanese tax calculations
 */
export class TransactionOperations extends BaseDatabaseOperations {
    constructor() {
        super('transactions');
    }
    async createTransaction(transactionData) {
        const startTime = performance.now();
        try {
            // Calculate totals with Japanese tax
            const subtotal = transactionData.items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
            const taxAmount = calculateTaxAmount(subtotal);
            const totalAmount = subtotal + taxAmount;
            const changeGiven = transactionData.amountReceived
                ? Math.max(0, transactionData.amountReceived - totalAmount)
                : 0;
            // Create main transaction record
            const { data: transaction, error: transactionError } = await this.supabase
                .from('transactions')
                .insert({
                client_id: transactionData.clientId || null,
                appointment_id: transactionData.appointmentId || null,
                subtotal,
                tax_amount: taxAmount,
                total_amount: totalAmount,
                payment_method: transactionData.paymentMethod,
                payment_status: 'completed',
                amount_received: transactionData.amountReceived || null,
                change_given: changeGiven || null,
                notes: transactionData.notes || null
            })
                .select()
                .single();
            if (transactionError) {
                console.error('[SalonX] Error creating transaction:', transactionError.message);
                throw new Error(getErrorMessage('server'));
            }
            // Create transaction items
            const itemInserts = transactionData.items.map(item => ({
                transaction_id: transaction.id,
                item_type: item.type,
                item_id: item.id,
                item_name: item.name,
                quantity: item.quantity,
                unit_price: item.unitPrice,
                total_price: item.unitPrice * item.quantity,
                staff_id: item.staffId || null
            }));
            const { error: itemsError } = await this.supabase
                .from('transaction_items')
                .insert(itemInserts);
            if (itemsError) {
                console.error('[SalonX] Error creating transaction items:', itemsError.message);
                // Rollback transaction if items fail
                await this.supabase.from('transactions').delete().eq('id', transaction.id);
                throw new Error(getErrorMessage('server'));
            }
            this.logPerformance('createTransaction', startTime);
            console.info('[SalonX] Transaction created:', transaction.id);
            return this.transformToBusinessTransaction({
                ...transaction,
                items: itemInserts
            });
        }
        catch (error) {
            this.logPerformance('createTransaction', startTime, error);
            throw error;
        }
    }
    transformToBusinessTransaction(dbTransaction) {
        return {
            id: dbTransaction.id,
            salonId: dbTransaction.salon_id,
            clientId: dbTransaction.client_id || '',
            appointmentId: dbTransaction.appointment_id || '',
            subtotal: dbTransaction.subtotal,
            taxAmount: dbTransaction.tax_amount,
            totalAmount: dbTransaction.total_amount,
            paymentMethod: dbTransaction.payment_method,
            paymentStatus: dbTransaction.payment_status,
            amountReceived: dbTransaction.amount_received || 0,
            changeGiven: dbTransaction.change_given || 0,
            receiptNumber: dbTransaction.receipt_number || '',
            notes: dbTransaction.notes || '',
            items: dbTransaction.items || [],
            formattedSubtotal: formatCurrency(dbTransaction.subtotal),
            formattedTaxAmount: formatCurrency(dbTransaction.tax_amount),
            formattedTotalAmount: formatCurrency(dbTransaction.total_amount),
            createdAt: dbTransaction.created_at,
            updatedAt: dbTransaction.updated_at
        };
    }
    logPerformance(operation, startTime, error) {
        const duration = performance.now() - startTime;
        if (error) {
            console.error(`[SalonX] transactions.${operation} failed after ${duration.toFixed(2)}ms:`, error);
        }
        else {
            console.debug(`[SalonX] transactions.${operation} completed in ${duration.toFixed(2)}ms`);
        }
    }
}
/**
 * Export all database operation classes
 */
export const db = {
    clients: new ClientOperations(),
    appointments: new AppointmentOperations(),
    services: new ServiceOperations(),
    transactions: new TransactionOperations()
};
/**
 * Helper function to get current user's salon context
 */
export async function getCurrentSalonContext() {
    const supabase = createClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) {
        throw new Error('認証が必要です');
    }
    const salonId = user.app_metadata?.salon_id || user.user_metadata?.salon_id;
    if (!salonId) {
        throw new Error('サロン情報が見つかりません');
    }
    return {
        userId: user.id,
        salonId,
        email: user.email
    };
}
export default db;
