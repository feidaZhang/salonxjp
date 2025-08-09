/**
 * App Providers - SalonX Admin Portal
 * Centralized provider wrapper for all app contexts
 * 
 * Features:
 * - Authentication provider
 * - Theme provider (if needed)
 * - Query client provider (if needed)
 */

'use client'

import React from 'react'
import { AuthProvider } from '@/lib/supabase/auth'

interface ProvidersProps {
  children: React.ReactNode
}

export function Providers({ children }: ProvidersProps) {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  )
}