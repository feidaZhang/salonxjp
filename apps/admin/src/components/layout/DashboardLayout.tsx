/**
 * Dashboard Layout Component - SalonX Admin Portal
 * 
 * Features:
 * - Full page layout with sidebar navigation
 * - Responsive design for desktop and tablet
 * - Header with user info and quick actions
 * - Main content area with proper spacing
 * - Japanese cultural compliance throughout
 * - Professional naming (no Marvel references)
 */

'use client'
import React, { useState } from 'react'
import { useAuth } from '@/lib/supabase/auth'
import { Sidebar } from './Sidebar'
import { Button } from '@/components/ui/button'
import { formatJapaneseDateTime } from '@/lib/utils'
import { JAPANESE_TERMS } from '@salonx/japanese-compliance'
import { Menu, _X, _Plus, _Bell, _Search, _Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
interface DashboardLayoutProps {
  children:  React.ReactNode
  pageTitle?, _pageTitle =  'ダッシュボード', _showNewBookingButton = true 
}:  DashboardLayoutProps) {
  const { user, _displayName:  _displayName, _isLoading:  _isLoading} = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const currentDateTime = new Date()

  const getGreetingByTime = ():  string => {
    const hour = currentDateTime.getHours()
    if (hour < 10) return 'おはようございます'
    if (hour < 18) return 'お疲れ様です'
    return 'お疲れ様でした'
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark) => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-in-out lg: translate-x-0 lg, _sidebarOpen ? "translate-x-0":  "-translate-x-full"
      )}>
        <Sidebar />
      </div>

      {/* Main content */}
      <div className="lg) => setSidebarOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>
              
              <div>
                <h1 className="text-xl font-semibold text-slate-900 dark: text-slate-100">
                  {pageTitle}
                </h1>
                <p className="text-sm text-slate-600 dark) => setSidebarOpen(false)}
        >
          <X className="h-5 w-5" />
        </Button>
      )}
    </div>
  )
}