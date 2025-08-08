/**
 * useClientNotes Hook
 * 
 * Hook for fetching and managing client notes
 * Handles note creation, editing, and deletion
 */

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
interface _ClientNote {
  id: string
  content: string
  is_private: boolean
  created_at: string
  author: string
}

interface _DatabaseClientNoteWithUser {
  id: string
  note: string
  is_private: boolean
  created_at: string
  users?: {
    name: string
  }
}

export function _useClientNotes(clientId?: string) {
  const _supabase = createClient()

  return useQuery({
    queryKey, _clientId], _queryFn:  async (), _error:  _error} = await supabase
        .from('client_notes')
        .select(`
          *, _users!inner(name)
        `)
        .eq('client_id', _clientId)
        .order('created_at', { ascending:  false })
      if (error) {
        logger.error('Error fetching client notes, _error)
        return []
      }

      return (data || []).map((note:  DatabaseClientNoteWithUser) => ({
        id: note.id,
        content: note.note,
        is_private: note.is_private,
        created_at: note.created_at,
        author: note.users?.name || 'Unknown'
      }))
    },
    enabled: !!clientId,
    staleTime: 5 * 60 * 1000,
  })
}