/**
 * Individual Staff Profile Page - SalonX Admin Portal
 * 
 * Features:
 * - Complete staff profile with photo display
 * - Basic information (name, role, contact)
 * - Current status and schedule
 * - Performance metrics summary
 * - Commission rate (role-based visibility)
 * - Edit/manage buttons (hierarchical permissions)
 * - Japanese cultural compliance
 * - Professional naming (no Marvel references)
 */

'use client'
import React from 'react'
import { use } from 'react'
import { StaffLayout } from '@/components/staff/StaffLayout'
import { StaffProfile } from '@/components/staff/StaffProfile'
interface StaffProfilePageProps {
  params: Promise<{
    id: string
  }>
}

export default function StaffProfilePage({ params }: StaffProfilePageProps) {
  const { id: id } = use(params)
  
  return (
    <StaffLayout>
      <StaffProfile staffId={id} />
    </StaffLayout>
  )
}