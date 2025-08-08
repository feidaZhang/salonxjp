# Client Detail Tabs

Digital Karute-style client profile tabs for comprehensive customer management.

## OverviewTab

Main client information display following Japanese salon Digital Karute practices.

### Usage

```typescript
import { OverviewTab, ClientProfile } from './tabs'

// Example client profile data
const clientProfile: ClientProfile = {
  client: {
    id: '123',
    name: '佐藤 花子',
    nameKana: 'Sato Hanako',
    phone: '09012345678',
    email: 'hanako.sato@email.com',
    createdAt: new Date('2023-06-15'),
    // ... other BusinessClient properties
  },
  stats: {
    totalVisits: 12,
    totalSpent: 156000,
    averagePerVisit: 13000,
    daysSinceLastVisit: 36
  },
  preferences: {
    hairType: ['Fine', 'Straight', 'Color-treated'],
    preferredStylist: '田中 美容',
    allergies: [], // Empty array shows "None Known"
    specialNotes: 'カラーリング時はアレルギーテスト実施'
  }
}

<OverviewTab profile={clientProfile} />
```

### Features

- **Client Information Card**: Basic details with Japanese formatting
- **Quick Stats Card**: Visit metrics with orange accent colors
- **Preferences & Allergies**: Hair info, preferences, and notes
- **Cultural Compliance**: 100% Japanese business terminology
- **Tablet Optimized**: Large touch targets and readable text

### Cultural Compliance

- Uses `お客様` for all customer references
- Japanese date formatting (`YYYY年MM月DD日`)
- Polite business terminology throughout
- Professional honorifics and keigo usage

### Design System

- Orange accent color (`#FF6F00`) for statistics
- Clean card-based layout with proper spacing
- Japanese text rendering with appropriate fonts
- Responsive design for iPad landscape/portrait

## ServiceHistoryTab

Comprehensive service history timeline displaying past appointments and services.

### Usage

```typescript
import { ServiceHistoryTab } from './tabs'

<ServiceHistoryTab 
  clientId="client-123"
  onLoadMore={() => {
    // Handle pagination for extensive service histories
  }}
/>
```

### Features

- **Timeline Display**: Vertical timeline with appointment cards in chronological order
- **Service Details**: Complete service breakdown with individual pricing and durations
- **Stylist Information**: Staff member details with professional formatting
- **Service Categorization**: Color-coded service chips (カット, カラー, パーマ, トリートメント)
- **Notes & Feedback**: Appointment notes and service feedback display
- **Pagination Support**: Efficient loading for clients with 50+ visits
- **Performance Optimized**: FlatList with lazy loading and caching

### Data Structure

```typescript
interface ServiceHistoryItem {
  id: string
  appointmentId: string
  date: Date
  services: Array<{
    id: string
    name: string        // Service name in Japanese (e.g., "カット")
    category: string    // Service category for chip coloring
    price: number       // Price in yen
    duration: number    // Duration in minutes
  }>
  staffName: string     // Stylist name (e.g., "田中 美容師")
  totalAmount: number   // Total appointment cost
  notes?: string        // Service notes and comments
  rating?: number       // Optional service rating
  feedback?: string     // Optional client feedback
}
```

### Cultural Compliance

- All pricing displays with `税込` (tax included) formatting
- Japanese date formatting (`YYYY年MM月DD日`)
- Service names in Japanese terminology
- Professional stylist title formatting (`スタイリスト: [Name]`)
- Polite error messages in keigo

### Service Categories & Colors

- **カット (Cut)**: Light blue background (`#E3F2FD`)
- **カラー (Color)**: Light pink background (`#FCE4EC`) 
- **パーマ (Perm)**: Light purple background (`#F3E5F5`)
- **トリートメント (Treatment)**: Light green background (`#E8F5E8`)
- **その他 (Other)**: Light orange background (`#FFF3E0`)

### Performance Optimizations

- FlatList with `removeClippedSubviews` for memory efficiency
- Optimized rendering with `getItemLayout` for smooth scrolling
- Progressive loading with pagination support
- Image lazy loading for service photos
- Efficient re-rendering with React.memo patterns