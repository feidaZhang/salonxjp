# PRD: EPIC 4 - Retail Inventory & Service Catalog Management

**Product:** BeautyHub (ビューティーハブ)
**Document Version:** 2.0 (Updated for React Native & Multi-location Schema)
**Date:** June 17, 2025
**Status:** Approved for Development
**Author:** Chief Product Officer (CPO)

---

## 0. Notes for Implementation
* **Technology Stack:** Web Admin portal uses **React/Next.js with TypeScript**. iPad app uses **React Native with TypeScript** for read-only catalog access.
* **Styling & Design System:** All UI components must adhere to the styles, colors, typography, and component principles defined in the **"BeautyHub MVP - Foundations v3.0"** document.
* **Language for Development:** All UI text, labels, and messages will be developed in **Japanese first**.
* **Modality:** Service and product management is **Browser (Admin Portal)** only. The iPad app has **read-only** catalog viewing for reference during bookings and sales.

## 1. Epic Overview

This epic provides salon owners and administrators with comprehensive tools to manage their service offerings and retail product inventory via the Web Admin portal. Services are configured with durations (in 15-minute intervals), staff assignments, and capacity consumption rules that integrate with the booking system. Products include inventory tracking with real-time stock updates across all devices. The iPad app provides read-only access to these catalogs for operational reference during bookings and sales.

---

## 2. Features within this Epic

### Feature 4.1: Service Catalog Management (Web Admin)
* **Feature Description & User Goal:** Enable salon admins to define and manage all services with duration, pricing, staff assignments, and capacity consumption rules.
* **Modality:** Browser (Web Admin Portal)
* **Priority:** MVP Must-Have

#### Service Configuration Requirements:
1. **Duration:** Must be in 15-minute increments
2. **Staff Assignment:** Which staff can perform the service
3. **Capacity Consumption:** How many capacity slots used per staff
4. **Pricing:** Locked at booking time

#### Detailed User Flow:
1. Admin logs into Web Admin portal.
2. Navigates to "Services" section.
3. Views `Screen: Service List` with all services.
4. **To Add:** Clicks "+ Add New Service".
5. **To Edit:** Clicks edit icon on service row.
6. In `Modal: Add/Edit Service`:
   - Enters service name (required)
   - Selects duration (dropdown: 15, 30, 45, 60... minutes)
   - Sets price (required)
   - Enters category (free-form text)
   - Assigns staff members who can perform
   - Sets capacity consumption per staff
   - Toggles active/inactive status
7. Saves service.
8. Service immediately available on iPad for bookings.

#### Component Specification (`Modal: Add/Edit Service` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Basic Information** | | |
| InputField | "Service Name" | Required, e.g., "Women's Haircut" |
| Dropdown | "Duration" | 15, 30, 45, 60, 75, 90, 105, 120... |
| InputField | "Price (¥)" | Required, number only |
| InputField | "Category" | Free-form, auto-complete from existing |
| TextArea | "Description" | Optional, shows in booking widget |
| **Staff Configuration** | | |
| MultiSelect | "Available Staff" | Checkboxes for each staff member |
| **Capacity Rules** | "Capacity Consumption per Staff:" | |
| - Per Staff Row | [Staff Name]: [Dropdown 1-3] | Default: 1 |
| Example | "Tanaka Biyo: 2 capacity slots" | For complex services |
| **Status** | | |
| Toggle | "Service is Active" | Default: ON |
| **Footer** | | |
| Cancel | "Cancel" | |
| Save | "Save Service" | Validation required |

#### API Specifications:

##### POST /api/v1/services
**Request:**
```json
{
  "name": "Premium Hair Color",
  "duration": 90,
  "price": 12000,
  "category": "Color Services",
  "description": "Full color service with treatment",
  "isActive": true,
  "staffAssignments": [
    {
      "staffId": "uuid1",
      "canPerform": true,
      "capacityConsumption": 2
    },
    {
      "staffId": "uuid2", 
      "canPerform": true,
      "capacityConsumption": 1
    }
  ],
  "locationId": "uuid" // For future multi-location
}
```

**Response:**
```json
{
  "id": "uuid",
  "createdAt": "2025-06-17T10:00:00Z",
  "priceHistory": [
    {
      "price": 12000,
      "effectiveFrom": "2025-06-17T10:00:00Z"
    }
  ]
}
```

##### GET /api/v1/services/staff-availability
**Request:**
```json
{
  "serviceId": "uuid",
  "date": "2025-06-17",
  "timeSlot": "10:00"
}
```

**Response:**
```json
{
  "availableStaff": [
    {
      "staffId": "uuid1",
      "staffName": "Tanaka Biyo",
      "capacityRequired": 2,
      "capacityAvailable": 3,
      "canAccommodate": true
    }
  ]
}
```

---

### Feature 4.2: Retail Product Catalog Management (Web Admin)
* **Feature Description & User Goal:** Manage retail products with comprehensive inventory tracking and multi-location support schema.
* **Modality:** Browser (Web Admin Portal)  
* **Priority:** MVP Must-Have

#### Product Management Capabilities:
1. **SKU Management:** Manual entry with format validation
2. **Stock Tracking:** Real-time updates across devices
3. **Low Stock Alerts:** Configurable thresholds
4. **Multi-location Ready:** Schema supports future expansion

#### SKU Format Requirements:
- Format: `BRAND-CATEGORY-VARIANT-SIZE`
- Example: `LORE-SHMP-MOIS-250ML`
- Alphanumeric, hyphens allowed
- 8-20 characters
- Unique per location

#### Component Specification (`Modal: Add/Edit Product` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Product Information** | | |
| InputField | "Product Name" | Required |
| InputField | "Brand" | Optional, auto-complete |
| InputField | "Category" | Free-form, auto-complete |
| TextArea | "Description" | Optional |
| InputField | "Retail Price (¥)" | Required |
| InputField | "Cost Price (¥)" | Optional, for margin tracking |
| InputField | "SKU" | Format: XXXX-XXXX-XXXX |
| InputField | "Barcode" | For future scanning |
| **Inventory Settings** | | |
| InputField | "Initial Stock" | New products only |
| InputField | "Low Stock Alert" | Default: 5 units |
| InputField | "Reorder Point" | For future automation |
| **Product Image** | | |
| FileUpload | "Product Image" | 2MB max, square preferred |
| Preview | Shows uploaded image | With delete option |
| **Status** | | |
| Toggle | "Available for Sale" | Default: ON |
| **Location** | "(Single location for MVP)" | Hidden field |

#### Stock Management Features:
1. **Automatic Decrements:** POS sales update instantly
2. **Manual Adjustments:** Admin-only via Web Admin
3. **Audit Trail:** All changes logged with user/timestamp

---

### Feature 4.3: Stock Adjustment & Tracking (Web Admin)
* **Feature Description & User Goal:** Provide controlled stock management with comprehensive audit trail.
* **Modality:** Browser (Web Admin Portal)
* **Priority:** MVP Must-Have

#### Adjustment Types:
- New Stock Received
- Customer Return
- Damage/Spoilage  
- Inventory Count Correction
- Transfer (future: between locations)

#### Component Specification (`Modal: Adjust Stock` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Current Status** | | |
| Display | "Product: [Name]" | Read-only |
| Display | "Current Stock: [Qty]" | Read-only |
| Display | "Location: [Name]" | For future |
| **Adjustment Details** | | |
| Dropdown | "Adjustment Type" | Required |
| InputField | "Quantity Change" | +/- number |
| Display | "New Stock: [Calculated]" | Real-time update |
| TextArea | "Reason/Notes" | Required |
| **Reference** | | |
| InputField | "Invoice/Reference #" | Optional |
| DatePicker | "Adjustment Date" | Defaults to today |

#### API Specifications:

##### POST /api/v1/inventory/adjustments
**Request:**
```json
{
  "productId": "uuid",
  "locationId": "uuid",
  "adjustmentType": "new_stock",
  "quantityChange": 20,
  "reason": "Shipment received - INV-2025-001",
  "reference": "INV-2025-001",
  "adjustmentDate": "2025-06-17"
}
```

**Response:**
```json
{
  "id": "uuid",
  "previousQuantity": 15,
  "newQuantity": 35,
  "adjustedBy": "admin@salon.com",
  "adjustedAt": "2025-06-17T10:30:00Z"
}
```

---

### Feature 4.4: iPad Catalog Viewing (Read-Only)
* **Feature Description & User Goal:** Provide quick reference access to services and products on iPad during operations.
* **Modality:** iPad (React Native)
* **Priority:** MVP Must-Have

#### Offline Capabilities:
- Full catalog cached daily
- Manual sync option
- Offline indicator when using cached data
- Prices remain static when offline

#### Component Specification (`Screen: Catalog Lookup` - iPad):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Header** | "Service & Product Catalog" | With sync status |
| **Sync Indicator** | "Last synced: [time ago]" | Tap to manual sync |
| **Tab Navigation** | "Services" \| "Products" | Segmented control |
| **Search Bar** | "Search..." | Filters current tab |
| **Service List View** | | |
| Service Card | Name, Duration, Price | Grouped by category |
| - Staff Icons | Shows assigned staff | Visual indicators |
| - Capacity | "Uses 2 slots" | If >1 |
| **Product List View** | | |
| Product Card | Image, Name, Price | Stock level badge |
| - Stock Badge | "In Stock" / "Low" / "Out" | Color coded |
| - SKU | Shows below name | Searchable |
| **Offline Banner** | "Using offline data" | When applicable |

#### Cache Implementation:
```typescript
interface CatalogCache {
  services: Service[];
  products: Product[];
  lastSynced: Date;
  version: string;
}

// Daily sync job
const syncCatalog = async () => {
  const latestCatalog = await api.getCatalog();
  await AsyncStorage.setItem('catalog', JSON.stringify({
    ...latestCatalog,
    lastSynced: new Date(),
    version: latestCatalog.version
  }));
};
```

---

### Feature 4.5: Real-time Stock Updates
* **Feature Description & User Goal:** Ensure stock levels update instantly across all devices when sales occur.
* **Modality:** Backend service with iPad/Browser display
* **Priority:** MVP Must-Have

#### Update Flow:
1. **POS Sale Completed:** Stock decremented
2. **Webhook Triggered:** Notifies all clients
3. **Real-time Update:** Via Supabase subscription
4. **UI Updates:** Stock badges refresh

#### Low Stock Warnings:
- Visual indicator when below threshold
- Warning during POS checkout
- Dashboard alerts for admin

#### Implementation:
```typescript
// Supabase real-time subscription
const stockSubscription = supabase
  .from('products')
  .on('UPDATE', (payload) => {
    if (payload.new.currentStock <= payload.new.lowStockThreshold) {
      showLowStockWarning(payload.new);
    }
    updateLocalCache(payload.new);
  })
  .subscribe();
```

---

## 3. Out of Scope for this Epic (MVP)
* Barcode scanning functionality (manual entry only)
* Product variants (sizes, colors)
* Service packages or bundles
* Automated reordering
* Supplier management
* Complex pricing rules (member discounts, time-based)
* Service dependencies or prerequisites
* Inventory forecasting
* Multi-location stock transfers
* Product expiration tracking
* Commission calculations for services

## 4. Technical Considerations & Dependencies

### Database Schema (Multi-location Ready):
```sql
-- Services table
CREATE TABLE services (
  id UUID PRIMARY KEY,
  salon_id UUID NOT NULL,
  location_id UUID, -- For future
  name VARCHAR(255) NOT NULL,
  duration INTEGER NOT NULL, -- Minutes
  price DECIMAL(10,2) NOT NULL,
  category VARCHAR(100),
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

-- Staff service assignments
CREATE TABLE staff_services (
  staff_id UUID,
  service_id UUID,
  capacity_consumption INTEGER DEFAULT 1,
  can_perform BOOLEAN DEFAULT true,
  PRIMARY KEY (staff_id, service_id)
);

-- Products table  
CREATE TABLE products (
  id UUID PRIMARY KEY,
  salon_id UUID NOT NULL,
  location_id UUID, -- For future
  name VARCHAR(255) NOT NULL,
  sku VARCHAR(50) UNIQUE,
  barcode VARCHAR(100),
  -- ... other fields
);

-- Inventory per location
CREATE TABLE inventory (
  product_id UUID,
  location_id UUID,
  current_stock INTEGER DEFAULT 0,
  low_stock_threshold INTEGER DEFAULT 5,
  PRIMARY KEY (product_id, location_id)
);
```

### Performance Requirements:
* Catalog sync: <30 seconds for full catalog
* Search response: <200ms (local cache)
* Stock update propagation: <1 second
* Price history lookup: <500ms

### Offline Considerations:
* Maximum 10,000 products cached
* Maximum 500 services cached
* Daily automatic sync at 3 AM
* Manual sync available anytime

### Integration Points:
* **Booking System:** Service duration/capacity rules
* **POS System:** Real-time stock decrements
* **Reporting:** Inventory valuation, service utilization