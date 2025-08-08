# PRD: EPIC 6 - Staff Management & Performance

**Product:** BeautyHub (ビューティーハブ)
**Document Version:** 2.0 (Updated for React Native & Custom Roles)
**Date:** June 17, 2025
**Status:** Approved for Development
**Author:** Chief Product Officer (CPO)

---

## 0. Notes for Implementation
* **Technology Stack:** Web Admin portal uses **React/Next.js with TypeScript**. iPad app uses **React Native with TypeScript**.
* **Styling & Design System:** All UI components must adhere to the styles, colors, typography, and component principles defined in the **"BeautyHub MVP - Foundations v3.0"** document.
* **Language for Development:** All UI text, labels, and messages will be developed in **Japanese first**.
* **Modality:** Staff profile management and detailed configuration is **Browser (Admin Portal)**. The iPad app provides operational views and limited self-service editing.

## 1. Epic Overview

This epic defines comprehensive staff management capabilities including custom role creation with granular permissions, detailed staff profiles with schedule management, and advanced performance tracking. Salon owners create and manage staff profiles via the Web Admin portal, including capacity settings, working hours, and break schedules. The iPad app provides role-based access to team schedules, performance dashboards (manager only), and self-profile editing. Performance metrics track not just sales but also capacity utilization, client retention, and conversion rates.

---

## 2. Features within this Epic

### Feature 6.1: Custom Role & Permission Management (Web Admin)
* **Feature Description & User Goal:** Enable salon owners to create custom roles with granular permission control for different staff levels.
* **Modality:** Browser (Web Admin Portal)
* **Priority:** MVP Must-Have

#### Default Role Templates:
1. **Owner** - Full access to everything
2. **Manager** - Operational access + performance views
3. **Senior Stylist** - Standard stylist functions
4. **Junior Stylist** - Limited stylist functions
5. **Receptionist** - Front desk operations

#### Permission Matrix:
```typescript
interface Permission {
  function: string;
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
}

interface Role {
  id: string;
  name: string;
  description: string;
  isCustom: boolean;
  permissions: {
    calendar: Permission;
    appointments: Permission;
    customers: Permission;
    pos: Permission;
    products: Permission;
    services: Permission;
    staff: Permission;
    performance: Permission;
    reports: Permission;
    settings: Permission;
  };
}
```

#### Component Specification (`Screen: Role Management` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Header** | "Role Management" | |
| **Role List** | | |
| Default Roles | Owner, Manager, etc. | Non-deletable |
| Custom Roles | User-created roles | Editable/Deletable |
| Add Button | "+ Create New Role" | Opens modal |
| **Role Details Panel** | | |
| Role Name | Editable field | Required |
| Description | Text area | Optional |
| **Permission Matrix** | | |
| Function Column | Calendar, POS, etc. | |
| Checkboxes | Create/Read/Update/Delete | Per function |
| Select All | Toggle all permissions | Quick setup |
| **Save Button** | "Save Role" | Updates permissions |

#### API Specifications:

##### POST /api/v1/roles
**Request:**
```json
{
  "name": "Part-time Stylist",
  "description": "Weekend staff with limited access",
  "permissions": {
    "calendar": { "create": true, "read": true, "update": false, "delete": false },
    "appointments": { "create": true, "read": true, "update": true, "delete": false },
    "customers": { "create": true, "read": true, "update": true, "delete": false },
    "pos": { "create": true, "read": true, "update": false, "delete": false },
    "performance": { "create": false, "read": false, "update": false, "delete": false }
  }
}
```

---

### Feature 6.2: Comprehensive Staff Profile Management (Web Admin)
* **Feature Description & User Goal:** Create and manage detailed staff profiles including capacity, schedules, and specialties.
* **Modality:** Browser (Web Admin Portal)
* **Priority:** MVP Must-Have

#### Staff Profile Fields:
1. **Basic Information:**
   - Full Name, Email, Phone
   - Profile Photo
   - Employee ID
   - Role Assignment

2. **Operational Settings:**
   - Capacity (1-3 simultaneous clients)
   - Service Specialties (linked to catalog)
   - Working Hours (per day)
   - Break Times (multiple per day)

3. **Admin-Only Fields:**
   - Date Joined
   - Hourly Rate/Salary Type
   - Language Abilities
   - Certifications
   - Internal Notes

#### Component Specification (`Modal: Staff Profile` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Tab Navigation** | Basic, Schedule, Advanced | Organized sections |
| **Basic Tab** | | |
| Photo Upload | Profile picture | 2MB max |
| Input Fields | Name, Email, Phone | Required |
| Role Dropdown | Assigned role | Required |
| Capacity | "Simultaneous Clients" | 1-3 dropdown |
| **Schedule Tab** | | |
| Weekly Schedule | Mon-Sun grid | |
| - Work Hours | Start/End time per day | Multiple shifts |
| - Breaks | Add break periods | Multiple per day |
| Vacation Days | Date picker | Future dates |
| **Advanced Tab** | | |
| Service Specialties | Multi-select from catalog | Links to services |
| Employee ID | Custom identifier | Unique |
| Languages | Multi-select | JP, EN, etc. |
| Certifications | Text list | With expiry dates |
| Admin Notes | Private text area | Not visible to staff |

#### Schedule Configuration Example:
```typescript
interface StaffSchedule {
  staffId: string;
  regularHours: {
    monday: { 
      shifts: [{ start: "09:00", end: "18:00" }],
      breaks: [
        { start: "12:00", end: "13:00", type: "lunch" },
        { start: "15:00", end: "15:15", type: "short" }
      ]
    };
    // ... other days
  };
  vacationDays: Date[];
  capacity: number; // 1-3
}
```

---

### Feature 6.3: iPad Staff Access & Team View
* **Feature Description & User Goal:** Provide appropriate staff information access on iPad based on roles.
* **Modality:** iPad (React Native)
* **Priority:** MVP Must-Have

#### Staff Tab Features:
1. **Schedule View** - All staff can see team schedules
2. **Availability Grid** - Visual capacity/availability
3. **Profile Editing** - Own profile only
4. **Performance View** - Managers only

#### Component Specification (`Screen: Staff` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Header** | "Staff" | With date selector |
| **View Toggle** | Schedule \| Performance | Performance for managers only |
| **Schedule View** | | |
| Staff List | Profile pics + names | Shows who's working |
| Time Grid | Visual availability | Capacity indicators |
| - Working | Green blocks | Available capacity |
| - Break | Gray blocks | Not available |
| - At Capacity | Red blocks | Fully booked |
| **Own Profile Button** | "Edit My Profile" | Bottom right |

#### Component Specification (`Modal: Edit Own Profile` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Editable Fields** | | |
| Profile Photo | Change picture | Camera/gallery |
| Phone Number | Personal contact | |
| Emergency Contact | Name & number | |
| Languages | Spoken languages | |
| **Read-Only Fields** | | |
| Name | Display only | |
| Email | Display only | |
| Role | Display only | |
| Schedule | View own schedule | |

---

### Feature 6.4: Advanced Performance Tracking (Web Admin)
* **Feature Description & User Goal:** Track comprehensive performance metrics beyond basic sales.
* **Modality:** Browser (Web Admin Portal)
* **Priority:** MVP Must-Have

#### Enhanced Metrics:
1. **Capacity Utilization**
   - Booked slots / Available capacity
   - Peak vs off-peak performance

2. **Client Metrics**
   - Retention rate (% returning within 90 days)
   - Rebooking rate (% booking next appointment)
   - Average client value

3. **Sales Metrics**
   - Service revenue
   - Product sales conversion rate
   - Average ticket value

4. **Operational Metrics**
   - No-show rate
   - Service duration accuracy
   - Appointment modifications

#### Component Specification (`Screen: Staff Analytics` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Date Range** | Period selector | Daily/Weekly/Monthly/Custom |
| **Comparison** | "Compare to" | Previous period option |
| **Staff Filter** | All or individual | Multi-select |
| **Metrics Grid** | | |
| Capacity Utilization | 75% utilized | Bar chart per staff |
| Client Retention | 65% return rate | With trend arrows |
| Product Conversion | 40% buy products | Per staff comparison |
| No-Show Rate | 5% average | Lower is better |
| **Export Button** | "Download Report" | CSV/PDF options |

#### API Specifications:

##### GET /api/v1/analytics/staff-performance
**Request:**
```json
{
  "startDate": "2025-06-01",
  "endDate": "2025-06-17",
  "staffIds": ["uuid1", "uuid2"],
  "metrics": ["capacity", "retention", "conversion", "noshow"]
}
```

**Response:**
```json
{
  "period": "2025-06-01 to 2025-06-17",
  "staffMetrics": [
    {
      "staffId": "uuid1",
      "staffName": "Tanaka Biyo",
      "metrics": {
        "capacityUtilization": 0.75,
        "clientRetention": 0.65,
        "productConversion": 0.40,
        "noShowRate": 0.05,
        "totalServices": 87,
        "totalRevenue": 435000,
        "uniqueClients": 45,
        "rebookingRate": 0.70
      }
    }
  ],
  "teamAverages": {
    "capacityUtilization": 0.68,
    "clientRetention": 0.62
  }
}
```

---

### Feature 6.5: iPad Performance Dashboard (Manager View)
* **Feature Description & User Goal:** Provide managers with team performance visibility on iPad.
* **Modality:** iPad (React Native)
* **Priority:** MVP Must-Have

#### Manager Dashboard Features:
- Team totals with comparison to targets
- Individual staff rankings
- Daily/weekly/monthly views
- Visual performance indicators

#### Component Specification (`Screen: Team Performance` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Access Control** | Role check | Manager+ only |
| **Period Toggle** | Today \| Week \| Month | Default: Today |
| **Team Summary** | | |
| Total Revenue | "¥435,000" | vs target if set |
| Services | "87 completed" | Count |
| Products Sold | "32 items" | Count |
| **Staff Ranking** | | |
| Top Performer | Name + metrics | By revenue |
| Staff List | Sorted by performance | Visual bars |
| **Comparison** | | |
| vs Yesterday | "+15%" | Growth indicator |
| vs Target | "92% of goal" | If targets set |

---

## 3. Out of Scope for this Epic (MVP)
* Payroll calculation or integration
* Automated scheduling or shift optimization
* Staff-to-staff messaging or communication
* Performance-based notifications or alerts
* Certification expiry tracking and reminders
* Multi-location staff management (schema ready but not implemented)
* Commission calculation based on performance
* Staff mobile app or self-service portal
* Integration with government reporting systems
* Biometric time tracking

## 4. Technical Considerations & Dependencies

### Database Schema:
```sql
-- Roles with flexible permissions
CREATE TABLE roles (
  id UUID PRIMARY KEY,
  salon_id UUID,
  name VARCHAR(100),
  permissions JSONB, -- Full permission matrix
  is_system BOOLEAN DEFAULT false
);

-- Extended staff profiles
CREATE TABLE staff_profiles (
  user_id UUID PRIMARY KEY,
  role_id UUID REFERENCES roles(id),
  capacity INTEGER DEFAULT 1,
  employee_id VARCHAR(50),
  date_joined DATE,
  languages TEXT[],
  certifications JSONB,
  admin_notes TEXT,
  -- Multi-location ready
  primary_location_id UUID,
  allowed_locations UUID[]
);

-- Staff schedules
CREATE TABLE staff_schedules (
  id UUID PRIMARY KEY,
  staff_id UUID,
  effective_date DATE,
  schedule_data JSONB, -- Complex schedule with breaks
  is_recurring BOOLEAN DEFAULT true
);

-- Performance metrics (materialized view)
CREATE MATERIALIZED VIEW staff_performance AS
SELECT 
  staff_id,
  date_trunc('day', created_at) as date,
  COUNT(DISTINCT client_id) as unique_clients,
  SUM(CASE WHEN type = 'service' THEN 1 ELSE 0 END) as services_count,
  -- ... other calculations
FROM appointments
GROUP BY staff_id, date_trunc('day', created_at);
```

### Performance Requirements:
* Role permission check: <50ms
* Staff schedule load: <500ms
* Performance metrics calculation: <2 seconds
* Real-time capacity updates: <1 second

### Security Considerations:
* Role-based access control at API level
* Audit logging for permission changes
* Staff can only edit own limited fields
* Performance data access restricted by role