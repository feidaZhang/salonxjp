/**
 * Settings Audit API Routes - GET Audit Trail
 * ===========================================
 * 
 * Comprehensive settings change audit trail
 * Features:
 * - Complete audit history with diff tracking
 * - Multi-tenant isolation via RLS
 * - Pagination and filtering
 * - Admin-only access with detailed logging
 * - Japanese localization
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'
// Query parameters validation schema
const AuditQuerySchema = z.object({
  category:  z.string().optional(), _startDate:  z.string().datetime().optional(), _endDate:  z.string().datetime().optional(), _page:  z.coerce.number().int().min(1).default(1), _limit:  z.coerce.number().int().min(1).max(100).default(20), _userId:  z.string().uuid().optional()
})

/**
 * GET /api/settings/audit - Fetch settings audit trail
 * 
 * Query Parameters, _optional)
 * - endDate:  Filter to date (ISO string, _optional)
 * - page:  Page number (default, _max:  100)
 * - userId, _code:  'UNAUTHORIZED'
        }, { status:  401 }
      )
    }

    // Verify admin/manager permissions for audit access
    if (!['owner', 'manager'].includes(user.role)) {
      return NextResponse.json(
        {
          error:  '監査ログにアクセスする権限がありません', _code:  'INSUFFICIENT_PERMISSIONS'
        }, { status:  403 }
      )
    }

    // Parse and validate query parameters
    const url = new URL(request.url)
    const queryParams, _string> =  {}
    
    url.searchParams.forEach((value, key) => {
      queryParams[key] = value
    })

    const validation = AuditQuerySchema.safeParse(queryParams)
    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'クエリパラメータが無効です',
          code: 'INVALID_QUERY_PARAMS',
          details: validation.error.issues.map(issue => ({
            field: issue.path.join('.'),
            message: issue.message
          }))
        },
        { status: 400 }
      )
    }

    const { category: _category, startDate: _startDate, endDate: _endDate, page: _page, limit: _limit, userId: _userId} = validation.data
    const offset = (page - 1) * limit
    const supabase = await createClient()
    const startTime = performance.now()

    // Build base query for settings audit logs
    const auditQuery = supabase
      .from('audit_logs')
      .select(`
        id,
        user_id,
        action,
        resource,
        resource_id,
        old_data,
        new_data,
        ip_address,
        user_agent,
        created_at,
        users!audit_logs_user_id_fkey (
          name,
          email,
          role
        )
      `)
      .eq('resource', 'settings')
      .order('created_at', { ascending: false })
    // Apply filters
    if (category) {
      auditQuery = auditQuery.eq('resource_id', category)
    }

    if (startDate) {
      auditQuery = auditQuery.gte('created_at', startDate)
    }

    if (endDate) {
      auditQuery = auditQuery.lte('created_at', endDate)
    }

    if (userId) {
      auditQuery = auditQuery.eq('user_id', userId)
    }

    // Get total count for pagination
    const { count: _totalCount, error: _countError} = await supabase
      .from('audit_logs')
      .select('*', { count: 'exact', head: true })
      .eq('resource', 'settings')
      .eq('resource_id', category || 'any') // Apply same filters for count
    if (countError) {
      logger.error('[Settings Audit API] Count error:', countError)
      return NextResponse.json(
        {
          error: '監査ログの件数取得でエラーが発生しました',
          code: 'COUNT_ERROR'
        },
        { status: 500 }
      )
    }

    // Execute paginated query
    const { data: _auditLogs, error: _auditError} = await auditQuery
      .range(offset, offset + limit - 1)

    if (auditError) {
      logger.error('[Settings Audit API] Query error:', auditError)
      return NextResponse.json(
        {
          error: '監査ログの取得でエラーが発生しました',
          code: 'AUDIT_QUERY_ERROR',
          details: auditError.message
        },
        { status: 500 }
      )
    }

    // Transform audit logs for frontend consumption
    const transformedLogs = auditLogs.map(log => ({
      id: log.id,
      timestamp: log.created_at,
      category: log.resource_id,
      action: log.action,
      user: {
        id: log.user_id,
        name: log.users?.name || '不明なユーザー',
        email: log.users?.email || '',
        role: log.users?.role || 'staff'
      },
      changes: {
        oldValue: log.old_data,
        newValue: log.new_data,
        diff: generateDiff(log.old_data, log.new_data)
      },
      metadata: {
        ipAddress: log.ip_address || '不明',
        userAgent: log.user_agent || '不明'
      }
    }))

    const responseTime = performance.now() - startTime
    const totalPages = Math.ceil((totalCount || 0) / limit)

    // Log performance for monitoring
    if (responseTime > 300) {
      logger.warn(`[Settings Audit API] Slow query: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        logs: transformedLogs,
        pagination: {
          currentPage: page,
          totalPages,
          totalRecords: totalCount || 0,
          recordsPerPage: limit,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1
        }
      },
      meta: {
        responseTime: Math.round(responseTime),
        timestamp: new Date().toISOString(),
        filters: {
          category,
          startDate,
          endDate,
          userId
        }
      }
    })

  } catch (error) {
    logger.error('[Settings Audit API] Unexpected error:', error)
    return NextResponse.json(
      {
        error: '申し訳ございません、予期しないエラーが発生しました',
        code: 'INTERNAL_ERROR'
      },
      { status: 500 }
    )
  }
}

/**
 * Generate human-readable diff between old and new values
 * Used for audit trail visualization
 * 
 * @param oldData - Previous value
 * @param newData - New value
 * @returns Array of change descriptions in Japanese
 */
function _generateDiff(oldData: unknown, newData: unknown): string[] {
  const changes: string[] = []

  try {
    if (typeof oldData === 'object' && typeof newData === 'object' && 
        oldData !== null && newData !== null) {
      
      const oldObj = oldData as Record<string, unknown>
      const newObj = newData as Record<string, unknown>

      // Find changed fields
      const allKeys = new Set([...Object.keys(oldObj), ...Object.keys(newObj)])
      
      for (const key of allKeys) {
        const oldValue = oldObj[key]
        const newValue = newObj[key]

        if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
          if (oldValue === undefined) {
            changes.push(`${key}: 新規追加 → ${formatValue(newValue)}`)
          } else if (newValue === undefined) {
            changes.push(`${key}: ${formatValue(oldValue)} → 削除`)
          } else {
            changes.push(`${key}: ${formatValue(oldValue)} → ${formatValue(newValue)}`)
          }
        }
      }
    } else if (oldData !== newData) {
      changes.push(`値: ${formatValue(oldData)} → ${formatValue(newData)}`)
    }

    return changes.length > 0 ? changes : ['変更なし']
  } catch (error) {
    logger.error('[Settings Audit] Diff generation error:', error)
    return ['差分の生成でエラーが発生しました']
  }
}

/**
 * Format values for display in Japanese
 * 
 * @param value - Value to format
 * @returns Formatted string in Japanese
 */
function formatValue(value: unknown): string {
  if (value === null) return 'null'
  if (value === undefined) return 'undefined'
  if (typeof value === 'boolean') return value ? '有効' : '無効'
  if (typeof value === 'string') return `"${value}"`
  if (typeof value === 'number') return value.toString()
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value, null, 2)
    } catch {
      return '[オブジェクト]'
    }
  }
  return String(value)
}