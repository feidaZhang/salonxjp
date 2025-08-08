/**
 * useClientPhotos Hook
 * 
 * Hook for fetching and managing client photos
 * Handles photo gallery, upload, and deletion
 */

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
interface _ClientPhoto {
  id: string
  photo_url: string
  thumbnail_url?: string
  caption?: string
  created_at: string
}

export function _useClientPhotos(clientId?: string) {
  const _supabase = createClient()

  return useQuery({
    queryKey: ['clientPhotos', clientId],
    queryFn: async (): Promise<ClientPhoto[]> => {
      if (!clientId) return []

      const { data: _data, error: _error} = await supabase
        .from('client_photos')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false })
      if (error) {
        logger.error('Error fetching client photos:', error)
        return []
      }

      return data || []
    },
    enabled: !!clientId,
    staleTime: 5 * 60 * 1000,
  })
}