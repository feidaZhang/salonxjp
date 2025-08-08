# Calendar Feature Specification
## Timeline-based Appointment Management

---

## Overview

The Calendar provides a timeline view of appointments across all staff members, enabling efficient scheduling, real-time coordination, and visual capacity management. It's designed specifically for Japanese salon workflows with proper time buffers and service combinations.

---

## User Stories

### As an Owner/Manager
- I want to see all staff schedules at once
- I want to identify gaps for walk-in customers
- I want to prevent double-booking
- I want to optimize staff utilization

### As a Stylist
- I want to see my daily schedule clearly
- I want to add walk-in appointments quickly
- I want to reschedule appointments easily
- I want to see customer history before appointments

### As a Receptionist
- I want to find available slots quickly
- I want to book appropriate staff for services
- I want to manage multiple appointments efficiently
- I want to handle cancellations smoothly

---

## UI Layout

### Timeline View Structure
```
┌────────────────────────────────────────────────────────┐
│ カレンダー    [<] 2025-06-22 [>]   [Filter] [+ 新規予約] │
├────────────────────────────────────────────────────────┤
│         09:00   10:00   11:00   12:00   13:00   14:00 │
├────────┼────────┼────────┼────────┼────────┼────────┤
│田中美容 │[カット ]│        │[カラー        ]│        │
│        │山田太郎 │        │佐藤花子       │        │
├────────┼────────┼────────┼────────┼────────┼────────┤
│鈴木良子 │        │[トリート]│[カット]│        │[パーマ ]│
│        │        │伊藤愛   │高橋健 │        │渡辺千代│
├────────┼────────┼────────┼────────┼────────┼────────┤
│佐藤健一 │[パーマ          ]│        │[カット]│        │
│        │松本真一          │        │清水翔 │        │
└────────┴────────┴────────┴────────┴────────┴────────┘

Legend: [Blue]=カット [Pink]=カラー [Green]=トリートメント [Purple]=パーマ
```

---

## Component Specifications

### 1. Calendar Header

```typescript
interface CalendarHeader {
  currentDate: Date;
  viewMode: CalendarViewMode;
  filters: CalendarFilters;
}

enum CalendarViewMode {
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
  TIMELINE = 'timeline'  // Default
}

interface CalendarFilters {
  staff?: string[];       // Filter by staff members
  services?: string[];    // Filter by service types
  status?: AppointmentStatus[];
  searchTerm?: string;    // Customer name search
}
```

**Features:**
- Date picker with Japanese calendar
- Quick date navigation (today, tomorrow, this week)
- View mode toggle (timeline default)
- Filter dropdown with multi-select
- New appointment button (prominent)

### 2. Timeline Grid

```typescript
interface TimelineConfig {
  startHour: number;      // Default: 9 (09:00)
  endHour: number;        // Default: 21 (21:00)
  slotDuration: number;   // Minutes, default: 30
  columnWidth: number;    // Pixels per hour
  rowHeight: number;      // Pixels per staff row
}

interface StaffRow {
  staffId: string;
  name: string;
  role: UserRole;
  avatar?: string;
  workingHours: TimeRange;
  breaks: TimeRange[];
  appointments: Appointment[];
}
```

**Display Rules:**
- 30-minute slot divisions
- Staff names in left column (fixed)
- Scrollable horizontally for full day
- Current time indicator (red line)
- Non-working hours grayed out

### 3. Appointment Blocks

```typescript
interface AppointmentBlock {
  id: string;
  customerId: string;
  customerName: string;
  staffId: string;
  services: Service[];
  startTime: DateTime;
  endTime: DateTime;
  status: AppointmentStatus;
  color: string;          // Based on primary service
  notes?: string;
  isNewCustomer: boolean;
  hasConflict: boolean;
}

interface Service {
  id: string;
  name: string;
  duration: number;       // Minutes
  price: number;
  category: ServiceCategory;
}

enum ServiceCategory {
  CUT = 'cut',           // Blue
  COLOR = 'color',       // Pink
  TREATMENT = 'treatment', // Green
  PERM = 'perm',         // Purple
  OTHER = 'other'        // Gray
}
```

**Visual Design:**
- Rounded corners (4px radius)
- Service color as background
- Customer name (top)
- Service name (bottom)
- Duration indicator (width)
- Status overlay if not confirmed

### 4. Interaction Behaviors

#### Drag and Drop
```typescript
interface DragDropBehavior {
  canDrag: (appointment: Appointment) => boolean;
  validDropTargets: (appointment: Appointment) => TimeSlot[];
  onDragStart: (appointment: Appointment) => void;
  onDragOver: (slot: TimeSlot) => void;
  onDrop: (appointment: Appointment, slot: TimeSlot) => void;
}
```

**Rules:**
- Only future appointments can be dragged
- Show valid drop zones during drag
- Snap to 15-minute increments
- Prevent overlapping appointments
- Maintain service duration

#### Click Actions
```typescript
interface ClickHandlers {
  onEmptySlotClick: (slot: TimeSlot) => void;      // Create appointment
  onAppointmentClick: (appointment: Appointment) => void; // View/edit
  onAppointmentDoubleClick: (appointment: Appointment) => void; // Quick edit
  onStaffNameClick: (staff: Staff) => void;        // Staff details
}
```

#### Context Menu
```typescript
interface ContextMenuOptions {
  appointment: [
    'Edit',           // 編集
    'Cancel',         // キャンセル
    'Reschedule',     // 予約変更
    'Check-in',       // チェックイン
    'Checkout',       // 会計
    'View Customer',  // 顧客情報
    'Add Note',       // メモ追加
  ];
  emptySlot: [
    'New Appointment', // 新規予約
    'Block Time',      // 時間確保
    'Add Break',       // 休憩追加
  ];
}
```

---

## Appointment Management

### 1. Creating Appointments

```typescript
interface AppointmentCreation {
  // Required fields
  customerId: string;
  staffId: string;
  services: string[];     // Service IDs
  date: Date;
  startTime: Time;
  
  // Optional fields
  notes?: string;
  reminderEnabled?: boolean;
  depositPaid?: boolean;
  requestedStaff?: boolean;
}

// Validation rules
interface ValidationRules {
  minimumLeadTime: 0;    // Minutes (0 for walk-ins)
  maximumAdvanceBooking: 90; // Days
  bufferTime: 10;         // Minutes between appointments
  overlapAllowed: false;
  maxServicesPerAppointment: 5;
}
```

### 2. Appointment Conflicts

```typescript
interface ConflictDetection {
  checkStaffAvailability(staffId: string, timeRange: TimeRange): boolean;
  checkServiceCompatibility(services: Service[]): boolean;
  checkResourceAvailability(resources: Resource[]): boolean;
  suggestAlternatives(request: AppointmentRequest): TimeSlot[];
}

enum ConflictType {
  STAFF_UNAVAILABLE = 'スタッフ不在',
  DOUBLE_BOOKING = 'ダブルブッキング',
  OUTSIDE_HOURS = '営業時間外',
  BREAK_TIME = '休憩時間',
  RESOURCE_CONFLICT = 'リソース競合'
}
```

### 3. Service Time Calculations

```typescript
interface ServiceTiming {
  baseService: {
    cut: 60,           // Minutes
    color: 120,
    treatment: 45,
    perm: 150,
    shampoo: 30,
    styling: 30
  };
  
  modifiers: {
    longHair: 1.2,     // Multiply base time
    firstTime: 1.3,    // New customer buffer
    child: 0.8,        // Shorter time for children
  };
  
  combinations: {
    'cut+color': 150,  // Combined services
    'cut+perm': 180,
    'color+treatment': 150
  };
}
```

---

## Real-time Synchronization

### Multi-device Updates
```javascript
// Subscribe to appointment changes
supabase
  .channel(`appointments:${salonId}:${date}`)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'appointments',
    filter: `salon_id=eq.${salonId}`
  }, handleNewAppointment)
  .on('postgres_changes', {
    event: 'UPDATE',
    schema: 'public',
    table: 'appointments'
  }, handleAppointmentUpdate)
  .on('postgres_changes', {
    event: 'DELETE',
    schema: 'public',
    table: 'appointments'
  }, handleAppointmentDelete)
  .subscribe()
```

### Optimistic Updates
```typescript
async function moveAppointment(appointmentId: string, newTime: DateTime) {
  // 1. Update UI immediately
  updateLocalState(appointmentId, { startTime: newTime });
  
  // 2. Send to server
  try {
    await api.updateAppointment(appointmentId, { startTime: newTime });
  } catch (error) {
    // 3. Rollback on failure
    rollbackLocalState(appointmentId);
    showError('予約の移動に失敗しました');
  }
}
```

---

## Business Rules

### Scheduling Rules
1. **Buffer Time**: 10 minutes between appointments for cleanup
2. **Minimum Duration**: 30 minutes for any service
3. **Maximum Duration**: 4 hours for complex services
4. **Lunch Breaks**: Respect staff lunch hours (typically 12:00-13:00)
5. **Last Appointment**: Must end before closing time

### Cancellation Policy
```typescript
interface CancellationRules {
  allowedUntil: 24;      // Hours before appointment
  penaltyAfter: 2;       // Hours - late cancellation
  noShowTracking: true;  // Track no-shows
  blacklistAfter: 3;     // No-shows before blocking
}
```

### Staff Assignment
- Prefer requested staff if available
- Match staff skills to services
- Balance workload across team
- Respect staff specializations

---

## Calendar Views

### Day View
- Single day, all staff
- Hourly time slots
- Detailed appointment info
- Best for: Daily operations

### Week View
- 7 days, compressed view
- Count badges instead of details
- Color coding for capacity
- Best for: Planning ahead

### Month View
- Traditional calendar grid
- Appointment counts per day
- Staff availability indicators
- Best for: Long-term planning

### Timeline View (Default)
- Current day focus
- All staff rows
- 30-minute precision
- Best for: Real-time management

---

## Performance Optimization

### Rendering Strategy
```typescript
class VirtualizedTimeline {
  // Only render visible time range
  visibleRange: TimeRange;
  
  // Lazy load appointment details
  loadAppointmentDetails(id: string): Promise<Appointment>;
  
  // Cache rendered blocks
  blockCache: Map<string, RenderedBlock>;
  
  // Throttle scroll updates
  scrollThrottle: 16; // ms (60fps)
}
```

### Data Loading
- Initial load: Current day only
- Preload: ±1 day in background
- Pagination: Week/month views
- Cache duration: 5 minutes

---

## Accessibility Features

### Keyboard Navigation
```
Tab         - Next appointment
Shift+Tab   - Previous appointment
Arrow Keys  - Navigate grid
Enter       - Open appointment
Space       - Select for action
Escape      - Cancel operation
Ctrl+N      - New appointment
```

### Screen Reader Support
- Announce time slots
- Read appointment details
- Describe visual indicators
- Provide status updates

---

## Mobile Responsiveness

### Portrait Orientation
- Show 3 staff maximum
- Horizontal scroll for more
- Reduce time range visible
- Maintain touch targets

### Landscape Orientation
- Show 5-7 staff
- Full day visible
- Normal interaction
- Optimal tablet experience

---

## Error Handling

### Conflict Resolution
```typescript
interface ConflictResolution {
  detectConflict(appointment: Appointment): Conflict | null;
  suggestResolution(conflict: Conflict): Resolution[];
  autoResolve: boolean;  // For minor conflicts
  requireConfirmation: string[]; // Conflict types needing approval
}
```

### Sync Failures
- Queue changes locally
- Retry with exponential backoff
- Show sync status indicator
- Manual sync option

---

## Testing Requirements

### Functional Tests
- Create/edit/delete appointments
- Drag and drop operations
- Conflict detection
- Real-time sync

### Performance Tests
- Render 100+ appointments smoothly
- Scroll at 60fps
- Load day view in <500ms
- Switch views in <200ms

### Edge Cases
- Overlapping appointments
- All-day appointments
- Multiple services
- Last-minute bookings
- Network disconnection

---

## Future Enhancements

### Version 1.1
- Smart scheduling suggestions
- Automatic gap filling
- Customer preference learning
- Weather-based predictions

### Version 2.0
- AI-powered optimization
- Predictive no-show detection
- Dynamic pricing suggestions
- Multi-location views