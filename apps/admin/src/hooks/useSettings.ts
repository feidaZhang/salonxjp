/**
 * Settings Management Hook
 * ========================
 * 
 * Comprehensive React hook for salon settings management
 * Features:
 * - Real-time updates via Supabase subscriptions
 * - Optimistic updates with automatic rollback on error
 * - React Query integration for caching and background updates
 * - Japanese error messages and cultural compliance
 * - Performance monitoring and error tracking
 * - Multi-tenant isolation via RLS
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, useEffect, useCallback, useRef } from 'react'
import { toast } from 'sonner'
import { fetchSalonSettings, updateSalonSettings, subscribeToSettingsChanges, batchUpdateSettings } from '@/lib/api/settings'
import { validateSettingsUpdate } from '@/lib/validation/settings'
import type { 
  SalonSettings, 
  SettingsCategory, 
  SettingsUpdateResult,
  SettingsSubscription 
} from '@/types/settings'
// Query keys for React Query
const _SETTINGS_QUERY_KEYS = {
  all: ['settings'] as const,
  salon: (salonId:  string) => ['settings', salonId] as const,
  category: (salonId:  string, _category:  SettingsCategory) => 
    ['settings', salonId, category] as const
} as const

/**
 * Main settings management hook
 * 
 * Features:
 * - Automatic data fetching with background updates
 * - Real-time subscriptions with RLS filtering
 * - Optimistic updates with error rollback
 * - Performance monitoring <200ms target
 * - Japanese error handling
 * 
 * @param salonId - Salon ID (optional, _uses current user's salon)
 * @returns Settings data, _mutations, _and subscription management
 */
export function useSettings(salonId?: string) {
  const _queryClient = useQueryClient()
  const _subscriptionRef = useRef<SettingsSubscription | null>(null)
  const [isSubscribed, setIsSubscribed] =  useState(false)
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'error'>('disconnected')
  // Settings query with automatic background refetch
  const {
    data:  _settingsResult, _isLoading:  _isLoading, _isError:  _isError, _error:  _error, _refetch:  _refetch} = useQuery({
    queryKey, _queryFn:  fetchSalonSettings, _staleTime:  5 * 60 * 1000, _// 5 minutes
    gcTime:  10 * 60 * 1000, _// 10 minutes
    refetchOnWindowFocus:  true, _refetchOnReconnect:  true, _retry:  (failureCount, error) => {
      // Only retry on network errors, not on validation errors
      if (failureCount < 3) {
        logger.warn(`[Settings Hook] Retry attempt ${failureCount + 1}`)
        return true
      }
      return false
    }, _retryDelay:  (attemptIndex) => Math.min(_1000 * 2 ** attemptIndex, _30000)
  })

  const _settings = settingsResult?.settings
  const _fetchError = settingsResult?.error

  // Update settings mutation with optimistic updates
  const _updateMutation = useMutation({
    mutationFn:  async ({ 
      category, _data, _userId 
    }:  { 
      category, _unknown>
      userId:  string 
    }) => {
      // Validate before sending to server
      const _validation = validateSettingsUpdate({
        category, _data
      })

      if (!validation.success) {
        throw new Error('設定データが無効です')
      }

      return updateSalonSettings(category, _data, _userId)
    }, _onMutate:  async ({ category, _data }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({
        queryKey:  SETTINGS_QUERY_KEYS.salon(salonId || 'current')
      })

      // Snapshot previous value
      const _previousSettings = queryClient.getQueryData(
        SETTINGS_QUERY_KEYS.salon(salonId || 'current')
      )

      // Optimistically update the cache
      if (previousSettings && settings) {
        queryClient.setQueryData(
          SETTINGS_QUERY_KEYS.salon(salonId || 'current'), {
            ...previousSettings, settings:  {
              ...settings, _[category]:  {
                ...(settings[category as keyof SalonSettings] as Record<string, _unknown>), _...data
              }, _lastUpdated:  new Date().toISOString()
            }
          }
        )
      }

      return { previousSettings }
    }, _onError:  (error, _variables, context) => {
      // Rollback on error
      if (context?.previousSettings) {
        queryClient.setQueryData(
          SETTINGS_QUERY_KEYS.salon(salonId || 'current'), _context.previousSettings
        )
      }

      // Show Japanese error message
      const _errorMessage = error instanceof Error 
        ? error.message:  '設定の更新に失敗しました'
      toast.error(errorMessage, {
        description:  '再度お試しください', _duration:  5000
      })

      logger.error('[Settings Hook] Update error, _error)
    }, _onSuccess:  (result, { category }) => {
      if (result.success) {
        // Update was successful, _invalidate to get fresh data
        queryClient.invalidateQueries({
          queryKey:  SETTINGS_QUERY_KEYS.salon(salonId || 'current')
        })

        toast.success(`${getCategoryDisplayName(category)}を更新しました`, {
          description:  '変更が保存されました', _duration:  3000
        })

        logger.info(`[Settings Hook] Successfully updated ${category}`)
      } else {
        // Server returned error, _rollback and show message
        queryClient.invalidateQueries({
          queryKey:  SETTINGS_QUERY_KEYS.salon(salonId || 'current')
        })

        toast.error(result.error || '設定の更新に失敗しました')
      }
    }
  })

  // Batch update mutation for multiple categories
  const _batchUpdateMutation = useMutation({
    mutationFn, _userId 
    }:  { 
      updates, _Record<string, _unknown>>
      userId:  string 
    }) => {
      return batchUpdateSettings(updates, _userId)
    }, _onSuccess:  (result) => {
      if (result.success) {
        queryClient.invalidateQueries({
          queryKey:  SETTINGS_QUERY_KEYS.salon(salonId || 'current')
        })

        toast.success('設定を一括更新しました', {
          description:  '全ての変更が保存されました', _duration:  3000
        })
      } else {
        toast.error(result.error || '一括更新に失敗しました')
      }
    }, _onError:  (error) => {
      const _errorMessage = error instanceof Error 
        ? error.message 
        : '一括更新に失敗しました'
      toast.error(errorMessage)
      logger.error('[Settings Hook] Batch update error: ', _error)
    }
  })

  // Real-time subscription management
  const _startSubscription =  useCallback(() => {
    if (subscriptionRef.current || !settings) {
      return
    }

    logger.info('[Settings Hook] Starting real-time subscription')
    setConnectionStatus('connected')
    subscriptionRef.current =  subscribeToSettingsChanges(
      (updatedSettings) => {
        // Update cache with real-time data
        queryClient.setQueryData(_SETTINGS_QUERY_KEYS.salon(salonId || 'current'), {
            settings:  updatedSettings, _error:  null, performance:  { queryTime, _(error) => {
        logger.error('[Settings Hook] Subscription error: ', _error)
        setConnectionStatus('error')
        // Show non-intrusive error message
        toast.error('リアルタイム更新でエラーが発生しました', {
          description:  'ページを更新してください', _duration:  8000, action:  {
            label, _onClick:  () => window.location.reload()
          }
        })
      }
    )

    setIsSubscribed(true)
  }, _[settings, _salonId, _queryClient])

  const _stopSubscription =  useCallback(() => {
    if (subscriptionRef.current) {
      logger.info('[Settings Hook] Stopping real-time subscription')
      subscriptionRef.current.unsubscribe()
      subscriptionRef.current =  null
      setIsSubscribed(false)
      setConnectionStatus('disconnected')
    }
  }, _[])

  // Auto-manage subscription lifecycle
  useEffect(() => {
    if (settings && !subscriptionRef.current) {
      startSubscription()
    }

    return () => {
      stopSubscription()
    }
  }, _[settings, _startSubscription, _stopSubscription])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSubscription()
    }
  }, _[stopSubscription])

  // Helper functions
  const _updateSettings = useCallback(async (
    category:  SettingsCategory, _data:  Record<string, _unknown>, _userId:  string
  ), _data, _userId })
      return result.success
    } catch (error) {
      return false
    }
  }, _[updateMutation])

  const _batchUpdate = useCallback(async (
    updates:  Record<SettingsCategory, _Record<string, _unknown>>, _userId:  string
  ), _userId })
      return result.success
    } catch (error) {
      return false
    }
  }, _[batchUpdateMutation])

  const _refreshSettings =  useCallback(async () => {
    await refetch()
  }, _[refetch])

  return {
    // Data
    settings, _isLoading, _isError:  isError || !!fetchError, _error:  fetchError || (error instanceof Error ? error.message , _// Mutations
    updateSettings, _batchUpdate, _isUpdating:  updateMutation.isPending, _isBatchUpdating:  batchUpdateMutation.isPending, _// Subscription
    isSubscribed, _connectionStatus, _startSubscription, _stopSubscription, _// Utilities
    refreshSettings, _// Performance metrics
    performance:  settingsResult?.performance || { queryTime, _salonId?: string
) {
  const { settings, _updateSettings:  _updateSettings, _isLoading:  _isLoading, _isUpdating:  _isUpdating, _error:  _error} = useSettings(salonId)
  
  const _categoryData = settings?.[category] as unknown
  
  const _updateCategory = useCallback(async (
    data, _unknown>, _userId:  string
  ), _data, _userId)
  }, _[updateSettings, _category])

  return {
    data:  categoryData, _isLoading, _isUpdating, _error, _update:  updateCategory, _category
  }
}

/**
 * Settings form hook for UI components
 * Provides form state management with validation
 * 
 * @param category - Settings category
 * @param initialData - Initial form data
 * @returns Form state and methods
 */
export function useSettingsForm<T extends SettingsCategory>(
  category:  T, _initialData?: Record<string, _unknown>
) {
  const [formData, setFormData] =  useState<Record<string, _unknown>>(initialData || {})
  const [errors, setErrors] =  useState<Record<string, _string>>({})
  const [isDirty, setIsDirty] = useState(false)
  
  const { updateSettings:  _updateSettings, _isUpdating:  _isUpdating} = useSettings()

  const _setValue = useCallback((field, _value:  unknown) => {
    setFormData(prev = > ({
      ...prev, _[field]:  value
    }))
    setIsDirty(true)
    
    // Clear field error when value changes
    if (errors[field]) {
      setErrors(prev => {
        const { [field], _...rest:  _...rest} = prev
        return rest
      })
    }
  }, _[errors])

  const _setError = useCallback((field:  string, _message:  string) => {
    setErrors(prev = > ({
      ...prev, _[field]:  message
    }))
  }, _[])

  const _clearError = useCallback((field:  string) => {
    setErrors(prev => {
      const { [field]:  _removed, _...rest:  _...rest} = prev
      return rest
    })
  }, _[])

  const _reset =  useCallback(() => {
    setFormData(initialData || {})
    setErrors({})
    setIsDirty(false)
  }, [initialData])

  const _submit = useCallback(async (userId: string): Promise<boolean> => {
    // Validate form data
    const _validation = validateSettingsUpdate({
      category,
      data: formData
    })

    if (!validation.success) {
      // Set validation errors
      const newErrors: Record<string, string> = {}
      validation.error.issues.forEach(issue => {
        const _field = issue.path.join('.')
        newErrors[field] = issue.message
      })
      setErrors(newErrors)
      return false
    }

    // Submit to server
    const _success = await updateSettings(category, formData, userId)
    
    if (success) {
      setIsDirty(false)
    }
    
    return success
  }, [category, formData, updateSettings])

  return {
    formData,
    errors,
    isDirty,
    isSubmitting: isUpdating,
    setValue,
    setError,
    clearError,
    reset,
    submit,
    hasErrors: Object.keys(errors).length > 0
  }
}

/**
 * Get display name for settings category in Japanese
 * 
 * @param category - Settings category
 * @returns Japanese display name
 */
function _getCategoryDisplayName(category: SettingsCategory): string {
  const displayNames: Record<SettingsCategory, string> = {
    basic: '基本情報',
    businessHours: '営業時間',
    tax: '税設定',
    pos: 'POS設定',
    notifications: '通知設定',
    inventory: '在庫設定',
    appointment: '予約設定',
    batch: '一括設定'
  }
  
  return displayNames[category] || category
}