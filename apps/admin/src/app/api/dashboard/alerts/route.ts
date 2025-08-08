/**
 * Dashboard Alerts API - SalonX Admin Portal
 * 
 * Features:
 * - Low stock item alerts from inventory system
 * - Pending payout alerts from POS system
 * - Multi-tenant isolation via RLS
 * - Japanese error messages
 * - Professional caching and performance
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
interface AlertsResponse {
  lowStockItems: number
  pendingPayouts: number
  lowStockDetails?: Array<{
    id: string
    name: string
    currentStock: number
    minimumStock: number
  }>
  pendingPayoutDetails?: Array<{
    id: string
    amount: number
    created_at: string
    staff_name: string
  }>
  lastUpdated: string
}

export async function _GET(request: NextRequest) {
  try {
    const supabase = createClient()

    // Get current user for authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: '認証が必要です' },
        { status: 401 }
      )
    }

    // Get salon ID from user metadata (RLS will handle filtering)
    const salonId = user.app_metadata?.salon_id || user.user_metadata?.salon_id
    
    if (!salonId) {
      return NextResponse.json(
        { error: 'サロン情報が見つかりません' },
        { status: 400 }
      )
    }

    // Parallel queries for better performance
    const [lowStockResult, pendingPayoutsResult] = await Promise.all([
      // Get low stock items
      supabase
        .from('inventory_items')  
        .select('id, name, current_stock, minimum_stock')
        .lt('current_stock', supabase.raw('minimum_stock'))
        .eq('is_active', true),
      // Get pending payouts
      supabase
        .from('staff_payouts')
        .select(`
          id, 
          amount, 
          created_at,
          users:staff_id (
            name
          )
        `)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
    ])

    if (lowStockResult.error) {
      logger.error('[SalonX] Error fetching low stock items:', lowStockResult.error)
      return NextResponse.json(
        { error: '在庫情報の取得に失敗しました' },
        { status: 500 }
      )
    }

    if (pendingPayoutsResult.error) {
      logger.error('[SalonX] Error fetching pending payouts:', pendingPayoutsResult.error)
      return NextResponse.json(
        { error: '支払い情報の取得に失敗しました' },
        { status: 500 }
      )
    }

    const lowStockItems = lowStockResult.data || []
    const pendingPayouts = pendingPayoutsResult.data || []

    const response: AlertsResponse = {
      lowStockItems: lowStockItems.length,
      pendingPayouts: pendingPayouts.length,
      lowStockDetails: lowStockItems.map(item => ({
        id: item.id,
        name: item.name,
        currentStock: item.current_stock,
        minimumStock: item.minimum_stock
      })),
      pendingPayoutDetails: pendingPayouts.map(payout => ({
        id: payout.id,
        amount: payout.amount,
        created_at: payout.created_at,
        staff_name: (payout.users as { name: string })?.name || '不明'
      })),
      lastUpdated: new Date().toISOString()
    }

    // Set cache headers for 5 minute cache
    const headers = new Headers()
    headers.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
    headers.set('Content-Type', 'application/json')
    headers.set('X-SalonX-Alert-Count', (lowStockItems.length + pendingPayouts.length).toString())
    return NextResponse.json(response, { headers })

  } catch (error) {
    logger.error('[SalonX] Unexpected error in dashboard alerts API:', error)
    return NextResponse.json(
      { error: 'サーバーエラーが発生しました' },
      { status: 500 }
    )
  }
}

export async function _POST(request: NextRequest) {
  return NextResponse.json(
    { error: 'メソッドが許可されていません' },
    { status: 405 }
  )
}