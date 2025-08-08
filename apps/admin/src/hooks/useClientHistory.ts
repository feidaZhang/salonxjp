/**
 * useClientHistory Hook
 * 
 * Hook for fetching and managing client service history
 * Includes appointments, transactions, and service records
 */

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
interface _ClientHistoryItem {
  date: string
  staff_name: string
  services: string[]
  total_amount: number
  status: string
  appointment_id?: string
  transaction_id?: string
}

export function _useClientHistory(clientId?: string) {
  const _supabase = createClient()

  return useQuery({
    queryKey: ['clientHistory', clientId],
    queryFn: async (): Promise<ClientHistoryItem[]> => {
      if (!clientId) return []

      // For now, return mock data since the full appointment system isn't implemented
      // In a real implementation, this would query appointments and transactions tables
      return [
        {
          date: '2024-01-15',
          staff_name: '田中美容師',
          services: ['カット', 'カラー'],
          total_amount: 8500,
          status: 'completed'
        },
        {
          date: '2023-12-10',
          staff_name: '佐藤美容師',
          services: ['カット', 'トリートメント'],
          total_amount: 6800,
          status: 'completed'
        }
      ]
    },
    enabled: !!clientId,
    staleTime: 5 * 60 * 1000,
  })
}