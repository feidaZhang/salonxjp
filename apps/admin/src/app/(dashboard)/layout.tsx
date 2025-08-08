/**
 * Dashboard Layout - SalonX Admin Portal
 * 
 * Protected layout for all dashboard pages with:
 * - Sidebar navigation
 * - Header with user info
 * - Authentication protection
 * - Japanese cultural compliance
 */

import React from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { ProtectedRoute } from '@/components/features/auth/ProtectedRoute'
export default function DashboardLayoutPage({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        {children}
      </DashboardLayout>
    </ProtectedRoute>
  )
}