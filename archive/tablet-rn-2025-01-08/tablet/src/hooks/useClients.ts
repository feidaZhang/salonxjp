/**
 * Client Management Hooks - React Query Integration
 * 
 * Comprehensive client data management with React Query:
 * - Paginated client listings with stats
 * - Real-time search with debouncing  
 * - Client profile management
 * - Notes and photos handling
 * - Service history tracking
 * - Optimistic updates and cache management
 * - Japanese cultural compliance and error handling
 * 
 * Performance targets:
 * - Search response: <200ms
 * - Cache hit rate: >80%
 * - Optimistic updates for instant UI feedback
 */

import { useMemo, useCallback } from 'react'
import { 
  useQuery, 
  useMutation, 
  useQueryClient, 
  UseQueryResult,
  UseMutationResult,
  useInfiniteQuery,
  UseInfiniteQueryResult
} from '@tanstack/react-query'
import { useDebounce } from 'use-debounce'
import clientService from '../services/ClientService'
import { JAPANESE_TERMS } from '../utils/culturalCompliance'
import type {
  BusinessClient,
  ClientFormData,
  ClientListItem,
  SearchResult,
  PaginatedResult,
  OperationResult
} from '@salonx/shared-types'

// =============================================================================
// QUERY KEYS
// =============================================================================

export const clientQueryKeys = {
  all: ['clients'] as const,
  lists: () => [...clientQueryKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...clientQueryKeys.lists(), { filters }] as const,
  details: () => [...clientQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...clientQueryKeys.details(), id] as const,
  profile: (id: string, options?: Record<string, any>) => [...clientQueryKeys.detail(id), 'profile', { options }] as const,
  search: () => [...clientQueryKeys.all, 'search'] as const,
  searchQuery: (query: string) => [...clientQueryKeys.search(), query] as const,
  notes: (clientId: string) => [...clientQueryKeys.detail(clientId), 'notes'] as const,
  photos: (clientId: string) => [...clientQueryKeys.detail(clientId), 'photos'] as const,
  serviceHistory: (clientId: string) => [...clientQueryKeys.detail(clientId), 'serviceHistory'] as const,
  stats: (page: number) => [...clientQueryKeys.lists(), 'stats', page] as const
}

// =============================================================================
// CLIENT QUERY HOOKS
// =============================================================================

/**
 * Hook for paginated clients with stats
 * Optimized for tablet performance with caching and stale-while-revalidate
 */
export function useClientsWithStats(page = 0, limit = 50) {
  return useQuery({
    queryKey: clientQueryKeys.stats(page),
    queryFn: () => clientService.getClientsWithStats(page, limit, {
      useCache: true,
      includeStats: true
    }),
    staleTime: 2 * 60 * 1000, // 2 minutes - client data changes less frequently
    gcTime: 10 * 60 * 1000, // 10 minutes cache retention
    refetchOnWindowFocus: false, // Avoid excessive refetches on tablet
    retry: 2,
    meta: {
      errorMessage: 'お客様一覧の取得に失敗しました'
    }
  })
}

/**
 * Hook for infinite scroll client listing
 * Useful for large client databases with pagination
 */
export function useInfiniteClients(limit = 20) {
  return useInfiniteQuery({
    queryKey: [...clientQueryKeys.lists(), 'infinite'],
    queryFn: ({ pageParam = 0 }) => 
      clientService.getClientsWithStats(pageParam, limit, {
        useCache: false, // Fresh data for infinite scroll
        includeStats: true
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (lastPage.pagination.hasMore) {
        return lastPage.pagination.page + 1
      }
      return undefined
    },
    staleTime: 1 * 60 * 1000, // 1 minute for fresh infinite scroll
    gcTime: 5 * 60 * 1000,
    retry: 1,
    meta: {
      errorMessage: 'お客様一覧の読み込みに失敗しました'
    }
  })
}

/**
 * Hook for real-time client search with debouncing
 * Optimized for responsive search UX
 */
export function useSearchClients(query: string, enabled = true) {
  // Debounce search query to prevent excessive API calls
  const [debouncedQuery] = useDebounce(query.trim(), 300)

  return useQuery({
    queryKey: clientQueryKeys.searchQuery(debouncedQuery),
    queryFn: () => clientService.searchClients({
      query: debouncedQuery,
      fields: ['family_name', 'given_name', 'name_romaji', 'phone', 'email', 'line_id'],
      limit: 20,
      sortBy: 'family_name',
      sortOrder: 'asc'
    }),
    enabled: enabled && debouncedQuery.length >= 1, // Start searching after 1 character
    staleTime: 30 * 1000, // 30 seconds - search results change frequently
    gcTime: 2 * 60 * 1000, // 2 minutes cache retention
    retry: 1, // Quick retry for search
    refetchOnWindowFocus: false,
    meta: {
      errorMessage: 'お客様の検索に失敗しました'
    }
  })
}

/**
 * Hook for client profile with full details
 * Includes notes, photos, service history, and stats based on options
 */
export function useClientProfile(
  clientId: string | null,
  options: {
    includeNotes?: boolean
    includePhotos?: boolean
    includeHistory?: boolean
    includeStats?: boolean
  } = {}
) {
  const {
    includeNotes = false,
    includePhotos = false,
    includeHistory = false,
    includeStats = true
  } = options

  return useQuery({
    queryKey: clientQueryKeys.profile(clientId!, {
      includeNotes,
      includePhotos,
      includeHistory,
      includeStats
    }),
    queryFn: () => clientService.getClientProfile(clientId!, {
      useCache: true,
      includeNotes,
      includePhotos,
      includeHistory,
      includeStats
    }),
    enabled: !!clientId,
    staleTime: 5 * 60 * 1000, // 5 minutes - profile data is relatively stable
    gcTime: 15 * 60 * 1000, // 15 minutes cache retention for profiles
    retry: 2,
    meta: {
      errorMessage: 'お客様の詳細情報の取得に失敗しました'
    }
  })
}

/**
 * Hook for client notes
 * Separate hook for notes management with real-time updates
 */
export function useClientNotes(clientId: string) {
  return useQuery({
    queryKey: clientQueryKeys.notes(clientId),
    queryFn: () => clientService.getClientNotes(clientId),
    enabled: !!clientId,
    staleTime: 1 * 60 * 1000, // 1 minute - notes change frequently
    gcTime: 5 * 60 * 1000,
    retry: 2,
    meta: {
      errorMessage: 'お客様のメモの取得に失敗しました'
    }
  })
}

/**
 * Hook for client photos
 * Optimized for image loading and caching
 */
export function useClientPhotos(clientId: string) {
  return useQuery({
    queryKey: clientQueryKeys.photos(clientId),
    queryFn: () => clientService.getClientPhotos(clientId),
    enabled: !!clientId,
    staleTime: 10 * 60 * 1000, // 10 minutes - photos don't change often
    gcTime: 30 * 60 * 1000, // 30 minutes cache retention for images
    retry: 2,
    meta: {
      errorMessage: 'お客様の写真の取得に失敗しました'
    }
  })
}

/**
 * Hook for client service history
 * Paginated service history with appointment correlation
 */
export function useServiceHistory(clientId: string, limit = 20) {
  return useQuery({
    queryKey: clientQueryKeys.serviceHistory(clientId),
    queryFn: () => clientService.getServiceHistory(clientId, limit),
    enabled: !!clientId,
    staleTime: 5 * 60 * 1000, // 5 minutes - service history is relatively stable
    gcTime: 15 * 60 * 1000,
    retry: 2,
    meta: {
      errorMessage: 'お客様の施術履歴の取得に失敗しました'
    }
  })
}

// =============================================================================
// CLIENT MUTATION HOOKS
// =============================================================================

/**
 * Hook for creating new client with optimistic updates
 * Provides instant UI feedback while maintaining data consistency
 */
export function useCreateClient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (clientData: ClientFormData) => clientService.createClient(clientData),
    
    onMutate: async (newClient) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: clientQueryKeys.lists() })
      
      // Snapshot previous value
      const previousClients = queryClient.getQueriesData({ queryKey: clientQueryKeys.lists() })
      
      // Optimistically update cache with new client
      const tempClient: BusinessClient = {
        id: `temp-${Date.now()}`,
        salonId: 'temp',
        familyName: newClient.familyName,
        givenName: newClient.givenName,
        nameRomaji: newClient.nameRomaji || '',
        phone: newClient.phone,
        email: newClient.email,
        lineId: newClient.lineId,
        birthday: newClient.birthday ? new Date(newClient.birthday) : undefined,
        gender: newClient.gender,
        postalCode: newClient.postalCode,
        address: newClient.address,
        notes: newClient.notes,
        totalVisits: 0,
        totalSpent: 0,
        preferences: newClient.preferences,
        photoConsent: newClient.photoConsent || false,
        marketingConsent: newClient.marketingConsent || false,
        createdAt: new Date(),
        updatedAt: new Date(),
        displayName: `${newClient.familyName} ${newClient.givenName}`,
        formalName: `${newClient.familyName} ${newClient.givenName} 様`,
        formattedPhone: newClient.phone,
        loyaltyLevel: 'new' as const
      }

      // Update all client list queries
      queryClient.setQueriesData({ queryKey: clientQueryKeys.lists() }, (old: any) => {
        if (!old) return old
        
        return {
          ...old,
          data: [tempClient, ...old.data],
          pagination: {
            ...old.pagination,
            total: old.pagination.total + 1
          }
        }
      })
      
      return { previousClients, tempClient }
    },
    
    onError: (error, newClient, context) => {
      // Revert optimistic update
      if (context?.previousClients) {
        context.previousClients.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
      
      console.error('Client creation failed:', error)
    },
    
    onSuccess: (result, newClient, context) => {
      if (result.success && result.data) {
        // Replace temp client with real client data
        queryClient.setQueriesData({ queryKey: clientQueryKeys.lists() }, (old: any) => {
          if (!old) return old
          
          return {
            ...old,
            data: old.data.map((client: BusinessClient) => 
              client.id === context?.tempClient.id ? result.data : client
            )
          }
        })
        
        // Set individual client data
        queryClient.setQueryData(clientQueryKeys.detail(result.data.id), result.data)
      }
    },
    
    onSettled: () => {
      // Invalidate and refetch client lists
      queryClient.invalidateQueries({ queryKey: clientQueryKeys.lists() })
    },
    
    meta: {
      errorMessage: 'お客様の登録に失敗しました'
    }
  })
}

/**
 * Hook for adding client note with cache invalidation
 * Maintains real-time notes synchronization
 */
export function useAddClientNote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ 
      clientId, 
      content, 
      noteType = 'general' 
    }: { 
      clientId: string
      content: string
      noteType?: 'general' | 'allergy' | 'preference' | 'service' | 'complaint' | 'compliment'
    }) => clientService.addClientNote(clientId, content, noteType),
    
    onSuccess: (result, { clientId }) => {
      if (result.success) {
        // Invalidate notes query to refetch
        queryClient.invalidateQueries({ queryKey: clientQueryKeys.notes(clientId) })
        
        // Also invalidate client profile if it includes notes
        queryClient.invalidateQueries({ 
          queryKey: clientQueryKeys.profile(clientId, { includeNotes: true })
        })
      }
    },
    
    meta: {
      errorMessage: 'メモの追加に失敗しました'
    }
  })
}

/**
 * Hook for uploading client photo with progress tracking
 * Handles image compression and storage optimization
 */
export function useUploadClientPhoto() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      clientId,
      appointmentId,
      imageUri,
      photoType,
      serviceType
    }: {
      clientId: string
      appointmentId: string | null
      imageUri: string
      photoType: 'before' | 'after' | 'style' | 'color' | 'profile'
      serviceType?: string
    }) => clientService.uploadClientPhoto(clientId, appointmentId, imageUri, photoType, serviceType),
    
    onSuccess: (result, { clientId }) => {
      if (result.success) {
        // Invalidate photos query
        queryClient.invalidateQueries({ queryKey: clientQueryKeys.photos(clientId) })
        
        // Also invalidate client profile if it includes photos
        queryClient.invalidateQueries({ 
          queryKey: clientQueryKeys.profile(clientId, { includePhotos: true })
        })
        
        // Invalidate service history if photo is linked to appointment
        queryClient.invalidateQueries({ queryKey: clientQueryKeys.serviceHistory(clientId) })
      }
    },
    
    meta: {
      errorMessage: '写真のアップロードに失敗しました'
    }
  })
}

/**
 * Hook for updating client preferences
 * Handles allergies, preferences, and consent settings
 */
export function useUpdateClientPreferences() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ 
      clientId, 
      preferences 
    }: { 
      clientId: string
      preferences: {
        allergies?: string[]
        skinSensitivities?: string[]
        preferredServices?: string[]
        preferredStaff?: string[]
        avoidIngredients?: string[]
        specialRequests?: string[]
        communicationPreference: 'phone' | 'email' | 'line'
        appointmentReminders: boolean
        marketingConsent: boolean
        photoConsent: boolean
      }
    }) => clientService.updateClientPreferences(clientId, preferences),
    
    onMutate: async ({ clientId, preferences }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: clientQueryKeys.detail(clientId) })
      
      // Snapshot previous value
      const previousClient = queryClient.getQueryData(clientQueryKeys.detail(clientId))
      
      // Optimistically update client data
      queryClient.setQueryData(clientQueryKeys.detail(clientId), (old: BusinessClient | undefined) => {
        if (!old) return old
        
        return {
          ...old,
          preferences,
          updatedAt: new Date()
        }
      })
      
      return { previousClient }
    },
    
    onError: (error, { clientId }, context) => {
      // Revert optimistic update
      if (context?.previousClient) {
        queryClient.setQueryData(clientQueryKeys.detail(clientId), context.previousClient)
      }
    },
    
    onSuccess: (result, { clientId }) => {
      if (result.success) {
        // Update client detail with server response
        queryClient.setQueryData(clientQueryKeys.detail(clientId), result.data)
        
        // Invalidate related queries
        queryClient.invalidateQueries({ queryKey: clientQueryKeys.lists() })
        queryClient.invalidateQueries({ queryKey: clientQueryKeys.profile(clientId) })
      }
    },
    
    meta: {
      errorMessage: 'お客様の設定の更新に失敗しました'
    }
  })
}

// =============================================================================
// UTILITY HOOKS
// =============================================================================

/**
 * Hook for prefetching client data
 * Useful for performance optimization when navigating to client details
 */
export function usePrefetchClient() {
  const queryClient = useQueryClient()

  return useCallback((clientId: string) => {
    queryClient.prefetchQuery({
      queryKey: clientQueryKeys.detail(clientId),
      queryFn: () => clientService.getClientProfile(clientId, { useCache: true }),
      staleTime: 5 * 60 * 1000
    })
  }, [queryClient])
}

/**
 * Hook for bulk client operations
 * Handles multiple client updates with proper cache invalidation
 */
export function useBulkClientOperations() {
  const queryClient = useQueryClient()

  const invalidateAllClientQueries = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: clientQueryKeys.all })
  }, [queryClient])

  const clearClientCache = useCallback(() => {
    queryClient.removeQueries({ queryKey: clientQueryKeys.all })
  }, [queryClient])

  return {
    invalidateAllClientQueries,
    clearClientCache
  }
}

/**
 * Hook for client statistics and analytics
 * Provides aggregated client metrics for dashboard usage
 */
export function useClientAnalytics() {
  const { data: clientsData } = useClientsWithStats(0, 100) // Get first 100 clients for analytics

  return useMemo(() => {
    if (!clientsData?.data) {
      return {
        totalClients: 0,
        newClients: 0,
        regularClients: 0,
        vipClients: 0,
        averageVisits: 0,
        averageSpending: 0
      }
    }

    const clients = clientsData.data
    
    return {
      totalClients: clients.length,
      newClients: clients.filter(c => c.loyaltyLevel === 'new').length,
      regularClients: clients.filter(c => c.loyaltyLevel === 'regular').length,
      vipClients: clients.filter(c => c.loyaltyLevel === 'vip').length,
      averageVisits: clients.reduce((sum, c) => sum + (c.totalVisits || 0), 0) / clients.length,
      averageSpending: clients.reduce((sum, c) => sum + (c.totalSpent || 0), 0) / clients.length
    }
  }, [clientsData])
}

/**
 * Hook for client search suggestions
 * Provides intelligent search suggestions based on partial input
 */
export function useClientSearchSuggestions(query: string) {
  const { data: searchResults } = useSearchClients(query, query.length >= 2)

  return useMemo(() => {
    if (!searchResults?.data || query.length < 2) {
      return []
    }

    // Return top 5 suggestions with formatted names
    return searchResults.data.slice(0, 5).map(client => ({
      id: client.id,
      displayName: client.displayName,
      formalName: client.formalName,
      phone: client.phone,
      loyaltyLevel: client.loyaltyLevel
    }))
  }, [searchResults, query])
}

// Export all hooks and utilities
export default {
  // Query hooks
  useClientsWithStats,
  useInfiniteClients,
  useSearchClients,
  useClientProfile,
  useClientNotes,
  useClientPhotos,
  useServiceHistory,
  
  // Mutation hooks
  useCreateClient,
  useAddClientNote,
  useUploadClientPhoto,
  useUpdateClientPreferences,
  
  // Utility hooks
  usePrefetchClient,
  useBulkClientOperations,
  useClientAnalytics,
  useClientSearchSuggestions,
  
  // Query keys for external use
  clientQueryKeys
}