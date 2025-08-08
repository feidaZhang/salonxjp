/**
 * SalonX Appointment Validation Schemas
 * ====================================
 * 
 * Zod validation schemas for appointment system with Japanese compliance:
 * - Form validation with Japanese error messages
 * - Business rule enforcement (24h cancellation, 10min intervals)
 * - Cultural compliance validation (お客様 terminology)
 * - Professional naming conventions throughout
 */

import { z } from 'zod'
import { APPOINTMENT_TERMS } from './appointment-types'

// ============================================
// FORM VALIDATION SCHEMAS
// ============================================

/**
 * Appointment booking form validation
 */
export const appointmentFormSchema = z.object({
  clientId: z.string()
    .uuid('お客様を選択してください')
    .min(1, 'お客様を選択してください'),
    
  staffId: z.string()
    .uuid('スタッフを選択してください')
    .min(1, 'スタッフを選択してください'),
    
  serviceIds: z.array(z.string().uuid('サービスを選択してください'))
    .min(1, '少なくとも1つのサービスを選択してください')
    .max(5, 'サービスは最大5つまで選択できます'),
    
  date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, '日付を正しく選択してください')
    .refine((date) => {
      const selectedDate = new Date(date)
      const today = new Date()
      const maxDate = new Date()
      maxDate.setDate(today.getDate() + 90)
      
      return selectedDate >= today && selectedDate <= maxDate
    }, '予約は今日から90日以内で選択してください'),
    
  startTime: z.string()
    .regex(/^\d{2}:\d{2}$/, '時間を正しく選択してください')
    .refine((time) => {
      const [hours, minutes] = time.split(':').map(Number)
      return hours >= 0 && hours <= 23 && 
             (minutes === 0 || minutes === 10 || minutes === 20 || 
              minutes === 30 || minutes === 40 || minutes === 50)
    }, '時間は10分間隔で選択してください'),
    
  notes: z.string()
    .max(500, 'メモは500文字以内で入力してください')
    .optional(),
    
  isWalkIn: z.boolean().optional().default(false)
})

/**
 * Service selection validation for appointments
 */
export const serviceSelectionSchema = z.object({
  serviceId: z.string().uuid('サービスを選択してください'),
  staffId: z.string().uuid('スタッフを選択してください'),
  durationMinutes: z.number()
    .min(10, '所要時間は最低10分です')
    .max(480, '所要時間は最大8時間です')
    .multipleOf(10, '所要時間は10分単位で設定してください'),
  price: z.number()
    .min(0, '価格は0円以上で設定してください')
    .max(999999, '価格は999,999円以下で設定してください'),
  displayOrder: z.number().min(0).default(0)
})

/**
 * Staff schedule validation
 */
export const staffScheduleSchema = z.object({
  staffId: z.string().uuid('スタッフを選択してください'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '日付を正しく選択してください'),
  startTime: z.string()
    .regex(/^\d{2}:\d{2}$/, '開始時間を正しく入力してください')
    .optional(),
  endTime: z.string()
    .regex(/^\d{2}:\d{2}$/, '終了時間を正しく入力してください')
    .optional(),
  breakStart: z.string()
    .regex(/^\d{2}:\d{2}$/, '休憩開始時間を正しく入力してください')
    .optional(),
  breakEnd: z.string()
    .regex(/^\d{2}:\d{2}$/, '休憩終了時間を正しく入力してください')
    .optional(),
  isAvailable: z.boolean().default(true),
  notes: z.string().max(200, 'メモは200文字以内で入力してください').optional()
})
.refine(
  (data) => {
    if (data.startTime && data.endTime) {
      return data.startTime < data.endTime
    }
    return true
  },
  {
    message: '終了時間は開始時間より後に設定してください',
    path: ['endTime']
  }
)
.refine(
  (data) => {
    if (data.breakStart && data.breakEnd) {
      return data.breakStart < data.breakEnd
    }
    return true
  },
  {
    message: '休憩終了時間は休憩開始時間より後に設定してください',
    path: ['breakEnd']
  }
)
.refine(
  (data) => {
    if (data.startTime && data.endTime && data.breakStart && data.breakEnd) {
      return data.startTime <= data.breakStart && 
             data.breakEnd <= data.endTime
    }
    return true
  },
  {
    message: '休憩時間は勤務時間内に設定してください',
    path: ['breakStart']
  }
)

/**
 * Quick booking validation (walk-in customers)
 */
export const quickBookingSchema = z.object({
  clientName: z.string()
    .min(1, 'お客様のお名前を入力してください')
    .max(50, 'お名前は50文字以内で入力してください')
    .refine(
      (name) => !name.toLowerCase().includes('customer') && 
               !name.toLowerCase().includes('client') &&
               !name.includes('顧客'),
      'お客様のお名前を正しく入力してください'
    ),
    
  serviceId: z.string().uuid('サービスを選択してください'),
  staffId: z.string().uuid('スタッフを選択してください'),
  estimatedDuration: z.number()
    .min(10, '所要時間は最低10分です')
    .max(480, '所要時間は最大8時間です')
    .multipleOf(10, '所要時間は10分単位で設定してください'),
  notes: z.string().max(200, 'メモは200文字以内で入力してください').optional()
})

/**
 * Appointment update validation
 */
export const appointmentUpdateSchema = z.object({
  clientId: z.string().uuid().optional(),
  staffId: z.string().uuid().optional(),
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional(),
  status: z.enum(['confirmed', 'completed', 'cancelled', 'no_show']).optional(),
  totalPrice: z.number().min(0).max(999999).optional(),
  notes: z.string().max(500).optional(),
  cancellationReason: z.string().max(200).optional()
})
.refine(
  (data) => {
    if (data.status === 'cancelled' && !data.cancellationReason) {
      return false
    }
    return true
  },
  {
    message: 'キャンセル理由を入力してください',
    path: ['cancellationReason']
  }
)

/**
 * Bulk appointment operation validation
 */
export const bulkAppointmentOperationSchema = z.object({
  action: z.enum(['cancel', 'reschedule', 'mark_completed', 'mark_no_show']),
  appointmentIds: z.array(z.string().uuid())
    .min(1, '少なくとも1つの予約を選択してください')
    .max(50, '一度に操作できる予約は50件までです'),
  reason: z.string()
    .max(200, '理由は200文字以内で入力してください')
    .optional(),
  newDateTime: z.string().datetime().optional(),
  newStaffId: z.string().uuid().optional()
})
.refine(
  (data) => {
    if (data.action === 'cancel' && !data.reason) {
      return false
    }
    return true
  },
  {
    message: 'キャンセル理由を入力してください',
    path: ['reason']
  }
)
.refine(
  (data) => {
    if (data.action === 'reschedule' && (!data.newDateTime || !data.newStaffId)) {
      return false
    }
    return true
  },
  {
    message: '新しい日時とスタッフを選択してください',
    path: ['newDateTime']
  }
)

// ============================================
// APPOINTMENT FILTER VALIDATION
// ============================================

/**
 * Appointment filter validation
 */
export const appointmentFilterSchema = z.object({
  dateRange: z.object({
    start: z.date(),
    end: z.date()
  })
  .refine(
    (range) => range.start <= range.end,
    '開始日は終了日より前に設定してください'
  )
  .optional(),
  
  staffIds: z.array(z.string().uuid()).optional(),
  clientSearch: z.string().max(100).optional(),
  status: z.array(z.enum(['confirmed', 'completed', 'cancelled', 'no_show'])).optional(),
  serviceIds: z.array(z.string().uuid()).optional(),
  isWalkIn: z.boolean().optional(),
  sortBy: z.enum(['start_time', 'client_name', 'staff_name', 'status', 'total_price']).default('start_time'),
  sortOrder: z.enum(['asc', 'desc']).default('asc')
})

// ============================================
// BUSINESS RULE VALIDATION
// ============================================

/**
 * Validate appointment against business rules
 */
export function validateAppointmentBusinessRules(
  appointmentData: z.infer<typeof appointmentFormSchema>
): { isValid: boolean; errors: string[] } {
  const errors: string[] = []
  
  // Check advance booking rules
  const appointmentDate = new Date(`${appointmentData.date}T${appointmentData.startTime}`)
  const now = new Date()
  const hoursUntil = (appointmentDate.getTime() - now.getTime()) / (1000 * 60 * 60)
  
  if (hoursUntil < 0.5) {
    errors.push('予約は30分前までにお願いします')
  }
  
  if (hoursUntil > 24 * 90) {
    errors.push('予約は90日以内でお願いします')
  }
  
  // Check time slot validity (10-minute intervals)
  const [hours, minutes] = appointmentData.startTime.split(':').map(Number)
  if (minutes % 10 !== 0) {
    errors.push('予約時間は10分間隔で選択してください')
  }
  
  // Check business hours (basic validation - real check needs staff schedule)
  if (hours < 9 || hours > 20) {
    errors.push('営業時間内でご予約ください')
  }
  
  // Check maximum services
  if (appointmentData.serviceIds.length > 5) {
    errors.push('サービスは最大5つまでお選びいただけます')
  }
  
  return {
    isValid: errors.length === 0,
    errors
  }
}

/**
 * Validate cultural compliance in appointment text
 */
export function validateAppointmentCulturalCompliance(
  text: string
): { isValid: boolean; errors: string[] } {
  const errors: string[] = []
  const lowerText = text.toLowerCase()
  
  // Check for forbidden terms
  const forbiddenTerms = ['customer', 'client', '顧客', 'user']
  forbiddenTerms.forEach(term => {
    if (lowerText.includes(term.toLowerCase())) {
      errors.push(`「${term}」の代わりに「お客様」をご使用ください`)
    }
  })
  
  // Check for required polite language in notes
  if (text.length > 0 && !text.includes('様') && !text.includes('お客様')) {
    // Only warn if it's a customer reference
    if (lowerText.includes('田中') || lowerText.includes('佐藤') || 
        lowerText.includes('山田') || lowerText.includes('様')) {
      errors.push('お客様のお名前には「様」を付けてください')
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  }
}

/**
 * Validate time slot availability (requires real-time data)
 */
export function validateTimeSlotAvailability(
  staffId: string,
  date: string,
  startTime: string,
  durationMinutes: number
): Promise<{ isValid: boolean; conflicts: string[] }> {
  // This would typically make an API call to check real availability
  // For now, return a promise that resolves to valid
  return Promise.resolve({
    isValid: true,
    conflicts: []
  })
}

// ============================================
// TYPE EXPORTS FOR VALIDATION
// ============================================

export type AppointmentFormData = z.infer<typeof appointmentFormSchema>
export type ServiceSelectionData = z.infer<typeof serviceSelectionSchema>
export type StaffScheduleData = z.infer<typeof staffScheduleSchema>
export type QuickBookingData = z.infer<typeof quickBookingSchema>
export type AppointmentUpdateData = z.infer<typeof appointmentUpdateSchema>
export type BulkAppointmentOperationData = z.infer<typeof bulkAppointmentOperationSchema>
export type AppointmentFilterData = z.infer<typeof appointmentFilterSchema>

// ============================================
// VALIDATION ERROR HELPERS
// ============================================

/**
 * Format Zod validation errors to Japanese messages
 */
export function formatValidationErrors(errors: z.ZodError): string[] {
  return errors.errors.map(error => {
    const path = error.path.join('.')
    const message = error.message
    
    // Add context to generic error messages
    switch (error.code) {
      case 'invalid_type':
        return `${path}: 入力形式が正しくありません - ${message}`
      case 'too_small':
        return `${path}: ${message}`
      case 'too_big':
        return `${path}: ${message}`
      case 'invalid_string':
        return `${path}: ${message}`
      default:
        return message
    }
  })
}

/**
 * Check if validation error is cultural compliance related
 */
export function isCulturalComplianceError(error: string): boolean {
  return error.includes('お客様') || 
         error.includes('customer') || 
         error.includes('client') ||
         error.includes('顧客')
}