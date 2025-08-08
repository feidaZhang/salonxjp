# Dashboard Feature Specification
## Primary Landing Screen

---

## Overview

The Dashboard is the first screen users see after login, providing an at-a-glance view of the salon's daily performance and upcoming activities. It serves as the command center for daily operations.

---

## User Stories

### As an Owner
- I want to see today's revenue at a glance
- I want to monitor staff utilization
- I want to track new vs returning customers
- I want quick access to all major functions

### As a Manager
- I want to see team performance metrics
- I want to monitor upcoming appointments
- I want to identify scheduling conflicts
- I want to track daily goals

### As a Stylist
- I want to see my upcoming appointments
- I want to track my daily sales
- I want to quick-book walk-in customers
- I want to see my performance

---

## UI Layout

### Screen Structure
```
┌──────────────────────────────────────────────────┐
│  SalonX     Dashboard      [User] 田中 美容       │
├──────────────────────────────────────────────────┤
│                                                  │
│  ┌─────────┬─────────┬─────────┬─────────┐    │
│  │Sales    │Bookings │New      │Average  │    │
│  │¥156,800 │12       │4        │¥13,067  │    │
│  │+12.5%   │+3       │+2       │+8.2%    │    │
│  └─────────┴─────────┴─────────┴─────────┘    │
│                                                  │
│  ┌─────────────────────┬───────────────────┐   │
│  │ Upcoming Appointments│ Staff Capacity     │   │
│  │ 10:00 佐藤 花子     │ 田中: ████░░ 88%  │   │
│  │ 11:30 山田 太郎     │ 鈴木: ███░░░ 75%  │   │
│  │ 13:00 田中 恵美     │ 佐藤: ██░░░░ 50%  │   │
│  │ [View All]          │                    │   │
│  └─────────────────────┴───────────────────┘   │
│                                                  │
│  ┌──────────────────────────────────────────┐  │
│  │ Quick Actions                             │  │
│  │ [New Booking] [New Customer] [Sales] [Staff] │  │
│  └──────────────────────────────────────────┘  │
└──────────────────────────────────────────────────┘
```

---

## Component Specifications

### 1. Metric Cards

#### Today's Sales (本日の売上)
```typescript
interface SalesMetric {
  value: number;          // Current day total
  change: number;         // % change from yesterday
  changeValue: number;    // Absolute change
  target?: number;        // Daily target if set
  lastUpdated: DateTime;  // Real-time update timestamp
}
```

**Display Logic:**
- Format: ¥XXX,XXX (with thousand separators)
- Color: Green if positive change, red if negative
- Update: Real-time via WebSocket
- Click Action: Navigate to sales report

#### Today's Bookings (本日の予約)
```typescript
interface BookingsMetric {
  total: number;          // Total appointments
  confirmed: number;      // Confirmed status
  pending: number;        // Pending confirmation
  completed: number;      // Already completed
  change: number;         // Change from yesterday
}
```

**Display Logic:**
- Show total prominently
- Subtitle shows breakdown (e.g., "8 confirmed, 2 pending")
- Click Action: Navigate to calendar view

#### New Clients (新規顧客)
```typescript
interface NewClientsMetric {
  count: number;          // New registrations today
  change: number;         // Change from yesterday
  conversion?: number;    // % that made appointment
  source?: string[];      // Referral sources
}
```

**Display Logic:**
- Show count for current day only
- Include walk-ins and appointments
- Click Action: Navigate to CRM filtered by "new"

#### Average Spend (平均単価)
```typescript
interface AverageSpendMetric {
  value: number;          // Average transaction value
  change: number;         // % change from 7-day average
  transactions: number;   // Number of transactions
  period: 'day' | 'week';
}
```

**Display Logic:**
- Calculate: Total Sales / Number of Transactions
- Compare to 7-day rolling average
- Click Action: Navigate to analytics

### 2. Upcoming Appointments Widget

```typescript
interface UpcomingAppointment {
  id: string;
  time: DateTime;
  customerName: string;
  serviceName: string;
  staffName: string;
  duration: number;       // minutes
  status: AppointmentStatus;
  isNewCustomer: boolean;
}

enum AppointmentStatus {
  CONFIRMED = '確認済み',
  PENDING = '保留中',
  IN_PROGRESS = '施術中',
  COMPLETED = '完了',
  NO_SHOW = '来店なし'
}
```

**Display Features:**
- Show next 5 appointments
- Status badge with color coding
- Time in 24-hour format (14:30)
- New customer indicator (★)
- Click: Open appointment detail
- "View All" button: Navigate to calendar

### 3. Staff Capacity Widget

```typescript
interface StaffCapacity {
  staffId: string;
  name: string;
  role: UserRole;
  utilization: number;    // Percentage 0-100
  bookedSlots: number;
  totalSlots: number;
  currentStatus: StaffStatus;
}

enum StaffStatus {
  AVAILABLE = 'available',
  WITH_CLIENT = 'with_client',
  BREAK = 'break',
  OFFLINE = 'offline'
}
```

**Display Features:**
- Circular progress indicator
- Color coding:
  - Green: < 70% (余裕あり)
  - Yellow: 70-85% (適正)
  - Red: > 85% (満員)
- Show actual numbers on hover (6/8 slots)
- Real-time presence indicator

### 4. Quick Actions Bar

```typescript
interface QuickAction {
  icon: IconData;
  label: string;
  route: string;
  permission: UserRole[];
  shortcut?: string;      // Keyboard shortcut
}

const quickActions: QuickAction[] = [
  {
    icon: Icons.calendar_add,
    label: '新規予約',
    route: '/appointments/new',
    permission: ['owner', 'manager', 'stylist'],
    shortcut: 'Cmd+N'
  },
  {
    icon: Icons.person_add,
    label: '新規顧客',
    route: '/customers/new',
    permission: ['owner', 'manager', 'stylist'],
    shortcut: 'Cmd+Shift+N'
  },
  {
    icon: Icons.point_of_sale,
    label: '売上入力',
    route: '/pos',
    permission: ['owner', 'manager', 'stylist'],
    shortcut: 'Cmd+S'
  },
  {
    icon: Icons.people,
    label: 'スタッフ管理',
    route: '/staff',
    permission: ['owner', 'manager'],
    shortcut: 'Cmd+T'
  }
];
```

---

## Data Requirements

### API Endpoints
```typescript
// Dashboard metrics
GET /api/dashboard/metrics
Response: {
  sales: SalesMetric,
  bookings: BookingsMetric,
  newClients: NewClientsMetric,
  averageSpend: AverageSpendMetric,
  timestamp: DateTime
}

// Upcoming appointments
GET /api/appointments/upcoming?limit=5
Response: UpcomingAppointment[]

// Staff capacity
GET /api/staff/capacity
Response: StaffCapacity[]
```

### Real-time Subscriptions
```javascript
// Subscribe to metrics updates
supabase
  .channel('dashboard:${salonId}')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'transactions'
  }, handleSalesUpdate)
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'appointments'
  }, handleAppointmentUpdate)
  .subscribe()

// Staff presence
supabase
  .channel('staff:presence')
  .on('presence', { event: 'sync' }, handlePresenceSync)
  .subscribe()
```

### Caching Strategy
- Metrics: Cache for 1 minute, real-time updates
- Appointments: Cache for 5 minutes, invalidate on change
- Staff capacity: Real-time only
- Quick actions: Static, based on user role

---

## Business Rules

### Metric Calculations
1. **Sales**: Include all completed transactions for current day (00:00-23:59)
2. **Tax**: All amounts include 10% consumption tax
3. **Bookings**: Count unique appointments, not services
4. **New Clients**: First-time visitors only (no previous record)
5. **Average Spend**: Exclude ¥0 transactions

### Permissions
- **Owner**: See all metrics, all staff
- **Manager**: See team metrics, team staff only
- **Stylist**: See own metrics, own appointments only

### Time Zones
- All times in JST (Japan Standard Time)
- No daylight saving adjustments
- Day boundary: 00:00-23:59 JST

---

## Performance Requirements

### Load Time
- Initial render: < 1 second
- Metric updates: < 200ms
- Real-time sync: < 500ms latency

### Refresh Rates
- Metrics: Every 60 seconds + real-time events
- Appointments: Every 5 minutes + real-time events
- Staff capacity: Real-time only

### Offline Behavior
- Show cached metrics with "offline" indicator
- Disable real-time updates
- Queue actions for sync when online

---

## Error Handling

### Data Loading Errors
```typescript
enum DashboardError {
  NETWORK_ERROR = 'ネットワークエラー',
  AUTH_ERROR = '認証エラー',
  DATA_ERROR = 'データ取得エラー',
  PERMISSION_ERROR = 'アクセス権限がありません'
}
```

### Fallback States
- Show skeleton loaders during initial load
- Display last known values with timestamp
- Provide retry button for failed requests
- Log errors to monitoring service

---

## Accessibility

### Keyboard Navigation
- Tab through all interactive elements
- Enter/Space to activate buttons
- Arrow keys for list navigation
- Escape to close modals

### Screen Reader Support
- Semantic HTML structure
- ARIA labels for all metrics
- Announce real-time updates
- Alternative text for visual indicators

### Visual Accessibility
- Minimum contrast ratio 4.5:1
- Color-blind safe palette
- Focus indicators on all elements
- Respect system font size preferences

---

## Mobile Responsive Design

### Tablet Portrait Mode
- Stack metrics 2x2 grid
- Reduce appointment list to 3 items
- Hide staff capacity on small screens
- Maintain quick actions visibility

### Breakpoints
```scss
// iPad Portrait
@media (max-width: 768px) {
  .metrics { grid-template-columns: 1fr 1fr; }
  .appointments { max-items: 3; }
  .staff-capacity { display: none; }
}

// iPad Landscape
@media (min-width: 769px) {
  .metrics { grid-template-columns: repeat(4, 1fr); }
  .appointments { max-items: 5; }
  .staff-capacity { display: block; }
}
```

---

## Testing Requirements

### Unit Tests
- Metric calculation logic
- Date/time formatting
- Permission filtering
- Error handling

### Integration Tests
- API endpoint responses
- Real-time subscriptions
- Cache invalidation
- Offline queue

### E2E Tests
- Dashboard loads within 1 second
- Metrics update in real-time
- Navigation to other screens
- Role-based visibility

---

## Future Enhancements

### Version 1.1
- Customizable metric cards
- Daily goal tracking
- Weather impact analysis
- Predictive booking alerts

### Version 2.0
- AI-powered insights
- Competitor benchmarking
- Advanced analytics dashboard
- Custom widget marketplace