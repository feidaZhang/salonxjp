# SalonX Appointment Types Usage Guide

This document demonstrates how to use the comprehensive appointment system types following the 3-layer architecture pattern.

## Overview

The appointment types follow the clean 3-layer architecture:
- **Layer 1**: Database types (snake_case) - Direct Supabase mapping
- **Layer 2**: Business types (camelCase) - Computed properties and transformations  
- **Layer 3**: UI types - Forms, calendar views, and component interfaces

## Installation & Import

```typescript
import {
  // Database types
  AppointmentService,
  StaffSchedule,
  AppointmentAuditTrail,
  
  // Business types
  BusinessAppointment,
  BusinessAppointmentService,
  BusinessStaffSchedule,
  TimeSlot,
  CapacityResult,
  
  // UI types
  AppointmentFormData,
  CalendarAppointmentItem,
  AppointmentListItem,
  
  // Utilities
  toBusinessAppointment,
  formatTimeRange,
  generateAvailableSlots,
  detectAppointmentConflicts,
  
  // Validation
  appointmentFormSchema,
  validateAppointmentBusinessRules,
  
  // Constants
  APPOINTMENT_TERMS,
  APPOINTMENT_VALIDATION
} from '@salonx/shared-types'
```

## Basic Usage Examples

### 1. Transform Database Appointment to Business Type

```typescript
import { toBusinessAppointment } from '@salonx/shared-types'

// From Supabase query result
const dbAppointment = {
  id: 'apt-123',
  salon_id: 'salon-456',
  client_id: 'client-789',
  staff_id: 'staff-101',
  start_time: '2024-12-15T10:00:00Z',
  end_time: '2024-12-15T11:30:00Z',
  status: 'confirmed',
  total_price: 3000,
  notes: 'カット&カラー',
  is_walk_in: false,
  // ... other fields
}

// Transform to business type with computed properties
const businessAppointment = toBusinessAppointment(dbAppointment)

console.log(businessAppointment.formattedTimeRange) // "10時00分 - 11時30分"
console.log(businessAppointment.formattedTotalPrice) // "¥3,300 (税込)"
console.log(businessAppointment.canBeCancelled) // true/false based on 24h rule
console.log(businessAppointment.statusDisplay) // "確定"
```

### 2. Form Validation with Japanese Messages

```typescript
import { appointmentFormSchema, validateAppointmentBusinessRules } from '@salonx/shared-types'

// Validate appointment form data
const formData = {
  clientId: 'client-123',
  staffId: 'staff-456', 
  serviceIds: ['service-789'],
  date: '2024-12-15',
  startTime: '10:00',
  notes: 'お客様のご希望でカットのみ'
}

try {
  // Schema validation
  const validatedData = appointmentFormSchema.parse(formData)
  
  // Business rules validation
  const businessValidation = validateAppointmentBusinessRules(validatedData)
  
  if (!businessValidation.isValid) {
    console.log('Business rule errors:', businessValidation.errors)
    // ['予約は30分前までにお願いします']
  }
} catch (error) {
  console.log('Validation errors:', error.errors)
}
```

### 3. Generate Available Time Slots

```typescript
import { generateAvailableSlots, BusinessStaffSchedule } from '@salonx/shared-types'

const staffSchedule: BusinessStaffSchedule = {
  id: 'schedule-123',
  salonId: 'salon-456',
  staffId: 'staff-789',
  date: new Date('2024-12-15'),
  startTime: '09:00',
  endTime: '18:00',
  breakStart: '12:00',
  breakEnd: '13:00',
  isAvailable: true,
  // ... other fields with computed properties
}

const existingAppointments = [
  // BusinessAppointment objects for booked slots
]

// Generate 10-minute slots
const availableSlots = generateAvailableSlots(staffSchedule, existingAppointments)

availableSlots.forEach(slot => {
  if (slot.isAvailable) {
    console.log(`Available: ${slot.startTime} - ${slot.endTime}`)
  }
})
```

### 4. Calendar Integration

```typescript
import { toCalendarAppointmentItem, BusinessAppointment } from '@salonx/shared-types'

const appointments: BusinessAppointment[] = [
  // Array of business appointments
]

// Transform for calendar component
const calendarItems = appointments.map(toCalendarAppointmentItem)

// Use with react-big-calendar or similar
<Calendar
  events={calendarItems}
  defaultView="day"
  eventPropGetter={(event) => ({
    style: {
      backgroundColor: event.backgroundColor,
      borderColor: event.borderColor
    }
  })}
/>
```

### 5. Appointment Conflict Detection

```typescript
import { detectAppointmentConflicts } from '@salonx/shared-types'

const proposedAppointment = {
  staffId: 'staff-123',
  startTime: new Date('2024-12-15T10:00:00'),
  endTime: new Date('2024-12-15T11:30:00')
}

const existingAppointments = [
  // BusinessAppointment objects
]

const staffSchedule = {
  // BusinessStaffSchedule object
}

const conflicts = detectAppointmentConflicts(
  proposedAppointment,
  existingAppointments,
  staffSchedule
)

if (conflicts.length > 0) {
  conflicts.forEach(conflict => {
    console.log(`Conflict: ${conflict.message}`)
    // "この時間帯は既に予約が入っています"
  })
}
```

### 6. Japanese Cultural Compliance

```typescript
import { APPOINTMENT_TERMS, validateAppointmentCulturalCompliance } from '@salonx/shared-types'

// Use proper Japanese terminology
const customerName = `${client.familyName} ${client.givenName} ${APPOINTMENT_TERMS.customer}` 
// "田中 太郎 お客様"

const errorMessage = APPOINTMENT_TERMS.error
// "申し訳ございません、エラーが発生しました"

// Validate cultural compliance
const text = "customer booking for tomorrow"
const compliance = validateAppointmentCulturalCompliance(text)

if (!compliance.isValid) {
  console.log('Cultural compliance errors:', compliance.errors)
  // ["「customer」の代わりに「お客様」をご使用ください"]
}
```

### 7. Capacity Management

```typescript
import { calculateUtilization, BusinessStaffSchedule } from '@salonx/shared-types'

const staffSchedule: BusinessStaffSchedule = {
  // ... schedule data
}

const appointments = [
  // ... today's appointments for this staff
]

const utilization = calculateUtilization(staffSchedule, appointments)
console.log(`Staff utilization: ${utilization}%`)

// Check if staff can accept more bookings
const canAcceptMore = utilization < APPOINTMENT_VALIDATION.capacity.maxUtilization
```

### 8. Multi-Service Appointments

```typescript
import { BusinessAppointmentService } from '@salonx/shared-types'

const appointmentServices: BusinessAppointmentService[] = [
  {
    id: 'apt-service-1',
    serviceId: 'service-cut',
    staffId: 'staff-123',
    price: 2000,
    durationMinutes: 60,
    displayOrder: 1,
    // ... computed properties
    formattedPrice: '¥2,200 (税込)',
    formattedDuration: '1時間'
  },
  {
    id: 'apt-service-2', 
    serviceId: 'service-color',
    staffId: 'staff-123',
    price: 4000,
    durationMinutes: 90,
    displayOrder: 2,
    formattedPrice: '¥4,400 (税込)',
    formattedDuration: '1時間30分'
  }
]

const totalDuration = appointmentServices.reduce((sum, service) => 
  sum + service.durationMinutes, 0
) // 150 minutes

const totalPrice = appointmentServices.reduce((sum, service) => 
  sum + service.priceWithTax, 0
) // ¥6,600 (税込)
```

## API Integration Examples

### With React Query

```typescript
import { useQuery, useMutation } from '@tanstack/react-query'
import { BusinessAppointment, appointmentFormSchema } from '@salonx/shared-types'

// Fetch appointments
const { data: appointments } = useQuery<BusinessAppointment[]>({
  queryKey: ['appointments', date],
  queryFn: () => fetchAppointments(date)
})

// Create appointment
const createAppointmentMutation = useMutation({
  mutationFn: async (data: AppointmentFormData) => {
    const validated = appointmentFormSchema.parse(data)
    return createAppointment(validated)
  },
  onSuccess: () => {
    queryClient.invalidateQueries(['appointments'])
  }
})
```

### With Supabase

```typescript
import { supabase } from '@/lib/supabase'
import { toBusinessAppointment, AppointmentService } from '@salonx/shared-types'

// Query with relations
const { data, error } = await supabase
  .from('appointments')
  .select(`
    *,
    clients(*),
    users(*),
    appointment_services(*, services(*))
  `)
  .eq('salon_id', salonId)
  .eq('date', date)

if (data) {
  const appointments = data.map(appointment => 
    toBusinessAppointment(appointment, {
      client: appointment.clients,
      staff: appointment.users,
      services: appointment.appointment_services
    })
  )
}
```

## Constants and Configuration

```typescript
import { APPOINTMENT_VALIDATION, APPOINTMENT_TERMS } from '@salonx/shared-types'

// Business rules
const minAdvanceBooking = APPOINTMENT_VALIDATION.booking.minAdvanceMinutes // 30
const maxAdvanceBooking = APPOINTMENT_VALIDATION.booking.maxAdvanceDays // 90
const cancellationNotice = APPOINTMENT_VALIDATION.booking.cancellationNoticeHours // 24

// Time slot configuration
const slotInterval = APPOINTMENT_VALIDATION.timeSlots.intervalMinutes // 10
const minDuration = APPOINTMENT_VALIDATION.timeSlots.minDurationMinutes // 30
const maxDuration = APPOINTMENT_VALIDATION.timeSlots.maxDurationMinutes // 480

// Japanese terminology
const customerTerm = APPOINTMENT_TERMS.customer // "お客様"
const appointmentTerm = APPOINTMENT_TERMS.appointment // "予約"
const confirmedStatus = APPOINTMENT_TERMS.confirmed // "確定"
```

## Best Practices

1. **Always use business types in your application logic** - They include computed properties and Japanese formatting
2. **Validate forms with both schema and business rules** - Ensures data integrity and business compliance
3. **Use cultural compliance validation** - Maintains Japanese business standards
4. **Transform data at the API boundary** - Keep components working with business types
5. **Leverage the 10-minute slot system** - Provides flexibility while maintaining structure
6. **Check conflicts before saving** - Prevents double bookings and scheduling issues
7. **Use proper Japanese terminology** - Always use お客様, never "customer" or "client"

This comprehensive type system ensures type safety, cultural compliance, and maintainable code across the entire SalonX appointment management system.