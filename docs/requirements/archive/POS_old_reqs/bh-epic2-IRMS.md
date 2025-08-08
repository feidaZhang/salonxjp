# PRD: EPIC 2 - Intelligent Reservation Management System

**Product:** BeautyHub (ビューティーハブ)
**Document Version:** 2.0 (Updated for React Native & Capacity-Based Calendar)
**Date:** June 17, 2025
**Status:** Approved for Development
**Author:** Chief Product Officer (CPO)

---

## 0. Notes for Implementation
* **Technology Stack:** All UI components must be implemented using **React Native with TypeScript**. Use React Native Elements or NativeBase as the primary component library, with styled-components for custom theming.
* **Styling & Design System:** All UI components must adhere to the styles, colors, typography, and component principles defined in the **"BeautyHub MVP - Foundations v3.0"** document.
* **Language for Development:** All UI text, labels, and messages will be developed in **Japanese first**. Translation and localization into Japanese for user-facing components will be a subsequent step.
* **Modality:** The primary focus is the **iPad (Landscape Orientation)** for daily operational use by salon staff.

## 1. Epic Overview

This epic defines BeautyHub's core scheduling and appointment management system featuring a sophisticated **capacity-based calendar** that allows staff to handle multiple clients simultaneously. The system centralizes appointments from all channels (External Platforms via Kanzashi, direct online bookings via widget, and manual entries), prevents double-bookings through real-time synchronization, and provides an intuitive visual overview of salon operations with drag-and-drop rescheduling capabilities.

---

## 2. Features within this Epic

### Feature 2.1: Capacity-Based Calendar View & Navigation
* **Feature Description & User Goal:** Provide salon staff with a sophisticated, real-time calendar that displays staff capacity, bookings across multiple staff members, and allows quick navigation through different time periods.
* **Modality:** iPad (Primary), Browser (Future - view-only)
* **Priority:** MVP Must-Have

#### Detailed User Flow:
1. Upon login, user lands on `Screen: Calendar` defaulting to today's date in Day view.
2. Calendar displays:
   - Time segments in 15-minute intervals horizontally
   - Capacity row showing available slots across all staff
   - Individual staff rows with their bookings
3. User can navigate dates using `[<] [YYYY-MM-DD] [>]` controls.
4. User can switch between Day/Week/Month views via toggle.
5. User can filter by specific staff members.
6. Calendar updates in real-time as bookings are made/modified.
7. User can tap capacity numbers or empty slots to create bookings.
8. User can drag booking blocks to reschedule.

#### Component Specification (`Screen: Calendar` - iPad):

| Element Type | Content/Label (Japanese First) | Key Attributes/Behavior |
|:-------------|:------------------------------|:------------------------|
| **Layout** | Fixed left column (staff), horizontally scrollable calendar grid | Virtual scrolling for performance |
| **Header Bar** | | |
| Navigation | `[<]` `2025-06-17` `[>]` | Date picker on tap |
| View Toggle | `Day` `Week` `Month` | Segmented control |
| Staff Filter | `All Staff ▼` | Dropdown with multi-select |
| Refresh | Icon button | Manual sync trigger |
| `PrimaryButton` | `+ New Appointment` | Opens booking modal |
| **Calendar Grid** | | |
| Time Row | `09:00` `10:00` `11:00` etc. | 15-min segments, equal width |
| Capacity Row | Numbers (e.g., `5` `4` `3`) | Color-coded: Green (high), Yellow (medium), Red (low) |
| Staff Rows | Staff name + role | Fixed left column |
| Booking Blocks | Client name + services | Colored by source, draggable |
| Current Time | Vertical line indicator | Updates every minute |
| **Visual States** | | |
| Past time slots | Grayed out | Non-interactive |
| Break times | Gray blocks with break icon | Non-bookable |
| Today column | Subtle highlight | Light background |
| **Legend** | | |
| Booking Sources | ● Direct ● External Platform ● Online | Blue, Red, Green dots |
| Services | Cut, Color, Perm, Treatment, Spa | Abbreviated in blocks |

#### Capacity Calculation Logic:
```typescript
interface StaffCapacity {
  staffId: string;
  timeSlot: string; // HH:MM format
  maxCapacity: number; // Configured capacity
  bookedCount: number; // Current bookings
  availableCapacity: number; // maxCapacity - bookedCount
}

function calculateCapacity(timeSlot: string): number {
  const staffCapacities = getStaffCapacitiesForSlot(timeSlot);
  return staffCapacities.reduce((total, staff) => {
    if (!isOnBreak(staff, timeSlot)) {
      return total + staff.availableCapacity;
    }
    return total;
  }, 0);
}
```

#### API Specifications:

##### GET /api/v1/calendar/availability
**Request:**
```json
{
  "date": "2025-06-17",
  "staffIds": ["uuid1", "uuid2"] // optional
}
```

**Response:**
```json
{
  "date": "2025-06-17",
  "timeSlots": [
    {
      "time": "09:00",
      "totalCapacity": 9,
      "availableCapacity": 6,
      "staffAvailability": [
        {
          "staffId": "uuid1",
          "staffName": "Tanaka Biyo",
          "maxCapacity": 3,
          "available": 2,
          "onBreak": false
        }
      ]
    }
  ],
  "appointments": [
    {
      "id": "uuid",
      "clientName": "Yamada Taro",
      "staffId": "uuid1",
      "startTime": "09:00",
      "endTime": "10:30",
      "services": ["Cut", "Treatment"],
      "source": "direct",
      "status": "confirmed"
    }
  ]
}
```

#### User Stories:
* "As a salon manager, I want to see at a glance how many clients we can still accommodate at any time slot based on staff capacity."
* "As a receptionist, I want to quickly identify available time slots across all staff when a client calls for a booking."
* "As a stylist, I want to see my bookings and available capacity clearly so I can manage my workload."

#### Acceptance Criteria:
1. **Given** 5 staff with capacities [3,2,2,1,1] at 10:00, **when** 3 bookings exist, **then** capacity shows "6".
2. **Given** a booking exists, **when** I drag it to a new time slot, **then** it updates in real-time for all users.
3. **Given** I'm viewing the calendar, **when** another user makes a booking, **then** it appears within 2 seconds.
4. **Given** a staff member is on break, **then** their time slots show as unavailable with break indicator.

---

### Feature 2.2: Booking Creation & Management with Capacity Awareness
* **Feature Description & User Goal:** Enable staff to create, modify, and manage bookings while respecting staff capacity limits and real-time availability.
* **Modality:** iPad
* **Priority:** MVP Must-Have

#### Detailed User Flow (New Booking):
1. From calendar, user either:
   - Taps capacity number to book with any available staff
   - Taps empty slot on specific staff row
   - Taps `+ New Appointment` button
2. `Modal: New Appointment` opens with smart defaults:
   - Time slot pre-selected if clicked from calendar
   - Available staff filtered by capacity
   - Staff pre-selected if clicked from their row
3. User selects/searches client (or creates new).
4. User selects services (multiple allowed).
5. System calculates total duration and shows available staff.
6. User confirms staff and time (only slots with sufficient capacity shown).
7. User adds optional notes.
8. User saves booking.
9. System validates availability in real-time.
10. On success, booking appears on calendar immediately.

#### Component Specification (`Modal: New Appointment` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Header** | "New Appointment" | Close button (X) |
| **Client Section** | | |
| SearchableSelect | "Search or add client" | `+ New Client` button inline |
| Client Display | Name, Phone | When selected |
| **Service Section** | | |
| MultiSelect | "Select Services" | Checkbox list |
| Duration Display | "Total Duration: 90 min" | Auto-calculated |
| **Staff & Time** | | |
| Dropdown | "Available Staff" | Only shows staff with capacity |
| DatePicker | "Date" | Defaults from calendar |
| TimePicker | "Start Time" | 15-min intervals only |
| Capacity Indicator | "2 of 3 slots available" | For selected staff/time |
| EndTime Display | "End Time: 11:30" | Auto-calculated |
| **Notes** | | |
| TextArea | "Appointment Notes" | Optional, internal use |
| **Footer** | | |
| Cancel Button | "Cancel" | |
| Save Button | "Create Booking" | Disabled if no capacity |

#### Booking Validation Logic:
```typescript
async function validateBooking(booking: BookingRequest): Promise<ValidationResult> {
  // Check staff capacity for entire duration
  const slots = getRequiredTimeSlots(booking.startTime, booking.duration);
  
  for (const slot of slots) {
    const capacity = await getStaffCapacity(booking.staffId, slot);
    if (capacity.available < 1) {
      return { valid: false, error: "Insufficient capacity at " + slot };
    }
  }
  
  // Check for conflicts
  const conflicts = await checkBookingConflicts(booking);
  if (conflicts.length > 0) {
    return { valid: false, error: "Time slot no longer available" };
  }
  
  return { valid: true };
}
```

#### API Specifications:

##### POST /api/v1/appointments
**Request:**
```json
{
  "clientId": "uuid",
  "staffId": "uuid",
  "services": ["service_id1", "service_id2"],
  "startTime": "2025-06-17T10:00:00",
  "duration": 90,
  "notes": "Prefers quiet environment",
  "source": "direct"
}
```

**Success Response (201):**
```json
{
  "id": "uuid",
  "confirmationNumber": "BH-2025061701",
  "status": "confirmed",
  "createdAt": "2025-06-17T09:45:00Z"
}
```

**Error Response (409 - Conflict):**
```json
{
  "error": "INSUFFICIENT_CAPACITY",
  "message": "Selected time slot no longer has available capacity",
  "availableAlternatives": [
    { "startTime": "10:30", "staffId": "uuid1" },
    { "startTime": "11:00", "staffId": "uuid2" }
  ]
}
```

---

### Feature 2.3: Real-time Synchronization & Updates
* **Feature Description & User Goal:** Ensure all calendar data updates in real-time across devices and integrates seamlessly with external platforms.
* **Modality:** iPad (Backend service)
* **Priority:** MVP Must-Have

#### Real-time Update Sources:
1. **Direct Updates (Supabase Realtime):**
   - New bookings created on any device
   - Booking modifications/cancellations
   - Capacity changes

2. **External Platform Updates (Webhooks):**
   - Kanzashi booking notifications
   - Status changes from external platforms

3. **Offline Sync Queue:**
   - Bookings created offline
   - Preliminary → Confirmed status updates

#### Implementation Details:

##### Supabase Realtime Subscription:
```typescript
// Subscribe to appointment changes
const subscription = supabase
  .from('appointments')
  .on('INSERT', handleNewAppointment)
  .on('UPDATE', handleAppointmentUpdate)
  .on('DELETE', handleAppointmentDelete)
  .subscribe();

// Subscribe to capacity changes
const capacitySubscription = supabase
  .from('staff_schedules')
  .on('*', handleCapacityChange)
  .subscribe();
```

##### Webhook Handler for Kanzashi:
```typescript
// POST /api/v1/webhooks/kanzashi
interface KanzashiWebhook {
  event: 'booking.created' | 'booking.updated' | 'booking.cancelled';
  data: {
    externalId: string;
    clientName: string;
    clientPhone: string;
    serviceNames: string[];
    startTime: string;
    duration: number;
    staffPreference?: string;
  };
}
```

#### Offline Sync Behavior:
1. **Offline Booking Creation:**
   - Stored locally with `status: "preliminary"`
   - Shows with dashed border on calendar
   - Queue for sync when online

2. **Sync Process:**
   - Validate capacity still available
   - Convert to `status: "confirmed"`
   - Handle conflicts (first-come-first-served)

---

### Feature 2.4: External Platform Integration (Kanzashi)
* **Feature Description & User Goal:** Seamlessly integrate bookings from external platforms through Kanzashi middleware.
* **Modality:** Backend service with iPad display
* **Priority:** MVP Must-Have

#### Integration Flow:
1. Salon configures Kanzashi credentials in Web Admin.
2. Kanzashi sends webhooks for booking events.
3. BeautyHub processes and displays with "External Platform" indicator.
4. Two-way sync maintains availability across platforms.

#### Manual Block Feature:
For platforms without real-time integration:
1. Staff taps "Quick Block for External Booking".
2. Enters time range and optional reference.
3. Creates unavailable block on calendar.

#### API Specifications:

##### POST /api/v1/external-bookings/block
**Request:**
```json
{
  "staffId": "uuid",
  "startTime": "2025-06-17T14:00:00",
  "duration": 60,
  "reference": "External Platform - Tanaka-sama",
  "source": "manual_external"
}
```

---

### Feature 2.5: Automated LINE Reminders
* **Feature Description & User Goal:** Automatically send appointment reminders via LINE to reduce no-shows.
* **Modality:** Backend service
* **Priority:** MVP Must-Have

#### Reminder Rules:
- Send 24 hours before appointment
- Only for bookings with LINE-enabled clients
- Include salon name, date, time, services
- Configurable template in Web Admin

#### Implementation:
```typescript
// Reminder job runs every 15 minutes
async function processReminders() {
  const appointments = await getUpcomingAppointments(24); // 24 hours
  
  for (const apt of appointments) {
    if (apt.client.lineId && !apt.reminderSent) {
      await sendLINEReminder(apt);
      await markReminderSent(apt.id);
    }
  }
}
```

---

### Feature 2.6: Online Booking Widget
* **Feature Description & User Goal:** Public-facing React web app for 24/7 client self-booking.
* **Modality:** Web (React app)
* **Priority:** MVP Must-Have

#### Widget Features:
1. **Multi-language:** Japanese/English toggle
2. **Responsive:** Mobile-first design
3. **Real-time availability:** Respects capacity limits
4. **Customizable:** Salon branding via Web Admin

#### Booking Flow:
1. Select services → Calculate duration
2. Choose date → Show available slots
3. Select staff (optional) → Filter by availability  
4. Enter details → Name, phone, email
5. Confirm → Create booking

#### API Endpoint:
##### GET /api/v1/public/availability/{salonId}
**Request:**
```json
{
  "date": "2025-06-17",
  "services": ["service1", "service2"],
  "staffId": "uuid" // optional
}
```

**Response:**
```json
{
  "availableSlots": [
    {
      "time": "10:00",
      "availableStaff": [
        { "id": "uuid", "name": "Tanaka Biyo" }
      ]
    }
  ]
}
```

---

## 3. Out of Scope for this Epic (MVP)
* Complex multi-staff bookings (e.g., colorist + stylist)
* Recurring appointments
* Waiting lists for full time slots
* SMS or email reminders (LINE only)
* Package/membership bookings
* Resource allocation (specific chairs/rooms)
* Complex pricing rules or deposits
* Client self-service modifications

## 4. Technical Considerations & Dependencies

### Frontend (React Native):
* **Calendar Component:** Custom-built with:
  - `react-native-gesture-handler` for drag-drop
  - `react-native-reanimated` for smooth animations
  - Virtual list for performance
* **Real-time:** Supabase Realtime client
* **Offline:** WatermelonDB for local storage

### Backend (NestJS):
* **Webhook processing:** Bull queue for reliability
* **Capacity calculations:** Redis cache for performance
* **Conflict detection:** Database transactions

### Performance Requirements:
* Calendar load: <2 seconds for day view
* Real-time updates: <2 second propagation
* Booking creation: <1 second response
* Capacity calculation: <100ms

### Data Schema Considerations:
* `appointments` table with capacity tracking
* `staff_schedules` with capacity configuration
* `booking_queue` for offline sync
* Indexes on time-based queries