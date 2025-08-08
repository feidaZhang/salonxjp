/**
 * Supabase Client Configuration for SalonX Tablet
 * Multi-tenant database client with automatic RLS filtering
 */

import { createClient } from '@supabase/supabase-js'
import Constants from 'expo-constants'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Platform } from 'react-native'

/**
 * Environment configuration with validation
 */
const supabaseUrl = Constants.expoConfig?.extra?.EXPO_PUBLIC_SUPABASE_URL || 
                    process.env.EXPO_PUBLIC_SUPABASE_URL

const supabaseAnonKey = Constants.expoConfig?.extra?.EXPO_PUBLIC_SUPABASE_ANON_KEY || 
                        process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY

/**
 * Validate required environment variables
 */
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase configuration. Please check your environment variables:\n' +
    `EXPO_PUBLIC_SUPABASE_URL: ${supabaseUrl ? '✓' : '✗'}\n` +
    `EXPO_PUBLIC_SUPABASE_ANON_KEY: ${supabaseAnonKey ? '✓' : '✗'}`
  )
}

/**
 * Supabase client configuration for tablet app
 * Optimized for real-time subscriptions and offline support
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    // Tablet-specific auth settings
    flowType: 'pkce' // More secure for mobile apps
  },
  realtime: {
    // Optimized for salon real-time updates
    params: {
      eventsPerSecond: 10 // Limit to prevent overwhelming tablet
    }
  },
  global: {
    headers: {
      'x-client-platform': Platform.OS,
      'x-client-version': Constants.expoConfig?.version || '1.0.0',
      'x-client-type': 'tablet'
    }
  }
})

/**
 * Database type definitions
 * These will be auto-generated from Supabase schema
 */
export type Database = {
  public: {
    Tables: {
      // Core salon tables
      salons: {
        Row: {
          id: string
          name: string
          address: string
          phone: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['salons']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['salons']['Insert']>
      }
      
      // Staff members
      staff: {
        Row: {
          id: string
          salon_id: string
          name: string
          role: 'owner' | 'manager' | 'stylist' | 'assistant'
          email: string
          phone: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['staff']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['staff']['Insert']>
      }
      
      // Clients (customers)
      clients: {
        Row: {
          id: string
          salon_id: string
          family_name: string
          given_name: string
          phone: string
          email: string | null
          birthday: string | null
          notes: string | null
          photo_url: string | null
          last_visit: string | null
          total_visits: number
          total_spent: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['clients']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['clients']['Insert']>
      }
      
      // Appointments
      appointments: {
        Row: {
          id: string
          salon_id: string
          client_id: string
          staff_id: string
          service_ids: string[]
          scheduled_start: string
          scheduled_end: string
          actual_start: string | null
          actual_end: string | null
          status: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'no_show'
          notes: string | null
          total_amount: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['appointments']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['appointments']['Insert']>
      }
      
      // Services
      services: {
        Row: {
          id: string
          salon_id: string
          name: string
          description: string | null
          duration_minutes: number
          price: number
          category: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['services']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['services']['Insert']>
      }
      
      // Transactions
      transactions: {
        Row: {
          id: string
          salon_id: string
          appointment_id: string | null
          client_id: string
          staff_id: string
          items: Array<{
            type: 'service' | 'product'
            id: string
            name: string
            quantity: number
            unit_price: number
            total_price: number
          }>
          subtotal: number
          tax_amount: number
          total_amount: number
          payment_method: 'cash' | 'card' | 'digital'
          payment_status: 'pending' | 'completed' | 'failed' | 'refunded'
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['transactions']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['transactions']['Insert']>
      }
    }
    Views: {
      // Real-time dashboard views
      daily_appointments: {
        Row: {
          id: string
          salon_id: string
          appointment_time: string
          client_name: string
          staff_name: string
          service_names: string[]
          status: string
          total_amount: number
        }
      }
    }
    Functions: {
      // Custom database functions
      get_salon_analytics: {
        Args: {
          salon_id: string
          date_from: string
          date_to: string
        }
        Returns: {
          total_revenue: number
          total_appointments: number
          total_clients: number
          average_transaction: number
        }
      }
    }
  }
}

/**
 * Multi-tenant helper functions
 * Automatically include salon_id in queries through RLS
 */
export class SalonXClient {
  private client = supabase

  /**
   * Get direct access to Supabase client for advanced operations
   */
  get supabaseClient() {
    return this.client
  }

  /**
   * Get current user's salon_id from JWT token
   * RLS policies automatically filter based on this
   */
  async getCurrentSalonId(): Promise<string | null> {
    const { data: { user }, error } = await this.client.auth.getUser()
    if (error || !user) return null
    return user.user_metadata?.salon_id ?? null
  }

  /**
   * Get current user with salon context
   */
  async getCurrentUser() {
    const { data: { user }, error } = await this.client.auth.getUser()
    if (error || !user) return { user: null, salon_id: null }
    
    const salon_id = user.user_metadata?.salon_id ?? null
    return { user, salon_id }
  }

  /**
   * Optimized client queries with pagination
   */
  async getClients(page = 0, limit = 50) {
    const start = page * limit
    const end = start + limit - 1
    
    return this.client
      .from('clients')
      .select('*')
      .range(start, end)
      .order('family_name', { ascending: true })
  }

  /**
   * Search clients by name (Japanese-optimized)
   */
  async searchClients(query: string) {
    return this.client
      .from('clients')
      .select('*')
      .or(`family_name.ilike.%${query}%,given_name.ilike.%${query}%`)
      .order('family_name', { ascending: true })
      .limit(20)
  }

  /**
   * Get today's appointments
   */
  async getTodayAppointments() {
    const today = new Date().toISOString().split('T')[0]
    
    return this.client
      .from('appointments')
      .select(`
        *,
        clients (
          family_name,
          given_name,
          phone
        ),
        staff (
          name
        )
      `)
      .gte('scheduled_start', `${today}T00:00:00`)
      .lt('scheduled_start', `${today}T23:59:59`)
      .order('scheduled_start', { ascending: true })
  }

  /**
   * Real-time subscription for appointments
   */
  subscribeToAppointments(callback: (payload: any) => void) {
    return this.client
      .channel('appointments-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments'
        },
        callback
      )
      .subscribe()
  }

  /**
   * Real-time subscription for transactions
   */
  subscribeToTransactions(callback: (payload: any) => void) {
    return this.client
      .channel('transactions-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'transactions'
        },
        callback
      )
      .subscribe()
  }

  /**
   * Offline queue management
   * Store operations for sync when connection returns
   */
  async queueOfflineOperation(operation: {
    table: string
    action: 'insert' | 'update' | 'delete'
    data: any
    id?: string
  }) {
    const queue = await AsyncStorage.getItem('offline_queue')
    const operations = queue ? JSON.parse(queue) : []
    
    operations.push({
      ...operation,
      timestamp: new Date().toISOString(),
      id: operation.id || Date.now().toString()
    })
    
    await AsyncStorage.setItem('offline_queue', JSON.stringify(operations))
  }

  /**
   * Process offline queue when connection is restored
   */
  async processOfflineQueue() {
    const queue = await AsyncStorage.getItem('offline_queue')
    if (!queue) return
    
    const operations = JSON.parse(queue)
    const results = []
    
    for (const operation of operations) {
      try {
        let result
        switch (operation.action) {
          case 'insert':
            result = await this.client.from(operation.table).insert(operation.data)
            break
          case 'update':
            result = await this.client.from(operation.table).update(operation.data).eq('id', operation.id)
            break
          case 'delete':
            result = await this.client.from(operation.table).delete().eq('id', operation.id)
            break
        }
        results.push({ operation, result, success: true })
      } catch (error) {
        results.push({ operation, error, success: false })
      }
    }
    
    // Clear processed operations
    await AsyncStorage.removeItem('offline_queue')
    return results
  }
}

/**
 * Singleton instance for app-wide use
 */
export const salonXClient = new SalonXClient()

/**
 * Export the base client for direct Supabase operations
 */
export { supabase as supabaseClient }

export default salonXClient