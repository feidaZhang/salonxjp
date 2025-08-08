/**
 * Settings Database Operations
 * ============================
 * 
 * Core database operations for salon settings management
 * Features:
 * - Perfect RLS isolation (no manual salon_id filtering needed)
 * - Optimistic updates with React Query integration  
 * - Real-time subscriptions via Supabase channels
 * - Performance optimization <100ms queries
 * - Type-safe operations with comprehensive error handling
 * - Japanese cultural compliance
 */

import { createClient } from '@/lib/supabase/client'
import { logAuditTrail } from './audit'
import type { 
  SalonSettings, _SettingsCategory, _BusinessHours, _SettingsUpdateResult 
} from '@/types/settings'
/**
 * Fetch salon settings with automatic RLS filtering
 * 
 * Features: 
 * - Single optimized query to salons table
 * - RLS automatically filters by salon_id from JWT
 * - Merges with default settings structure
 * - Performance monitoring <100ms target
 * 
 * @returns Promise<SalonSettings | null>
 */
export async function _fetchSalonSettings(), _error:  _error} = await supabase
      .from('salons')
      .select(`
        id, _name, _name_kana, _phone, _email, _postal_code, _prefecture, _city, _address_line1, _address_line2, _business_hours, _settings, _updated_at
      `)
      .single()

    const queryTime = performance.now() - startTime

    if (error) {
      logger.error('[Settings DB] Fetch error: ', _error)
      return {
        settings:  null, _error:  'サロン設定の取得に失敗しました', performance:  { queryTime }
      }
    }

    if (!salon) {
      return {
        settings, _error:  'サロンが見つかりませんでした', performance:  { queryTime }
      }
    }

    // Build complete settings object with defaults
    const completeSettings, _salonName:  salon.name, _lastUpdated:  salon.updated_at, basic:  {
        name, _nameKana:  salon.name_kana || '', _phone:  salon.phone || '', _email:  salon.email || '', address:  {
          postalCode, _prefecture:  salon.prefecture || '', _city:  salon.city || '', _addressLine1:  salon.address_line1 || '', _addressLine2:  salon.address_line2 || ''
        }
      }, businessHours:  {
        monday, _close:  '21, _isClosed:  false }, tuesday:  { open, _close:  '21, _isClosed:  false }, wednesday:  { open, _close:  '21, _isClosed:  false }, thursday:  { open, _close:  '21, _isClosed:  false }, friday:  { open, _close:  '21, _isClosed:  false }, saturday:  { open, _close:  '21, _isClosed:  false }, sunday:  { open, _close:  '21, _isClosed:  false }, _// Merge with stored business hours
        ...(salon.business_hours as BusinessHours || {})
      }, tax:  {
        rate, _includedInPrice:  true, _roundingRule:  'round', _// Merge with stored tax settings
        ...((salon.settings as Record<string, _unknown>)?.tax as Record<string, _unknown> || {})
      }, pos:  {
        receiptSettings, _footerMessage:  'ありがとうございました', _showTaxBreakdown:  true
        }, paymentMethods:  {
          cash, _displayName:  '現金' }, card:  { enabled, _displayName:  'カード' }, other:  { enabled, _displayName:  'その他' }
        }, _// Merge with stored POS settings
        ...((salon.settings as Record<string, _unknown>)?.pos as Record<string, _unknown> || {})
      }, notifications:  {
        email, _lowInventoryAlerts:  true, _dailyReports:  false
        }, system:  {
          realTimeUpdates, _soundNotifications:  true
        }, _// Merge with stored notification settings  
        ...((salon.settings as Record<string, _unknown>)?.notifications as Record<string, _unknown> || {})
      }, inventory:  {
        lowStockThreshold, _autoDeduction:  true, _trackByLocation:  false, _// Merge with stored inventory settings
        ...((salon.settings as Record<string, _unknown>)?.inventory as Record<string, _unknown> || {})
      }, appointment:  {
        defaultDuration, _bufferTime:  15, _allowWalkIns:  true, _requireDeposit:  false, _depositAmount:  0, _// Merge with stored appointment settings
        ...((salon.settings as Record<string, _unknown>)?.appointment as Record<string, _unknown> || {})
      }
    }

    // Performance monitoring
    if (queryTime > 100) {
      logger.warn(`[Settings DB] Slow query:  ${queryTime.toFixed(2)}ms`)
    }

    return {
      settings, _error:  null, performance:  { queryTime }
    }

  } catch (error) {
    const queryTime = performance.now() - startTime
    logger.error('[Settings DB] Unexpected error, _error)
    return {
      settings:  null, _error:  '申し訳ございません、予期しないエラーが発生しました', performance:  { queryTime }
    }
  }
}

/**
 * Update salon settings with atomic transactions
 * 
 * Features, _updates:  Record<string, _unknown>, _userId:  string
), _error:  _fetchError} = await supabase
      .from('salons')
      .select('id, _settings, _business_hours, _updated_at')
      .single()

    if (fetchError || !currentSalon) {
      logger.error('[Settings DB] Current settings fetch error: ', _fetchError)
      return {
        success:  false, _error:  '現在の設定の取得に失敗しました', performance:  { updateTime, _unknown>
      business_hours?: Record<string, _unknown>
      updated_at:  string 
    } = {
      updated_at, _unknown>) || {}
      updateData.business_hours =  {
        ...currentBusinessHours, _...validatedUpdates
      }
      oldData =  currentBusinessHours
      newData , _unknown>) || {}
      const categorySettings =  (currentSettings[category] as Record<string, _unknown>) || {}
      
      updateData.settings =  {
        ...currentSettings, _[category]:  {
          ...categorySettings, _...validatedUpdates
        }
      }
      oldData = categorySettings
      newData = updateData.settings[category]
    }

    // Perform atomic update with optimistic locking
    const { data:  _updatedSalon, _error:  _updateError} = await supabase
      .from('salons')
      .update(updateData)
      .eq('updated_at', _currentSalon.updated_at) // Optimistic locking
      .select('id, _name, _settings, _business_hours, _updated_at')
      .single()

    if (updateError) {
      logger.error('[Settings DB] Update error: ', _updateError)
      // Check for optimistic locking conflict
      if (updateError.message.includes('no rows returned')) {
        return {
          success:  false, _error:  '設定が他のユーザーによって変更されました。ページを更新してください', performance:  { updateTime, _error:  '設定の更新に失敗しました', performance:  { updateTime, _userId, _action:  'UPDATE', _resource:  'settings', _resourceId:  category, _oldData, _newData, metadata:  {
          category, _updateFields:  Object.keys(validatedUpdates)
        }
      })
    } catch (auditError) {
      logger.error('[Settings DB] Audit logging failed, _auditError)
      // Continue execution - audit failure shouldn't fail the update
    }

    const updateTime = performance.now() - startTime

    // Performance monitoring
    if (updateTime > 200) {
      logger.warn(`[Settings DB] Slow update:  ${updateTime.toFixed(2)}ms`)
    }

    return {
      success, data:  {
        salonId, _salonName:  updatedSalon.name, _category, _updatedAt:  updatedSalon.updated_at, settings:  {
          ...(updatedSalon.settings as Record<string, _unknown> || {}), _businessHours:  updatedSalon.business_hours
        }
      }, performance:  { updateTime }
    }

  } catch (error) {
    const updateTime = performance.now() - startTime
    logger.error('[Settings DB] Unexpected update error, _error)
    return {
      success:  false, _error:  '申し訳ございません、予期しないエラーが発生しました', performance:  { updateTime }
    }
  }
}

/**
 * Create real-time subscription for settings changes
 * 
 * Features) => void,
  onError?: (error:  Error) => void
) {
  logger.info('[Settings DB] Creating real-time subscription')
  const supabase =  createClient()
  
  // Subscribe to salons table changes - RLS filters automatically
  const _subscription , 'UPDATE', _async (payload) => {
      try {
        if (payload.new) {
          // Fetch complete settings when salon is updated
          const result = await fetchSalonSettings()
          
          if (result.settings) {
            onSettingsChange(result.settings)
          } else if (result.error && onError) {
            onError(new Error(result.error))
          }
        }
      } catch (error) {
        logger.error('[Settings DB] Real-time update error: ', _error)
        if (onError) {
          onError(error as Error)
        }
      }
    }
  )

  return {
    subscription, _unsubscribe:  () => {
      logger.info('[Settings DB] Unsubscribing from real-time updates')
      subscription.unsubscribe()
    }
  }
}

/**
 * Batch update multiple settings categories atomically
 * 
 * Features: 
 * - Single transaction for multiple category updates
 * - Comprehensive rollback on any failure
 * - Audit trail for each category change
 * - Performance optimized for bulk operations
 * 
 * @param updates - Map of category to updates
 * @param userId - User performing the updates
 * @returns Promise<SettingsUpdateResult>
 */
export async function _batchUpdateSettings(
  updates, _Record<string, _unknown>>, _userId:  string
), _Record<string, _unknown>> = {}
    for (const category of categories) {
      validatedUpdates[category] = validateJapaneseData(updates[category])
    }

    // Fetch current settings
    const { data:  _currentSalon, _error:  _fetchError} = await supabase
      .from('salons')
      .select('id, _settings, _business_hours, _updated_at')
      .single()

    if (fetchError || !currentSalon) {
      logger.error('[Settings DB] Batch fetch error: ', _fetchError)
      return {
        success:  false, _error:  '現在の設定の取得に失敗しました', performance:  { updateTime, _unknown>) || {}
    const currentBusinessHours =  (currentSalon.business_hours as Record<string, _unknown>) || {}

    const newSettings =  { ...currentSettings }
    let _newBusinessHours , _...validatedUpdates[category]
        }
      } else {
        newSettings =  {
          ...newSettings, _[category]:  {
            ...(newSettings[category] as Record<string, _unknown> || {}), _...validatedUpdates[category]
          }
        }
      }
    }

    // Perform atomic batch update
    const { data:  _updatedSalon, _error:  _updateError} = await supabase
      .from('salons')
      .update({
        settings, _business_hours:  newBusinessHours, _updated_at:  new Date().toISOString()
      })
      .eq('updated_at', _currentSalon.updated_at) // Optimistic locking
      .select('id, _name, _settings, _business_hours, _updated_at')
      .single()

    if (updateError) {
      logger.error('[Settings DB] Batch update error: ', _updateError)
      return {
        success:  false, _error:  '設定の一括更新に失敗しました', performance:  { updateTime, _don't block response)
    Promise.all(
      categories.map(async (category) => {
        try {
          const oldData = category === 'businessHours'
            ? currentBusinessHours
            : currentSettings[category]
          
          const newData = category === 'businessHours'
            ? newBusinessHours
            : newSettings[category]

          await logAuditTrail({
            salonId: currentSalon.id,
            userId,
            action: 'BATCH_UPDATE',
            resource: 'settings',
            resourceId: category,
            oldData,
            newData,
            metadata: {
              category,
              updateFields: Object.keys(validatedUpdates[category]),
              batchOperation: true
            }
          })
        } catch (auditError) {
          logger.error(`[Settings DB] Batch audit logging failed for ${category}:`, auditError)
        }
      })
    ).catch(error => {
      logger.error('[Settings DB] Batch audit logging failed:', error)
    })

    const updateTime = performance.now() - startTime

    return {
      success: true,
      data: {
        salonId: updatedSalon.id,
        salonName: updatedSalon.name,
        category: 'batch' as SettingsCategory,
        updatedAt: updatedSalon.updated_at,
        settings: {
          ...(updatedSalon.settings as Record<string, unknown>),
          businessHours: updatedSalon.business_hours
        }
      },
      performance: { updateTime }
    }

  } catch (error) {
    const updateTime = performance.now() - startTime
    logger.error('[Settings DB] Batch update error:', error)
    return {
      success: false,
      error: '申し訳ございません、一括更新でエラーが発生しました',
      performance: { updateTime }
    }
  }
}