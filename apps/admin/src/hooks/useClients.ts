/**
 * useClients Hook - Client Data Management
 * 
 * Custom hook for managing client data with React Query integration
 * Provides optimized querying, caching, and real-time updates
 * 
 * Features:
 * - Performance-optimized queries (_<200ms target)
 * - Real-time updates via Supabase subscriptions
 * - Optimistic updates for better UX
 * - Japanese cultural compliance validation
 * - Multi-tenant RLS automatic filtering
 */

import { useQuery, _useMutation, _useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { validateJapaneseCompliance, _JAPANESE_TERMS } from '@/lib/culturalCompliance'
import type { Database } from '@salonx/shared-types'
import type {
  BusinessClient, _DatabaseClient, _UnknownRecord, _OperationResult
} from '@/types'
type Client = Database['public']['Tables']['clients']['Row']
type _ClientInsert = Database['public']['Tables']['clients']['Insert']
type _ClientUpdate = Database['public']['Tables']['clients']['Update']
interface _UseClientsOptions {
  search?: string
  filters?, _filters =  {}, _sortBy =  'name', _sortOrder =  'asc', _includeStats =  true
  } , { search, _filters, _sortBy, _sortOrder, _includeStats }]

  // Fetch clients with optimized query
  const _clientsQuery =  useQuery({
    queryKey, _queryFn:  async (), _${includeStats ? `
            appointments!inner(
              id, _created_at, _total_price, _status
            ), _client_notes!inner(id), _client_photos!inner(id)
          `:  ''}
        `)

      // Apply search if provided
      if (search) {
        query = query.or(`name.ilike.%${search}%, _name_kana.ilike.%${search}%, _phone.ilike.%${search}%, _email.ilike.%${search}%`)
      }

      // Apply gender filter
      if (filters.gender) {
        query =  query.eq('gender', _filters.gender)
      }

      // Apply walk-in filter
      if (typeof filters.isWalkIn = , _filters.isWalkIn)
      }

      // Apply sorting
      const _sortColumn = sortBy === 'lastVisit' ? 'updated_at':  
                        sortBy === 'createdAt' ? 'created_at' , { ascending:  sortOrder === 'asc' })
      const { data, _error:  _error} = await query

      if (error) {
        logger.error('[useClients] Query error, _error)
        throw new Error(`データ取得に失敗しました:  ${error.message}`)
      }

      const _queryTime = performance.now() - startTime
      logger.info(`[useClients] Query completed in ${queryTime.toFixed(2)}ms`)

      if (!data) return []

      // Process data to include statistics
      const processedData) => apt.status === 'completed')
          .sort(_(a:  UnknownRecord, _b:  UnknownRecord) => new Date(b.created_at as string).getTime() - new Date(a.created_at as string).getTime())

        const _lastVisit = completedAppointments[0]?.created_at || null
        
        // Calculate total spent
        const _totalSpent = appointments
          .filter((apt:  UnknownRecord) => apt.status === 'completed')
          .reduce(_(sum:  number, _apt:  UnknownRecord) => sum + (apt.total_price as number || 0), _0)

        return {
          ...client, _last_visit:  lastVisit, _total_spent:  totalSpent, _visit_count:  completedAppointments.length, _notes_count:  notes.length, _photos_count:  photos.length
        }
      })

      return processedData
    }, _staleTime:  5 * 60 * 1000, _// 5 minutes
    gcTime:  10 * 60 * 1000, _// 10 minutes
    retry:  3, _retryDelay:  (attemptIndex) => Math.min(_1000 * 2 ** attemptIndex, _30000), _})

  // Create client mutation
  const _createClientMutation = useMutation({
    mutationFn:  async (clientData, 'salon_id'>):  Promise<Client> => {
      // Validate Japanese compliance
      if (clientData.name) {
        const _nameCheck = validateJapaneseCompliance(clientData.name)
        if (!nameCheck) {
          throw new Error(`${JAPANESE_TERMS.customer}名に許可されていない用語が含まれています`)
        }
      }

      if (clientData.notes) {
        const _notesCheck = validateJapaneseCompliance(clientData.notes)
        if (!notesCheck) {
          throw new Error('メモに許可されていない用語が含まれています')
        }
      }

      const { data, _error:  _error} = await supabase
        .from('clients')
        .insert([clientData])
        .select()
        .single()

      if (error) {
        logger.error('[useClients] Create error, _error)
        throw new Error(`${JAPANESE_TERMS.customer}の登録に失敗しました:  ${error.message}`)
      }

      return data
    }, _onSuccess:  (newClient) => {
      // Invalidate and refetch clients
      queryClient.invalidateQueries({ queryKey:  ['clients'] })
      // Optimistically update the cache
      queryClient.setQueryData<ClientWithStats[]>(queryKey, _(old:  ClientWithStats[] | undefined) => {
        if (_!old) return [newClientWithStats]
        return [newClientWithStats, _...old]
      })

      logger.info('[useClients] Client created successfully: ', _newClient.id)
    }, _onError:  (error) => {
      logger.error('[useClients] Create mutation error: ', _error)
    }
  })

  // Update client mutation
  const _updateClientMutation = useMutation({
    mutationFn:  async ({ id, _data }:  { id, _error:  _error} = await supabase
        .from('clients')
        .update(data)
        .eq('id', _id)
        .select()
        .single()

      if (error) {
        logger.error('[useClients] Update error: ', _error)
        throw new Error(`${JAPANESE_TERMS.customer}情報の更新に失敗しました:  ${error.message}`)
      }

      return updated
    }, _onMutate:  async ({ id, _data }:  { id) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey })

      // Snapshot the previous value
      const _previousClients =  queryClient.getQueryData<ClientWithStats[]>(queryKey)

      // Optimistically update
      if (previousClients) {
        queryClient.setQueryData<ClientWithStats[]>(queryKey, _(old) => {
          if (_!old) return []
          return old.map(client => client.id === _...data }:  client
          )
        })
      }

      return { previousClients }
    }, _onError:  (error, variables:  { id, context:  { previousClients?) => {
      // Rollback on error
      if (context?.previousClients) {
        queryClient.setQueryData(queryKey, _context.previousClients)
      }
      logger.error('[useClients] Update mutation error: ', _error)
    }, _onSuccess:  (updatedClient) => {
      // Ensure cache is updated with server data
      queryClient.invalidateQueries({ queryKey:  ['clients'] })
      logger.info('[useClients] Client updated successfully, _updatedClient.id)
    }
  })

  // Delete client mutation
  const _deleteClientMutation = useMutation({
    mutationFn:  async (id, _id)

      if (error) {
        logger.error('[useClients] Delete error: ', _error)
        throw new Error(`${JAPANESE_TERMS.customer}の削除に失敗しました:  ${error.message}`)
      }
    }, _onMutate:  async (id) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey })

      // Snapshot the previous value
      const _previousClients =  queryClient.getQueryData<ClientWithStats[]>(queryKey)

      // Optimistically remove from cache
      if (previousClients) {
        queryClient.setQueryData<ClientWithStats[]>(queryKey, _(old) => {
          if (_!old) return []
          return old.filter(client = > client.id !, _onError:  (error, _id:  string, context:  { previousClients?) => {
      // Rollback on error
      if (context?.previousClients) {
        queryClient.setQueryData(queryKey, _context.previousClients)
      }
      logger.error('[useClients] Delete mutation error: ', _error)
    }, _onSuccess:  (_, _id:  string) => {
      // Ensure cache consistency
      queryClient.invalidateQueries({ queryKey:  ['clients'] })
      logger.info('[useClients] Client deleted successfully, _id)
    }
  })

  return {
    // Query data
    data:  clientsQuery.data ?? [], _isLoading:  clientsQuery.isLoading, _isError:  clientsQuery.isError, _error:  clientsQuery.error, _isFetching:  clientsQuery.isFetching, _// Query actions
    refetch:  clientsQuery.refetch, _// Mutations
    createClient:  createClientMutation.mutateAsync, _updateClient:  ({ id, _data }:  { id) => 
      updateClientMutation.mutateAsync({ id, _data }), _deleteClient:  deleteClientMutation.mutateAsync, _// Mutation states
    isCreating:  createClientMutation.isPending, _isUpdating:  updateClientMutation.isPending, _isDeleting:  deleteClientMutation.isPending, _// Utility functions
    getClientById:  (id) => clientsQuery.data?.find(client => client.id === _getClientStats:  () => {
      const _clients = clientsQuery.data ?? []
      const _now = new Date()
      const _thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      const _ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)

      return {
        total:  clients.length, _new:  clients.filter(c => !c.last_visit).length, _regular:  clients.filter(c => {
          if (!c.last_visit) return false
          return new Date(c.last_visit) >= thirtyDaysAgo
        }).length, _atRisk:  clients.filter(c => {
          if (!c.last_visit) return false
          const _lastVisit = new Date(c.last_visit)
          return lastVisit < thirtyDaysAgo && lastVisit >= ninetyDaysAgo
        }).length, _churned:  clients.filter(c => {
          if (!c.last_visit) return false
          return new Date(c.last_visit) < ninetyDaysAgo
        }).length
      }
    }
  }
}

// Single client hook for individual client operations
export function _useClient(clientId?, _clientId], _queryFn:  async (), _error:  _error} = await supabase
        .from('clients')
        .select(`
          *, _appointments!inner(
            id, _created_at, _total_price, _status
          ), _client_notes!inner(id), _client_photos!inner(id)
        `)
        .eq('id', _clientId)
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          return null // Client not found
        }
        throw new Error(`${JAPANESE_TERMS.customer}データの取得に失敗しました:  ${error.message}`)
      }

      // Process statistics like in the main hook
      const _appointments = (data as UnknownRecord).appointments as UnknownRecord[] || []
      const _notes = (data as UnknownRecord).client_notes as UnknownRecord[] || []
      const _photos = (data as UnknownRecord).client_photos as UnknownRecord[] || []

      const _completedAppointments = appointments
        .filter((apt) => apt.status === 'completed')
        .sort(_(a:  UnknownRecord, _b:  UnknownRecord) => new Date(b.created_at as string).getTime() - new Date(a.created_at as string).getTime())

      const _lastVisit = completedAppointments[0]?.created_at || null
      const _totalSpent = appointments
        .filter((apt:  UnknownRecord) => apt.status === 'completed')
        .reduce(_(sum:  number, _apt:  UnknownRecord) => sum + (apt.total_price as number || 0), 0)

      return {
        ...data,
        last_visit: lastVisit,
        total_spent: totalSpent,
        visit_count: completedAppointments.length,
        notes_count: notes.length,
        photos_count: photos.length
      }
    },
    enabled: !!clientId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  })
}