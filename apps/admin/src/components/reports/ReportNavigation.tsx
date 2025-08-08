/**
 * Report Navigation Breadcrumb - SalonX Admin Portal
 * 
 * Features:
 * - Breadcrumb navigation for reports section
 * - Japanese terminology with professional naming
 * - Back navigation functionality
 * - Responsive design with mobile optimizations
 * - Accessibility compliant
 */

'use client'
import React from 'react'
import { ChevronRight, Home, BarChart, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
export interface BreadcrumbItem {
  label: string
  href?: string
  active?: boolean
}

interface ReportNavigationProps {
  breadcrumbs: BreadcrumbItem[]
  onNavigate?: (href:  string) => void
  onBack?: () => void
  showBackButton?: boolean
  className?: string
}

const DEFAULT_BREADCRUMBS: BreadcrumbItem[] = [
  {
    label: 'ホーム',
    href: '/dashboard'
  },
  {
    label: 'レポート・分析',
    active: true
  }
]

export const ReportNavigation: React.FC<ReportNavigationProps> = ({
  breadcrumbs =  DEFAULT_BREADCRUMBS, _onNavigate, _onBack, _showBackButton =  false, _className
}) => {
  const handleItemClick = (item:  BreadcrumbItem) => {
    if (item.href && onNavigate && !item.active) {
      onNavigate(item.href)
    }
  }

  const handleBackClick =  () => {
    if (onBack) {
      onBack()
    } else if (typeof window ! = , _className)}>
      {/* Breadcrumb Navigation */}
      <nav 
        className="flex items-center space-x-1 text-sm"
        aria-label="パンくずナビゲーション"
      >
        {/* Back Button for Mobile */}
        {showBackButton && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBackClick}
            className="mr-2 md: hidden"
            aria-label="戻る"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        )}

        {/* Home Icon */}
        <div className="flex items-center">
          <Home className="h-4 w-4 text-slate-500 dark, _index) => (_<React.Fragment key={index}>
            {/* Separator */}
            <ChevronRight className="h-4 w-4 text-slate-400 dark: text-slate-500" />
            
            {/* Breadcrumb Item */}
            <div className="flex items-center">
              {item.active ? (
                <span className="font-medium text-slate-900 dark) => handleItemClick(item)}
                  className={cn(
                    "text-slate-600 dark: text-slate-400 hover, _item.href && "cursor-pointer hover: underline"
                  )}
                  disabled={!item.href}
                >
                  {item.label}
                </button>
              )}
            </div>
          </React.Fragment>
        ))}
      </nav>

      {/* Additional Actions */}
      <div className="flex items-center gap-2">
        {/*  Mobile) => void
  className?: string
}

export const ReportSectionNavigation: React.FC<ReportSectionNavigationProps> = ({
  sections, _onSectionChange, _className
}) => {
  return (_<div className = {cn("flex items-center gap-2 mb-6", _className)}>
      {sections.map((section, _index) => (_<React.Fragment key={section.id}>
          {index > 0 && (
            <ChevronRight className="h-4 w-4 text-slate-400 dark: text-slate-500" />
          )}
          <Button
            variant={section.active ? "default" ) => onSectionChange(section.id)}
            className={cn(
              "text-sm",
              section.active 
                ? "bg-blue-600 text-white hover:bg-blue-700" 
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
            )}
          >
            {section.label}
          </Button>
        </React.Fragment>
      ))}
    </div>
  )
}

export default ReportNavigation */