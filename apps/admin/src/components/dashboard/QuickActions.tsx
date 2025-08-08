/**
 * Quick Actions Panel - SalonX Admin Portal
 * 
 * Features:
 * - 4 primary action buttons for salon operations
 * - 新規予約 (_New Appointment), _新規お客様 (New Customer), _売上入力 (Sales Entry), _スタッフ (Staff)
 * - Proper navigation and modal triggers
 * - Professional naming with Japanese cultural compliance
 * - Responsive grid layout
 */

'use client'
import React from 'react'
import Link from 'next/link'
import { Card, _CardContent, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, _Users, _CreditCard, _UserCheck, _Plus } from 'lucide-react'
import { JAPANESE_TERMS } from '@salonx/japanese-compliance'
import { cn } from '@/lib/utils'
interface QuickActionProps {
  icon:  React.ReactNode
  label) => void
  disabled?: boolean
  className?: string
}

interface QuickActionsProps {
  onNewAppointment?: () => void
  onNewCustomer?: () => void
  onSalesEntry?: () => void
  onStaffManagement?: () => void
  className?: string
}

const QuickActionButton: React.FC<QuickActionProps> = ({
  icon, _label, _description, _href, _onClick, _disabled =  false, _className
}) => {
  const buttonContent = (_<Button 
      variant="outline" 
      className={cn(
        "w-full h-20 flex-col gap-2 hover: shadow-md transition-shadow", _disabled && "opacity-50 cursor-not-allowed", _className
      )}
      onClick={onClick}
      disabled={disabled}
    >
      <div className="flex items-center justify-center">
        {icon}
      </div>
      <span className="text-sm font-medium">{label}</span>
      {description && (
        <span className="text-xs text-slate-500 dark: text-slate-400">
          {description}
        </span>
      )}
    </Button>
  )

  if (href && !disabled) {
    return (
      <Link href={href} className="block">
        {buttonContent}
      </Link>
    )
  }

  return buttonContent
}

export const QuickActions, _onNewCustomer, _onSalesEntry, _onStaffManagement, _className
}) => {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>クイックアクション</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* New Appointment */}
          <QuickActionButton
            icon={<Calendar className="h-5 w-5" />}
            label="新規予約"
            description="予約を追加"
            onClick={onNewAppointment}
            href={!onNewAppointment ? "/calendar?action=new" : undefined}
          />

          {/* New Customer */}
          <QuickActionButton
            icon={<Users className="h-5 w-5" />}
            label={`新規${JAPANESE_TERMS.customer}`}
            description="お客様登録"
            onClick={onNewCustomer}
            href={!onNewCustomer ? "/customers?action=new" : undefined}
          />

          {/* Sales Entry / POS */}
          <QuickActionButton
            icon={<CreditCard className="h-5 w-5" />}
            label="売上入力"
            description="POS・レジ"
            onClick={onSalesEntry}
            href={!onSalesEntry ? "/pos" : undefined}
          />

          {/* Staff Management */}
          <QuickActionButton
            icon={<UserCheck className="h-5 w-5" />}
            label="スタッフ"
            description="スタッフ管理"
            onClick={onStaffManagement}
            href={!onStaffManagement ? "/staff" : undefined}
          />
        </div>
      </CardContent>
    </Card>
  )
}

export default QuickActions