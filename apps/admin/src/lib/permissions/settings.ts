/**
 * SalonX Settings Permission System
 * Enterprise-grade access control with comprehensive audit logging
 * 
 * CRITICAL FEATURES:
 * - Granular role-based permissions per settings category
 * - Admin-only access to critical settings (tax, payment, system)
 * - Complete audit trail with Japanese compliance
 * - Multi-tenant isolation with RLS enforcement
 * - Input validation and XSS protection
 * - Approval workflow for sensitive changes
 */

import { createClient } from '@/lib/supabase/client
import { useAuth } from '@/lib/supabase/auth
import type { User } from '@salonx/shared-types
// ==============================================================================
// TYPES & INTERFACES
// ==============================================================================

export type SettingCategory = 
  | 'basic' 
  | 'business_hours' 
  | 'tax' 
  | 'payment' 
  | 'notification' 
  | 'system' 
  | 'staff' 
  | 'inventory'
export type UserRole = 'owner' | 'manager' | 'staff'
export type PermissionOperation = 'read' | 'write' | 'approve'
export type ChangeSeverity = 'low' | 'medium' | 'high' | 'critical'
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'auto_approved'
export interface _SettingsPermission {
  id: string
  salonId: string
  category: SettingCategory
  settingKey?: string // null means applies to entire category
  readRoles: UserRole[]
  writeRoles: UserRole[]
  approveRoles: UserRole[]
  requiresApproval: boolean
  approvalThreshold: number
  description: string
  createdAt: string
  updatedAt: string
}

export interface AuditLogEntry {
  id: string
  salonId: string
  userId: string
  settingCategory: SettingCategory
  settingKey: string
  settingPath?: string
  oldValue?: unknown
  newValue?: unknown
  changeType: 'create' | 'update' | 'delete'
  changeDescription: string
  severity: ChangeSeverity
  requiresApproval: boolean
  approvalStatus: ApprovalStatus
  approvedBy?: string
  approvedAt?: string
  rejectionReason?: string
  ipAddress?: string
  userAgent?: string
  createdAt: string
  appliedAt?: string
}

export interface _PendingChange {
  id: string
  salonId: string
  auditLogId: string
  tableName: string
  recordId: string
  changes: Record<string, unknown>
  requiredApprovals: number
  currentApprovals: number
  approvalDeadline?: string
  status: ApprovalStatus
  appliedAt?: string
  createdAt: string
  updatedAt: string
}

export interface SecurityEvent {
  id: string
  salonId: string
  userId?: string
  eventType: 'unauthorized_access' | 'suspicious_activity' | 'settings_violation'
  severity: 'info' | 'warning' | 'error' | 'critical'
  description: string
  details?: Record<string, unknown>
  ipAddress?: string
  userAgent?: string
  sessionId?: string
  requestPath?: string
  resolved: boolean
  resolvedBy?: string
  resolvedAt?: string
  resolutionNotes?: string
  createdAt: string
}

// ==============================================================================
// PERMISSION MATRIX CONFIGURATION
// ==============================================================================

/**
 * Default permission matrix for all settings categories
 * Critical settings require owner approval, system settings are owner-only
 */
export const DEFAULT_PERMISSIONS: Record<SettingCategory, Omit<SettingsPermission, 'id' | 'salonId' | 'createdAt' | 'updatedAt'>> = {
  basic: {
    category: 'basic',
    readRoles: ['owner', 'manager', 'staff'],
    writeRoles: ['owner', 'manager'],
    approveRoles: ['owner'],
    requiresApproval: false,
    approvalThreshold: 1,
    description: '基本設定'
  },
  business_hours: {
    category: 'business_hours',
    readRoles: ['owner', 'manager', 'staff'],
    writeRoles: ['owner', 'manager'],
    approveRoles: ['owner'],
    requiresApproval: false,
    approvalThreshold: 1,
    description: '営業時間設定'
  },
  tax: {
    category: 'tax',
    readRoles: ['owner', 'manager'], // Sensitive financial data
    writeRoles: ['owner'], // Only owner can modify tax settings
    approveRoles: ['owner'],
    requiresApproval: true, // CRITICAL: Always requires approval
    approvalThreshold: 1,
    description: '税金設定（要承認）'
  },
  payment: {
    category: 'payment',
    readRoles: ['owner', 'manager'],
    writeRoles: ['owner'], // Only owner can modify payment settings
    approveRoles: ['owner'],
    requiresApproval: true, // CRITICAL: Always requires approval
    approvalThreshold: 1,
    description: '支払い設定（要承認）'
  },
  notification: {
    category: 'notification',
    readRoles: ['owner', 'manager', 'staff'],
    writeRoles: ['owner', 'manager'],
    approveRoles: ['owner'],
    requiresApproval: false,
    approvalThreshold: 1,
    description: '通知設定'
  },
  system: {
    category: 'system',
    readRoles: ['owner'], // System settings are owner-only
    writeRoles: ['owner'],
    approveRoles: ['owner'],
    requiresApproval: true, // CRITICAL: System changes always require approval
    approvalThreshold: 1,
    description: 'システム設定（オーナーのみ）'
  },
  staff: {
    category: 'staff',
    readRoles: ['owner', 'manager', 'staff'],
    writeRoles: ['owner', 'manager'],
    approveRoles: ['owner'],
    requiresApproval: false,
    approvalThreshold: 1,
    description: 'スタッフ設定'
  },
  inventory: {
    category: 'inventory',
    readRoles: ['owner', 'manager', 'staff'],
    writeRoles: ['owner', 'manager'],
    approveRoles: ['owner'],
    requiresApproval: false,
    approvalThreshold: 1,
    description: '在庫設定'
  }
}

// ==============================================================================
// PERMISSION VALIDATION FUNCTIONS
// ==============================================================================

/**
 * Check if user has permission for specific operation on settings category
 * Includes comprehensive audit logging for security monitoring
 */
export async function _checkSettingsPermission(
  salonId: string,
  userId: string,
  userRole: UserRole,
  category: SettingCategory,
  operation: PermissionOperation = 'read',
  settingKey?: string
): Promise<boolean> {
  const supabase = createClient()
  
  try {
    // Check specific permission first, then category-level
    const { data: _permissions, error: _error} = await supabase
      .from('settings_permissions')
      .select('*')
      .eq('salon_id', salonId)
      .eq('category', category)
      .in('setting_key', [settingKey || null, null]) // Check both specific and category-level
      .order('setting_key', { ascending: false, nullsFirst: false }) // Specific permissions first
      .limit(1)
      
    if (error) {
      logger.error('[SalonX] Permission check error:', error)
      await logSecurityEvent(salonId, userId, {
        eventType: 'settings_violation',
        severity: 'error',
        description: '権限チェック中にエラーが発生しました',
        details: { category, operation, settingKey, error: error.message }
      })
      return false
    }
    
    const hasPermission = false
    
    if (permissions && permissions.length > 0) {
      // Use configured permissions
      const permission = permissions[0]
      const allowedRoles = operation === 'read' ? permission.read_roles 
                          : operation === 'write' ? permission.write_roles
                          : permission.approve_roles
      
      hasPermission = allowedRoles.includes(userRole)
    } else {
      // Use default permissions
      const defaultPermission = DEFAULT_PERMISSIONS[category]
      const allowedRoles = operation === 'read' ? defaultPermission.readRoles
                          : operation === 'write' ? defaultPermission.writeRoles  
                          : defaultPermission.approveRoles
      
      hasPermission = allowedRoles.includes(userRole)
    }
    
    // Log unauthorized access attempts for security monitoring
    if (!hasPermission) {
      await logSecurityEvent(salonId, userId, {
        eventType: 'unauthorized_access',
        severity: 'warning',
        description: '権限のない設定へのアクセスが試行されました',
        details: {
          category,
          settingKey,
          operation,
          userRole,
          attemptedAccess: true
        }
      })
    }
    
    return hasPermission
    
  } catch (error) {
    logger.error('[SalonX] Permission check exception:', error)
    await logSecurityEvent(salonId, userId, {
      eventType: 'settings_violation',
      severity: 'critical',
      description: '権限システムで重大なエラーが発生しました',
      details: { category, operation, settingKey, error: String(error) }
    })
    return false // Fail secure
  }
}

/**
 * Validates if setting change requires approval and gets approval requirements
 */
export async function _getApprovalRequirements(
  salonId: string,
  category: SettingCategory,
  settingKey?: string
): Promise<{
  requiresApproval: boolean
  approvalThreshold: number
  approveRoles: UserRole[]
  severity: ChangeSeverity
}> {
  const supabase = createClient()
  
  try {
    const { data: permission } = await supabase
      .from('settings_permissions')
      .select('*')
      .eq('salon_id', salonId)
      .eq('category', category)
      .eq('setting_key', settingKey || null)
      .single()
    
    if (permission) {
      return {
        requiresApproval: permission.requires_approval,
        approvalThreshold: permission.approval_threshold,
        approveRoles: permission.approve_roles,
        severity: determineSeverity(category, settingKey)
      }
    }
    
    // Use defaults
    const defaultPermission = DEFAULT_PERMISSIONS[category]
    return {
      requiresApproval: defaultPermission.requiresApproval,
      approvalThreshold: defaultPermission.approvalThreshold,
      approveRoles: defaultPermission.approveRoles,
      severity: determineSeverity(category, settingKey)
    }
    
  } catch (error) {
    logger.error('[SalonX] Approval requirements error:', error)
    // Fail secure - require approval for unknown settings
    return {
      requiresApproval: true,
      approvalThreshold: 1,
      approveRoles: ['owner'],
      severity: 'critical'
    }
  }
}

/**
 * Determine change severity based on category and setting
 */
function determineSeverity(category: SettingCategory, settingKey?: string): ChangeSeverity {
  // Critical settings that affect business operations or compliance
  if (category === 'tax' || category === 'payment' || category === 'system') {
    return 'critical'
  }
  
  // High impact settings
  if (category === 'business_hours') {
    return 'high'
  }
  
  // Medium impact settings
  if (category === 'staff' || category === 'inventory') {
    return 'medium'
  }
  
  // Low impact settings
  return 'low'
}

// ==============================================================================
// AUDIT LOGGING FUNCTIONS
// ==============================================================================

/**
 * Log settings change to audit trail
 * Automatically determines approval requirements and severity
 */
export async function _logSettingsChange({
  salonId,
  userId,
  category,
  settingKey,
  settingPath,
  oldValue,
  newValue,
  changeType,
  description
}: {
  salonId: string
  userId: string
  category: SettingCategory
  settingKey: string
  settingPath?: string
  oldValue?: unknown
  newValue?: unknown
  changeType: 'create' | 'update' | 'delete'
  description?: string
}): Promise<AuditLogEntry | null> {
  const supabase = createClient()
  
  try {
    // Get approval requirements
    const approvalReqs = await getApprovalRequirements(salonId, category, settingKey)
    
    // Sanitize values to prevent XSS
    const sanitizedOldValue = sanitizeValue(oldValue)
    const sanitizedNewValue = sanitizeValue(newValue)
    
    // Generate Japanese description if not provided
    const changeDescription = description || generateChangeDescription(changeType, settingKey)
    
    const { data: _auditLog, error: _error} = await supabase
      .from('settings_audit_logs')
      .insert({
        salon_id: salonId,
        user_id: userId,
        setting_category: category,
        setting_key: settingKey,
        setting_path: settingPath,
        old_value: sanitizedOldValue,
        new_value: sanitizedNewValue,
        change_type: changeType,
        change_description: changeDescription,
        severity: approvalReqs.severity,
        requires_approval: approvalReqs.requiresApproval,
        approval_status: approvalReqs.requiresApproval ? 'pending' : 'auto_approved'
      })
      .select()
      .single()
    
    if (error) {
      logger.error('[SalonX] Audit log error:', error)
      return null
    }
    
    // If approval required, create pending change
    if (approvalReqs.requiresApproval && auditLog) {
      await createPendingChange({
        salonId,
        auditLogId: auditLog.id,
        tableName: inferTableName(category),
        recordId: salonId, // Most settings are salon-level
        changes: { [settingKey]: sanitizedNewValue },
        requiredApprovals: approvalReqs.approvalThreshold
      })
    }
    
    return transformAuditLog(auditLog)
    
  } catch (error) {
    logger.error('[SalonX] Audit logging exception:', error)
    return null
  }
}

/**
 * Log security event for monitoring and alerting
 */
export async function logSecurityEvent(
  salonId: string,
  userId: string,
  event: {
    eventType: SecurityEvent['eventType']
    severity: SecurityEvent['severity']
    description: string
    details?: Record<string, unknown>
    requestPath?: string
  }
): Promise<void> {
  const supabase = createClient()
  
  try {
    await supabase
      .from('security_event_logs')
      .insert({
        salon_id: salonId,
        user_id: userId,
        event_type: event.eventType,
        severity: event.severity,
        description: event.description,
        details: event.details,
        request_path: event.requestPath
      })
      
  } catch (error) {
    logger.error('[SalonX] Security event logging error:', error)
    // Don't throw - security logging should not break application flow
  }
}

/**
 * Create pending change for approval workflow
 */
async function _createPendingChange({
  salonId,
  auditLogId,
  tableName,
  recordId,
  changes,
  requiredApprovals
}: {
  salonId: string
  auditLogId: string
  tableName: string
  recordId: string
  changes: Record<string, unknown>
  requiredApprovals: number
}): Promise<void> {
  const supabase = createClient()
  
  try {
    await supabase
      .from('pending_settings_changes')
      .insert({
        salon_id: salonId,
        audit_log_id: auditLogId,
        table_name: tableName,
        record_id: recordId,
        changes: changes,
        required_approvals: requiredApprovals,
        current_approvals: 0,
        approval_deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
        status: 'pending'
      })
      
  } catch (error) {
    logger.error('[SalonX] Pending change creation error:', error)
    throw error
  }
}

// ==============================================================================
// UTILITY FUNCTIONS
// ==============================================================================

/**
 * Sanitize values to prevent XSS attacks
 */
import type { UnknownRecord } from '@/types/common-types
function sanitizeValue(value: unknown): unknown {
  if (value === null || value === undefined) return value
  
  if (typeof value === 'string') {
    // Basic HTML entity encoding to prevent XSS
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;')
  }
  
  if (typeof value === 'object' && value !== null) {
    const sanitized: UnknownRecord | unknown[] = Array.isArray(value) ? [] : {}
    for (const [key, val] of Object.entries(value)) {
      if (Array.isArray(sanitized)) {
        sanitized.push(sanitizeValue(val))
      } else {
        (sanitized as UnknownRecord)[key] = sanitizeValue(val)
      }
    }
    return sanitized
  }
  
  return value
}

/**
 * Generate Japanese change description based on operation
 */
function _generateChangeDescription(changeType: string, settingKey: string): string {
  const keyDescriptions: Record<string, string> = {
    salon_name: 'サロン名',
    business_hours: '営業時間',
    tax_rate: '税率',
    payment_methods: '支払い方法',
    notification_settings: '通知設定',
    staff_permissions: 'スタッフ権限',
    inventory_settings: '在庫設定'
  }
  
  const settingName = keyDescriptions[settingKey] || settingKey
  
  switch (changeType) {
    case 'create':
      return `${settingName}を作成しました`
    case 'update':
      return `${settingName}を更新しました`
    case 'delete':
      return `${settingName}を削除しました`
    default:
      return `${settingName}を変更しました`
  }
}

/**
 * Infer database table name from settings category
 */
function _inferTableName(category: SettingCategory): string {
  const tableMap: Record<SettingCategory, string> = {
    basic: 'salons',
    business_hours: 'salons',
    tax: 'salons',
    payment: 'salons',
    notification: 'salons',
    system: 'salons',
    staff: 'users',
    inventory: 'salons'
  }
  
  return tableMap[category] || 'salons'
}

/**
 * Transform database audit log to application type
 */
interface _RawAuditLog {
  id: string
  action: string
  resource: string
  old_value?: unknown
  new_value?: unknown
  timestamp: string
  user_id: string
  ip_address?: string
  user_agent?: string
  session_id?: string
  metadata?: unknown
}

function _transformAuditLog(dbLog: RawAuditLog): AuditLogEntry {
  return {
    id: dbLog.id,
    salonId: dbLog.salon_id,
    userId: dbLog.user_id,
    settingCategory: dbLog.setting_category,
    settingKey: dbLog.setting_key,
    settingPath: dbLog.setting_path,
    oldValue: dbLog.old_value,
    newValue: dbLog.new_value,
    changeType: dbLog.change_type,
    changeDescription: dbLog.change_description,
    severity: dbLog.severity,
    requiresApproval: dbLog.requires_approval,
    approvalStatus: dbLog.approval_status,
    approvedBy: dbLog.approved_by,
    approvedAt: dbLog.approved_at,
    rejectionReason: dbLog.rejection_reason,
    ipAddress: dbLog.ip_address,
    userAgent: dbLog.user_agent,
    createdAt: dbLog.created_at,
    appliedAt: dbLog.applied_at
  }
}

// ==============================================================================
// REACT HOOKS FOR PERMISSIONS
// ==============================================================================

/**
 * Hook to check if current user has permission for settings operation
 */
export function _useSettingsPermission(
  category: SettingCategory,
  operation: PermissionOperation = 'read',
  settingKey?: string
) {
  const auth = useAuth()
  
  if (!auth.user || !auth.salonId) {
    return { hasPermission: false, loading: true }
  }
  
  // For development, provide easy access but log warnings
  if (process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_AUTH_BYPASS === 'true') {
    logger.warn(`[SalonX] Dev mode permission check: ${category}.${settingKey} (${operation})`)
    return { hasPermission: true, loading: false }
  }
  
  const defaultPermission = DEFAULT_PERMISSIONS[category]
  const allowedRoles = operation === 'read' ? defaultPermission.readRoles
                      : operation === 'write' ? defaultPermission.writeRoles
                      : defaultPermission.approveRoles
  
  const hasPermission = allowedRoles.includes(auth.user.role as UserRole)
  
  return { hasPermission, loading: false }
}

/**
 * Hook for admin-only settings access
 */
export function _useAdminSettingsAccess() {
  const auth = useAuth()
  
  const isAdmin = auth.user?.role === 'owner'
  const canAccessCriticalSettings = isAdmin
  const canApproveChanges = isAdmin
  
  return {
    isAdmin,
    canAccessCriticalSettings,
    canApproveChanges,
    user: auth.user
  }
}