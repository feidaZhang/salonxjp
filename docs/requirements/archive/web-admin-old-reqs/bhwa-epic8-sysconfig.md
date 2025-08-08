# PRD: EPIC 8 - System Configuration & Business Setup

**Product:** BeautyHub (ビューティーハブ) - Web Admin Portal
**Document Version:** 1.0
**Date:** June 17, 2025
**Status:** Approved for Development
**Author:** Chief Product Officer (CPO)

---

## 0. Notes for Implementation
* **Technology Stack:** Built using **React/Next.js with TypeScript**. Use Shadcn UI as the primary component library with Tailwind CSS.
* **Styling & Design System:** All UI components must adhere to the BeautyHub design system with adaptations for desktop-first Web Admin.
* **Language for Development:** All UI text, labels, and messages will be developed in **Japanese first**.
* **Modality:** This epic is exclusively for the **Web Admin Portal (Desktop)** accessed by salon owners/admins only.
* **Access Control:** All features require admin authentication and are private to the business owner.

## 1. Epic Overview

This epic establishes the foundational configuration system for BeautyHub salons. It enables salon owners to set up and manage their business profile, operational parameters, system preferences, and templates that power the iPad app's functionality. This includes business information, tax settings, operational hours, booking policies, notification templates, and general system preferences. All settings configured here directly impact how the iPad app operates and how customers interact with the salon.

---

## 2. Features within this Epic

### Feature 8.1: Business Profile & Information Management
* **Feature Description & User Goal:** Enable salon owners to manage their complete business profile including legal information, branding, and contact details.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Business Profile Components:
1. **Basic Information**
   - Salon name (Japanese)
   - Business registration number (事業者登録番号)
   - Tax ID
   - Founded date
   - Owner information

2. **Contact & Location**
   - Multiple phone numbers (main, booking, emergency)
   - Email addresses (public, admin, support)
   - Physical address with map integration
   - Social media links

3. **Branding**
   - Logo upload (multiple sizes)
   - Brand colors (override defaults)
   - Tagline/description
   - Photo gallery

#### Component Specification (`Screen: Business Profile` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Page Header** | "Business Profile" | Breadcrumb: Settings > Business Profile |
| **Save Status** | Auto-save indicator | "Saved" / "Saving..." / "Error" |
| **Tab Navigation** | Basic Info \| Contact \| Branding \| Legal | Organized sections |
| **Basic Info Tab** | | |
| Input | "Salon Name (Japanese)" | Required, e.g., "美容室ルミエール" |
| Input | "Salon Name (English)" | Optional, e.g., "Salon Lumière" |
| Input | "Tagline" | Optional, 100 chars max |
| DatePicker | "Founded Date" | For about us/history |
| **Contact Tab** | | |
| Input | "Main Phone" | Required, format validation |
| Input | "Booking Phone" | Optional |
| Input | "Public Email" | Required |
| Input | "Website URL" | Optional |
| **Address Section** | | |
| Input | "Postal Code" | Auto-fills city/prefecture |
| Select | "Prefecture" | Dropdown list |
| Input | "City" | Required |
| TextArea | "Street Address" | Building name, floor |
| Map | Google Maps embed | Pin location |
| **Branding Tab** | | |
| FileUpload | "Logo (Square)" | 512x512px recommended |
| FileUpload | "Logo (Wide)" | For receipts/emails |
| ColorPicker | "Primary Color" | Override system default |
| Gallery | "Salon Photos" | Drag to reorder |
| **Legal Tab** | | |
| Input | "Business Registration #" | T + 13 digits |
| Input | "Representative Name" | Legal representative |
| TextArea | "Terms of Service" | For booking widget |
| TextArea | "Privacy Policy" | Required for compliance |

#### Multi-Location Preparation:
```typescript
interface BusinessProfile {
  id: string;
  parentCompanyId?: string; // For future multi-location
  locationType: 'single' | 'headquarters' | 'branch';
  // ... other fields
}
```

---

### Feature 8.2: Operational Hours & Calendar Settings
* **Feature Description & User Goal:** Configure business hours, holidays, and special schedules that determine appointment availability.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Configuration Options:
1. **Regular Business Hours**
   - Day-by-day configuration
   - Multiple time slots per day
   - Seasonal variations

2. **Holidays & Special Days**
   - National holidays
   - Custom holidays
   - Special hours days

3. **Booking Calendar Rules**
   - First/last appointment times
   - Buffer times between appointments
   - Time slot intervals (15-min default)

#### Component Specification (`Screen: Operational Hours` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Regular Hours Section** | | |
| Weekly Grid | Mon-Sun rows | Visual schedule editor |
| - Day Toggle | "Open/Closed" | Per day |
| - Time Slots | "Add hours" | Multiple per day |
| - Copy Button | "Copy to other days" | Efficiency tool |
| Example | Monday: 10:00-20:00 | With lunch break option |
| **Holidays Section** | | |
| Calendar View | Year view | Click dates to toggle |
| Holiday Types | Regular/Special Hours/Closed | Color coded |
| Import Button | "Import Japan Holidays" | 2025-2026 holidays |
| Custom Holiday | "+ Add Special Day" | Name, date, hours |
| **Calendar Rules** | | |
| Time Pickers | "First appointment" | e.g., 10:00 |
| Time Pickers | "Last appointment" | e.g., 19:00 |
| Number Input | "Buffer time (min)" | Between appointments |
| Select | "Time slot interval" | 15/30/60 minutes |
| **Capacity Rules** | | |
| Toggle | "Reduce capacity during:" | Special rules |
| - Lunch hours | 12:00-13:00 | 50% capacity |
| - Last hour | 19:00-20:00 | No new clients |

---

### Feature 8.3: Tax & Financial Configuration
* **Feature Description & User Goal:** Set up tax rates, receipt formats, and financial parameters for compliant operations.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Tax Configuration:
1. **Tax Settings**
   - Consumption tax rate (10%)
   - Reduced rate items (8%)
   - Tax calculation method

2. **Receipt Configuration**
   - Sequential numbering format
   - Required fields
   - Footer messages

3. **Financial Periods**
   - Fiscal year settings
   - Reporting periods

#### Component Specification (`Screen: Tax & Financial Settings` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Tax Configuration** | | |
| Display | "Standard Rate" | 10% (locked for Japan) |
| Info Box | Consumption tax rules | Educational content |
| **Receipt Settings** | | |
| Input | "Receipt Prefix" | e.g., "BH-" |
| Select | "Number Format" | YYYY-MM-DD-0001 |
| Input | "Starting Number" | For new salons |
| Preview | Receipt preview | Live update |
| TextArea | "Receipt Footer" | Thank you message |
| Toggle | "Print logo on receipts" | If uploaded |
| **Fiscal Settings** | | |
| Select | "Fiscal Year Start" | April (Japan standard) |
| Select | "Reporting Currency" | JPY only for MVP |

---

### Feature 8.4: Booking Policies & Rules
* **Feature Description & User Goal:** Define policies that govern how appointments can be booked, modified, and cancelled.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Policy Areas:
1. **Online Booking Rules**
   - Advance booking window
   - Minimum lead time
   - Maximum bookings per client

2. **Cancellation Policies**
   - Cancellation window
   - No-show handling
   - Penalty rules

3. **Service-Specific Rules**
   - Chemical service disclaimers
   - Age restrictions
   - Consultation requirements

#### Component Specification (`Screen: Booking Policies` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Online Booking Rules** | | |
| Number Input | "Book up to X days ahead" | Default: 30 |
| Number Input | "Minimum hours notice" | Default: 4 |
| Toggle | "Require phone verification" | For new clients |
| Toggle | "Allow multi-service booking" | Widget capability |
| **Cancellation Policy** | | |
| Number Input | "Free cancellation window" | Hours before appt |
| TextArea | "Cancellation policy text" | Shows to clients |
| Select | "No-show action" | Flag/Block/None |
| **Service Rules** | | |
| Multi-Select | "Consultation required for:" | Service list |
| Age Rules | Chemical services | Min age: 16 |
| TextArea | "Service disclaimers" | Legal text |
| **Display Preview** | | |
| Widget Preview | "How clients see it" | Live preview |

---

### Feature 8.5: Notification Templates
* **Feature Description & User Goal:** Create and manage message templates for automated client communications.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Template Types:
1. **Appointment Reminders**
   - 24-hour reminder
   - Day-of reminder
   - Custom timing

2. **Confirmation Messages**
   - Booking confirmation
   - Cancellation confirmation
   - Rescheduling confirmation

3. **Marketing Templates**
   - Birthday greetings
   - Follow-up messages
   - Promotional announcements

#### Component Specification (`Screen: Notification Templates` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Template List** | | |
| Grid View | Template cards | Category filtered |
| Template Card | Name, type, channel | Edit/Duplicate/Delete |
| Add Button | "+ New Template" | Opens editor |
| **Template Editor** | | |
| Input | "Template Name" | Internal reference |
| Select | "Template Type" | Reminder/Confirm/Marketing |
| Select | "Channel" | LINE/Email/Both |
| Select | "Trigger" | When to send |
| Rich Editor | Message content | With variables |
| **Variables Panel** | | |
| Variable List | {{client_name}}, etc. | Click to insert |
| Preview | "Preview with data" | Sample render |
| **LINE Specific** | | |
| Char Counter | "450/500 characters" | LINE limits |
| Emoji Picker | Popular emoji | One-click insert |
| **Scheduling** | | |
| Time Picker | "Send at" | For reminders |
| Timezone | "Client timezone" | Auto-detect |

#### Default Templates:
```
Subject: Appointment Reminder - {{salon_name}}

Hello {{client_name}}-sama,

This is a reminder for your appointment:
📅 Date: {{appointment_date}}
⏰ Time: {{appointment_time}}
✂️ Service: {{service_names}}
👤 Staff: {{staff_name}}

We look forward to seeing you!

{{salon_name}}
{{salon_phone}}
```

---

### Feature 8.6: System Preferences & Advanced Settings
* **Feature Description & User Goal:** Configure system-wide preferences and advanced operational settings.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Preference Categories:
1. **Display Preferences**
   - Date/time formats
   - Currency display
   - Language settings

2. **Operational Preferences**
   - Default service duration
   - Appointment colors
   - Confirmation requirements

3. **Data Management**
   - Backup frequency
   - Data retention rules
   - Export settings

#### Component Specification (`Screen: System Preferences` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Display Settings** | | |
| Select | "Date Format" | DD/MM/YYYY options |
| Select | "Time Format" | 24h vs 12h |
| Select | "Week Start" | Sunday/Monday |
| Toggle | "Show capacity numbers" | On calendar |
| **Default Values** | | |
| Number | "Default service duration" | 60 minutes |
| Select | "Default view" | Day/Week/Month |
| Color Pickers | "Appointment colors" | By source |
| **Data Settings** | | |
| Select | "Auto-backup" | Daily/Weekly |
| Info Box | "Data retention policy" | 7 years financial... |
| Button | "Export all data" | Compliance tool |
| **Advanced** | | |
| Toggle | "Maintenance mode" | Disable iPad access |
| Input | "Support PIN" | For remote help |
| Button | "Reset tutorials" | Help onboarding |

---

## 3. Out of Scope for this Epic (MVP)
* Multi-language UI for Web Admin (Japanese only)
* Custom CSS/theme builder
* API access configuration for third parties
* Automated business registration verification
* Multi-currency support
* Custom fiscal year periods
* Advanced tax rules (beyond standard 10%)
* Franchise/chain management features
* White-labeling options

## 4. Technical Considerations & Dependencies

### State Management:
```typescript
interface SystemConfig {
  businessProfile: BusinessProfile;
  operationalHours: OperationalSchedule;
  taxSettings: TaxConfiguration;
  bookingPolicies: BookingRules;
  notificationTemplates: Template[];
  systemPreferences: Preferences;
  lastModified: Date;
  modifiedBy: string;
}
```

### API Endpoints:
- `GET/PUT /api/v1/admin/config/{section}`
- `POST /api/v1/admin/config/validate`
- `GET /api/v1/admin/config/defaults`
- `POST /api/v1/admin/config/reset`

### Validation Requirements:
- Business registration number format
- Tax ID validity
- Required fields for compliance
- Template variable validation

### Performance:
- Configuration cached on iPad
- Change propagation <5 seconds
- Auto-save debounced 2 seconds

### Security:
- Admin-only endpoints
- Configuration change audit log
- Encrypted sensitive data
- CSRF protection

### Multi-tenant Preparation:
- Tenant ID in all tables
- Configuration inheritance model
- Franchise defaults system