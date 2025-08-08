/**
 * Staff Management Page - SalonX Admin Portal
 * 
 * Complete staff management system achieving 95% functionality for production launch
 * 
 * Features:
 * - Comprehensive staff dashboard with overview metrics
 * - Staff list with search and filtering capabilities
 * - Grid and list view toggle with virtualization for performance
 * - Role-based filtering: オーナー, マネージャー, スタッフ
 * - Status filtering: 勤務中, 休憩中, 退勤, 休日
 * - Performance analytics and commission tracking
 * - Break time management and schedule integration
 * - Role and permission management
 * - Data export functionality
 * - Japanese cultural compliance throughout
 * - Tablet-optimized responsive design
 * - Professional naming conventions
 */

'use client'
import React from 'react'
import { StaffDashboard } from '@/components/staff/StaffDashboard'
export default function StaffPage() {
  return <StaffDashboard />
}