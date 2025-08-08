/**
 * Cash Drawer Service - Professional Session Management
 * 
 * Handles cash drawer operations with daily reconciliation
 * Supports multiple staff sessions on single device
 * Maintains audit trail for all cash movements
 */

import { supabase } from './supabase'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { JAPANESE_TERMS, formatPrice } from '../utils/culturalCompliance'
import { cashDrawerLog, systemLog } from '../utils/loggingMigration'
import { getJSTToday, toJSTDateString, getJSTDayQueryRange } from '../utils/jstDateTime'

/**
 * Cash drawer session for staff management
 */
export interface CashDrawerSession {
  id: string
  staffId: string
  staffName: string
  startTime: string
  endTime?: string
  openingBalance: number
  closingBalance?: number
  expectedBalance?: number
  variance?: number
  transactionCount: number
  totalCashSales: number
  totalCashPayments: number
  isActive: boolean
  notes?: string
  deviceId: string
}

/**
 * Cash transaction record
 */
export interface CashTransaction {
  id: string
  sessionId: string
  transactionId?: string
  type: 'sale' | 'payment' | 'deposit' | 'withdrawal' | 'void' | 'opening' | 'closing'
  amount: number
  description: string
  staffId: string
  staffName?: string
  createdAt: string
  receiptNumber?: string
  notes?: string
}

/**
 * Daily cash reconciliation summary
 */
export interface DailyCashSummary {
  date: string
  openingBalance: number
  closingBalance?: number
  expectedBalance?: number
  variance?: number
  totalSales: number
  totalVoids: number
  transactionCount: number
  sessionCount: number
  staffSessions: Array<{
    staffId: string
    staffName: string
    sessionCount: number
    salesAmount: number
    transactionCount: number
  }>
  reconciled: boolean
  reconciledBy?: string
  reconciledAt?: string
}

/**
 * Cash drawer hardware interface
 */
interface CashDrawerHardware {
  isConnected: boolean
  model?: string
  serialNumber?: string
  lastPing?: string
}

class CashDrawerServiceImpl {
  private currentSession: CashDrawerSession | null = null
  private readonly STORAGE_KEY = 'salonx_cash_drawer_session'

  /**
   * Start new cash drawer session
   */
  async startSession(staffId: string, openingBalance: number, notes?: string): Promise<{ success: boolean; session?: CashDrawerSession; error?: string }> {
    try {
      // Check if staff already has active session
      const existingSession = await this.getActiveSessionForStaff(staffId)
      if (existingSession) {
        return {
          success: false,
          error: 'Staff already has active cash drawer session'
        }
      }

      // Get staff information
      const { data: staff, error: staffError } = await supabase
        .from('users')
        .select('name')
        .eq('id', staffId)
        .single()

      if (staffError || !staff) {
        return {
          success: false,
          error: 'Staff not found'
        }
      }

      const sessionId = `cash_session_${Date.now()}_${staffId.substring(0, 8)}`
      const deviceId = await this.getDeviceId()
      
      const session: CashDrawerSession = {
        id: sessionId,
        staffId,
        staffName: staff.name,
        startTime: new Date().toISOString(),
        openingBalance,
        transactionCount: 0,
        totalCashSales: 0,
        totalCashPayments: 0,
        isActive: true,
        ...(notes && { notes }),
        deviceId
      }

      // Store session in database
      const { error: insertError } = await supabase
        .from('cash_management')
        .upsert({
          salon_id: await this.getCurrentSalonId(),
          date: getJSTToday(),
          opening_balance: openingBalance,
          notes: `Session started by ${staff.name}${notes ? ` - ${notes}` : ''}`
        })

      if (insertError) {
        await cashDrawerLog.error('データベースセッション作成に失敗しました', insertError, {
          sessionId: sessionId,
          openingBalance,
          operationType: 'session_creation'
        })
        // Continue with local session even if database fails
      }

      // Record opening balance transaction
      await this.recordCashTransaction({
        sessionId,
        type: 'opening',
        amount: openingBalance,
        description: '営業開始 - 開始残高',
        staffId,
        ...(notes && { notes })
      })

      // Store current session locally
      this.currentSession = session
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(session))

      // Create audit log
      await this.createAuditLog('cash_session_started', sessionId, {
        staffId,
        staffName: staff.name,
        openingBalance,
        deviceId
      })

      return { success: true, session }
    } catch (error) {
      await cashDrawerLog.error('現金セッション開始に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        openingBalance,
        operationType: 'start_session'
      })
      return {
        success: false,
        error: error instanceof Error ? error.message : JAPANESE_TERMS.genericError
      }
    }
  }

  /**
   * End cash drawer session with reconciliation
   */
  async endSession(staffId: string, closingBalance: number, notes?: string): Promise<{ success: boolean; summary?: DailyCashSummary; error?: string }> {
    try {
      const session = await this.getActiveSessionForStaff(staffId)
      if (!session) {
        return {
          success: false,
          error: 'No active session found for staff'
        }
      }

      const expectedBalance = session.openingBalance + session.totalCashSales - session.totalCashPayments
      const variance = closingBalance - expectedBalance

      // Update session
      const updatedSession: CashDrawerSession = {
        ...session,
        endTime: new Date().toISOString(),
        closingBalance,
        expectedBalance,
        variance,
        isActive: false,
        ...(notes || session.notes ? { notes: notes || session.notes } : {})
      }

      // Record closing balance transaction
      await this.recordCashTransaction({
        sessionId: session.id,
        type: 'closing',
        amount: closingBalance,
        description: '営業終了 - 終了残高',
        staffId,
        notes: `期待残高: ${formatPrice(expectedBalance, false)}, 実際残高: ${formatPrice(closingBalance, false)}, 差異: ${formatPrice(variance, false)}`
      })

      // Update database
      const { error: updateError } = await supabase
        .from('cash_management')
        .update({
          closing_balance: closingBalance,
          expected_balance: expectedBalance,
          variance,
          cash_sales: session.totalCashSales,
          notes: updatedSession.notes,
          closed_at: new Date().toISOString()
        })
        .eq('salon_id', await this.getCurrentSalonId())
        .eq('date', getJSTToday())

      if (updateError) {
        await cashDrawerLog.error('データベースセッション更新に失敗しました', updateError, {
          sessionId: session.id,
          closingBalance,
          operationType: 'session_update'
        })
      }

      // Clear current session
      this.currentSession = null
      await AsyncStorage.removeItem(this.STORAGE_KEY)

      // Generate daily summary
      const summary = await this.generateDailySummary()

      // Create audit log
      await this.createAuditLog('cash_session_ended', session.id, {
        staffId,
        closingBalance,
        expectedBalance,
        variance,
        transactionCount: session.transactionCount
      })

      return { success: true, summary }
    } catch (error) {
      await cashDrawerLog.error('現金セッション終了に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        closingBalance,
        operationType: 'end_session'
      })
      return {
        success: false,
        error: error instanceof Error ? error.message : JAPANESE_TERMS.genericError
      }
    }
  }

  /**
   * Record cash transaction during POS operation
   */
  async recordCashTransaction(transactionData: Omit<CashTransaction, 'id' | 'createdAt' | 'staffName'>): Promise<void> {
    try {
      const transaction: CashTransaction = {
        id: `cash_txn_${Date.now()}`,
        ...transactionData,
        createdAt: new Date().toISOString()
      }

      // Get staff name
      const { data: staff } = await supabase
        .from('users')
        .select('name')
        .eq('id', transactionData.staffId)
        .single()

      if (staff) {
        transaction.staffName = staff.name
      }

      // Update session totals if it's a sale or payment
      if (this.currentSession && this.currentSession.id === transactionData.sessionId) {
        this.currentSession.transactionCount++
        
        if (transactionData.type === 'sale') {
          this.currentSession.totalCashSales += transactionData.amount
        } else if (transactionData.type === 'payment') {
          this.currentSession.totalCashPayments += transactionData.amount
        } else if (transactionData.type === 'void') {
          this.currentSession.totalCashSales -= transactionData.amount
        }

        // Update stored session
        await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.currentSession))
      }

      // Store transaction in local storage for offline support
      await this.storeCashTransactionLocally(transaction)

      // Try to sync to database
      try {
        await this.syncCashTransactionToDatabase(transaction)
      } catch (syncError) {
        await cashDrawerLog.warn('現金取引同期に失敗しました（ローカルに保存済み）', {
          transactionId: transaction.id,
          amount: transactionData.amount,
          type: transactionData.type,
          syncError: syncError instanceof Error ? syncError.message : 'Unknown sync error'
        })
      }
    } catch (error) {
      await cashDrawerLog.error('現金取引記録に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        amount: transactionData.amount,
        type: transactionData.type,
        operationType: 'record_transaction'
      })
    }
  }

  /**
   * Record cash transaction from POS payment
   */
  async recordCashPayment(transactionId: string, amountReceived: number, changeGiven: number): Promise<void> {
    if (!this.currentSession) {
      await cashDrawerLog.warn('支払い記録のためのアクティブな現金セッションがありません')
      return
    }

    const netAmount = amountReceived - changeGiven

    await this.recordCashTransaction({
      sessionId: this.currentSession.id,
      transactionId,
      type: 'sale',
      amount: netAmount,
      description: `POS現金決済 - 受取: ${formatPrice(amountReceived, false)}, 釣銭: ${formatPrice(changeGiven, false)}`,
      staffId: this.currentSession.staffId,
      notes: `Transaction ID: ${transactionId}`
    })
  }

  /**
   * Record voided transaction adjustment
   */
  async recordVoidTransaction(transactionId: string, originalAmount: number, changeGiven: number): Promise<void> {
    if (!this.currentSession) {
      await cashDrawerLog.warn('取り消し記録のためのアクティブな現金セッションがありません')
      return
    }

    const netAmount = originalAmount - changeGiven

    await this.recordCashTransaction({
      sessionId: this.currentSession.id,
      transactionId,
      type: 'void',
      amount: netAmount,
      description: `取引キャンセル - 返金: ${formatPrice(originalAmount, false)}`,
      staffId: this.currentSession.staffId,
      notes: `Voided Transaction ID: ${transactionId}`
    })
  }

  /**
   * Get current active session
   */
  async getCurrentSession(): Promise<CashDrawerSession | null> {
    if (this.currentSession) {
      return this.currentSession
    }

    // Try to restore from local storage
    try {
      const sessionData = await AsyncStorage.getItem(this.STORAGE_KEY)
      if (sessionData) {
        const session = JSON.parse(sessionData) as CashDrawerSession
        if (session.isActive) {
          this.currentSession = session
          return session
        }
      }
    } catch (error) {
      await cashDrawerLog.error('セッション復元に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        operationType: 'restore_session'
      })
    }

    return null
  }

  /**
   * Get active session for specific staff
   */
  async getActiveSessionForStaff(staffId: string): Promise<CashDrawerSession | null> {
    const currentSession = await this.getCurrentSession()
    if (currentSession && currentSession.staffId === staffId && currentSession.isActive) {
      return currentSession
    }
    return null
  }

  /**
   * Get today's cash transactions (JST timezone-aware)
   * Fixed: Now uses JST timezone for accurate daily cash tracking
   */
  async getTodayTransactions(sessionId?: string): Promise<CashTransaction[]> {
    try {
      const transactions = await this.getLocalCashTransactions()
      const todayJST = getJSTToday()
      
      return transactions.filter(txn => {
        const txnDate = toJSTDateString(new Date(txn.createdAt))
        const matchesDate = txnDate === todayJST
        const matchesSession = !sessionId || txn.sessionId === sessionId
        return matchesDate && matchesSession
      })
    } catch (error) {
      await cashDrawerLog.error('本日の取引取得に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        operationType: 'get_today_transactions'
      })
      return []
    }
  }

  /**
   * Generate daily cash summary (JST timezone-aware)
   * Fixed: Now uses JST timezone for accurate daily reconciliation
   */
  async generateDailySummary(): Promise<DailyCashSummary> {
    try {
      const todayJST: string = getJSTToday()
      const transactions = await this.getTodayTransactions()

      // Get all sessions for today
      const sessionIds = [...new Set(transactions.map(t => t.sessionId))]
      const staffSessions: DailyCashSummary['staffSessions'] = []

      for (const sessionId of sessionIds) {
        const sessionTransactions = transactions.filter(t => t.sessionId === sessionId)
        if (sessionTransactions.length === 0) continue

        const firstTransaction = sessionTransactions[0]!
        const salesTransactions = sessionTransactions.filter(t => t.type === 'sale')
        const salesAmount = salesTransactions.reduce((sum, t) => sum + t.amount, 0)

        staffSessions.push({
          staffId: firstTransaction.staffId,
          staffName: firstTransaction.staffName || 'Unknown Staff',
          sessionCount: 1,
          salesAmount,
          transactionCount: salesTransactions.length
        })
      }

      const openingTransactions = transactions.filter(t => t.type === 'opening')
      const closingTransactions = transactions.filter(t => t.type === 'closing')
      const salesTransactions = transactions.filter(t => t.type === 'sale')
      const voidTransactions = transactions.filter(t => t.type === 'void')

      const openingBalance = openingTransactions.reduce((sum, t) => sum + t.amount, 0)
      const closingBalance = closingTransactions.length > 0 ? closingTransactions[closingTransactions.length - 1]!.amount : undefined
      const totalSales = salesTransactions.reduce((sum, t) => sum + t.amount, 0)
      const totalVoids = voidTransactions.reduce((sum, t) => sum + t.amount, 0)
      const expectedBalance = openingBalance + totalSales - totalVoids

      return {
        date: today,
        openingBalance,
        ...(closingBalance !== undefined && { closingBalance }),
        ...(closingBalance && { expectedBalance }),
        ...(closingBalance && { variance: closingBalance - expectedBalance }),
        totalSales,
        totalVoids,
        transactionCount: salesTransactions.length,
        sessionCount: sessionIds.length,
        staffSessions,
        reconciled: closingBalance !== undefined
      }
    } catch (error) {
      await cashDrawerLog.error('日次サマリー生成に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        operationType: 'generate_daily_summary'
      })
      const todayJST: string = getJSTToday()
      return {
        date: todayJST,
        openingBalance: 0,
        totalSales: 0,
        totalVoids: 0,
        transactionCount: 0,
        sessionCount: 0,
        staffSessions: [],
        reconciled: false
      }
    }
  }

  /**
   * Check cash drawer hardware status
   */
  async checkHardwareStatus(): Promise<CashDrawerHardware> {
    // In a real implementation, this would check actual hardware
    // For now, return mock status
    return {
      isConnected: true,
      model: 'Generic Cash Drawer',
      lastPing: new Date().toISOString()
    }
  }

  /**
   * Open cash drawer (hardware command)
   */
  async openDrawer(): Promise<{ success: boolean; error?: string }> {
    try {
      // In a real implementation, this would send hardware command
      // For now, just log the action
      await cashDrawerLog.info('キャッシュドロワーが開かれました')
      
      // Record the drawer opening event
      if (this.currentSession) {
        await this.recordCashTransaction({
          sessionId: this.currentSession.id,
          type: 'opening',
          amount: 0,
          description: 'キャッシュドロワー開放',
          staffId: this.currentSession.staffId,
          notes: 'Manual drawer opening'
        })
      }

      return { success: true }
    } catch (error) {
      await cashDrawerLog.error('キャッシュドロワーの開放に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        operationType: 'open_drawer'
      })
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to open cash drawer'
      }
    }
  }

  /**
   * Store cash transaction locally for offline support
   */
  private async storeCashTransactionLocally(transaction: CashTransaction): Promise<void> {
    try {
      const storageKey = 'salonx_cash_transactions'
      const existingData = await AsyncStorage.getItem(storageKey)
      const transactions: CashTransaction[] = existingData ? JSON.parse(existingData) : []
      
      transactions.push(transaction)
      
      // Keep only last 1000 transactions to manage storage
      if (transactions.length > 1000) {
        transactions.splice(0, transactions.length - 1000)
      }
      
      await AsyncStorage.setItem(storageKey, JSON.stringify(transactions))
    } catch (error) {
      await cashDrawerLog.error('現金取引のローカル保存に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        transactionId: transaction.id,
        operationType: 'store_locally'
      })
    }
  }

  /**
   * Get local cash transactions
   */
  private async getLocalCashTransactions(): Promise<CashTransaction[]> {
    try {
      const storageKey = 'salonx_cash_transactions'
      const data = await AsyncStorage.getItem(storageKey)
      return data ? JSON.parse(data) : []
    } catch (error) {
      await cashDrawerLog.error('ローカル現金取引取得に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        operationType: 'get_local_transactions'
      })
      return []
    }
  }

  /**
   * Sync cash transaction to database
   */
  private async syncCashTransactionToDatabase(transaction: CashTransaction): Promise<void> {
    // This would sync to a cash_transactions table in the database
    // For now, we'll use the audit logs system
    await this.createAuditLog('cash_transaction', transaction.id, transaction)
  }

  /**
   * Create audit log entry
   */
  private async createAuditLog(action: string, resourceId: string, data: Record<string, any>): Promise<void> {
    try {
      await supabase
        .from('audit_logs')
        .insert({
          salon_id: await this.getCurrentSalonId(),
          user_id: (await supabase.auth.getUser()).data.user?.id,
          action,
          resource: 'cash_drawer',
          resource_id: resourceId,
          new_data: data
        })
    } catch (error) {
      await cashDrawerLog.error('監査ログ作成に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        action,
        sessionId: this.currentSession?.id,
        operationType: 'audit_log_creation'
      })
    }
  }

  /**
   * Get device ID
   */
  private async getDeviceId(): Promise<string> {
    try {
      const deviceIdKey = 'salonx_device_id'
      let deviceId = await AsyncStorage.getItem(deviceIdKey)
      if (!deviceId) {
        deviceId = `tablet_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        await AsyncStorage.setItem(deviceIdKey, deviceId)
      }
      return deviceId
    } catch (error) {
      await systemLog.error('デバイスID取得に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        operationType: 'get_device_id'
      })
      return 'unknown_device'
    }
  }

  /**
   * Get current salon ID
   */
  private async getCurrentSalonId(): Promise<string> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      throw new Error('User not authenticated')
    }

    const { data: userProfile, error } = await supabase
      .from('users')
      .select('salon_id')
      .eq('id', user.id)
      .single()

    if (error || !userProfile || !userProfile.salon_id) {
      throw new Error('User profile not found or salon_id missing')
    }

    return userProfile.salon_id
  }
}

export { CashDrawerServiceImpl }
export const CashDrawerService = new CashDrawerServiceImpl()
export default CashDrawerService