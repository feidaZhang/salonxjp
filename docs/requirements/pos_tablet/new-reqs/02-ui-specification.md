# SalonX UI Design Specification
## Fluent UI + Material Design Hybrid System

---

## Design Philosophy

### Core Principles
1. **Information Density**: High density with clear hierarchy
2. **Touch-First**: Optimized for tablet interaction
3. **Cultural Sensitivity**: Japanese aesthetic preferences
4. **Professional Feel**: Business software, not consumer app
5. **Accessibility**: WCAG 2.1 AA compliance

### Design System Foundation
We combine the best of both worlds:
- **Fluent UI**: Depth, motion, and light
- **Material Design**: Component structure and interactions
- **Custom Elements**: Japanese-specific patterns

---

## Layout System

### Grid Structure
```
12-column grid system
- Gutter: 16px (compact) / 24px (regular)
- Margin: 24px (all sides)
- Max content width: 1440px
```

### Responsive Breakpoints
| Breakpoint | Width | Columns | Use Case |
|------------|-------|---------|----------|
| Compact | < 768px | 4 | Minimal/Portrait |
| Regular | 768-1024px | 8 | Standard iPad |
| Large | > 1024px | 12 | iPad Pro |

### Safe Areas
- **Top**: 24px (status bar clearance)
- **Bottom**: 34px (gesture area)
- **Sides**: 24px minimum padding

---

## Navigation Pattern

### Collapsible Sidebar
**Collapsed State (80px width)**
```
┌──────┐
│  🏠  │  Dashboard
├──────┤
│  📅  │  Calendar
├──────┤
│  👥  │  Customers
├──────┤
│  💳  │  POS
├──────┤
│  👤  │  Staff
├──────┤
│  ⚙️  │  Settings
└──────┘
```

**Expanded State (280px width)**
```
┌────────────────────┐
│  🏠 ダッシュボード    │
├────────────────────┤
│  📅 カレンダー       │
├────────────────────┤
│  👥 顧客管理         │
├────────────────────┤
│  💳 レジ            │
├────────────────────┤
│  👤 スタッフ         │
├────────────────────┤
│  ⚙️ 設定            │
├────────────────────┤
│                    │
│  [User Profile]    │
│  田中 美容          │
│  オーナー           │
│  ログアウト         │
└────────────────────┘
```

### Animation Specifications
- **Duration**: 200ms
- **Easing**: cubic-bezier(0.4, 0.0, 0.2, 1)
- **Properties**: width, opacity, transform
- **Stagger**: 50ms between menu items

---

## Color System

### Brand Colors
```scss
$primary: #FF8C00;        // SalonX Orange
$primary-light: #FFA726;  // Hover state
$primary-dark: #E65100;   // Active state
```

### Semantic Colors
```scss
// Status
$success: #4CAF50;        // Confirmed, Complete
$warning: #FF9800;        // Pending, Attention
$error: #F44336;          // Error, Cancelled
$info: #2196F3;           // Information

// Appointment Types
$appointment-cut: #4A90E2;      // Blue
$appointment-color: #E91E63;    // Pink
$appointment-treatment: #4CAF50; // Green
$appointment-perm: #9C27B0;     // Purple
$appointment-other: #607D8B;    // Grey

// Neutral Palette
$grey-50: #FAFAFA;
$grey-100: #F5F5F5;
$grey-200: #EEEEEE;
$grey-300: #E0E0E0;
$grey-400: #BDBDBD;
$grey-500: #9E9E9E;
$grey-600: #757575;
$grey-700: #616161;
$grey-800: #424242;
$grey-900: #212121;
```

### Dark Mode
```scss
// Automatic based on system preference
@media (prefers-color-scheme: dark) {
  $background: #121212;
  $surface: #1E1E1E;
  $on-surface: #FFFFFF;
  $divider: rgba(255, 255, 255, 0.12);
}
```

---

## Typography

### Font Stack
```css
font-family: -apple-system, 'Hiragino Sans', 'Yu Gothic UI', 
             'Meiryo', sans-serif;
```

### Type Scale
| Level | Size | Weight | Line Height | Use Case |
|-------|------|--------|-------------|----------|
| Display | 32px | 600 | 1.2 | Page titles |
| Headline 1 | 24px | 600 | 1.3 | Section headers |
| Headline 2 | 20px | 500 | 1.4 | Card titles |
| Body 1 | 16px | 400 | 1.5 | Primary content |
| Body 2 | 14px | 400 | 1.5 | Secondary content |
| Caption | 12px | 400 | 1.4 | Labels, hints |
| Overline | 10px | 500 | 1.6 | Small labels |

### Japanese Text Considerations
- **Kerning**: Automatic for Japanese
- **Word Break**: break-word for mixed content
- **Vertical Rhythm**: 8px baseline grid

---

## Component Specifications

### Cards
```scss
.card {
  background: $surface;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.08);
  padding: 16px;
  transition: all 200ms ease;
  
  &:hover {
    box-shadow: 0 4px 8px rgba(0,0,0,0.12);
    transform: translateY(-2px);
  }
}
```

### Buttons
**Primary Button**
```scss
.btn-primary {
  background: $primary;
  color: white;
  border-radius: 4px;
  padding: 12px 24px;
  font-weight: 500;
  min-height: 44px; // Touch target
  
  &:hover {
    background: $primary-light;
  }
  
  &:active {
    background: $primary-dark;
  }
}
```

**Icon Button**
```scss
.btn-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
```

### Input Fields
```scss
.input-field {
  border: 1px solid $grey-300;
  border-radius: 4px;
  padding: 12px;
  font-size: 16px; // Prevent zoom on iOS
  min-height: 44px;
  
  &:focus {
    border-color: $primary;
    outline: 2px solid rgba($primary, 0.2);
  }
  
  &.error {
    border-color: $error;
  }
}
```

### Modal Dialogs
```scss
.modal {
  width: 90vw;
  max-width: 1200px;
  max-height: 90vh;
  border-radius: 12px;
  overflow: hidden;
  
  .modal-header {
    padding: 16px 24px;
    border-bottom: 1px solid $divider;
  }
  
  .modal-body {
    padding: 24px;
    overflow-y: auto;
  }
  
  .modal-footer {
    padding: 16px 24px;
    border-top: 1px solid $divider;
  }
}
```

---

## Specific UI Patterns

### Dashboard Metric Cards
```
┌─────────────────────────┐
│ Today's Sales      💰   │
│ ¥156,800               │
│ ↑ +12.5%               │
└─────────────────────────┘
```
- **Dimensions**: Flexible width, 120px height
- **Icon**: Top right, 24px
- **Value**: 24px font, bold
- **Change**: 14px, colored (green/red)

### Timeline Calendar
```
         09:00    10:00    11:00    12:00
田中美容  [Blue Block  ] [Pink Block    ]
鈴木良子       [Green          ]
佐藤健一           [Purple Block ]
```
- **Time slots**: 30-minute increments
- **Staff row height**: 60px
- **Appointment blocks**: Rounded corners (4px)
- **Minimum block width**: 60px

### Customer Karute Modal
```
┌──────────────────────────────────────┐
│ 👤 佐藤 花子 - Digital Karute    [X] │
├──────────────────────────────────────┤
│ Overview | Photos | History | Notes  │
├──────────────────────────────────────┤
│                                      │
│  [Client Information]  [Quick Stats] │
│  Name: 佐藤 花子       12 visits    │
│  Phone: 090-1234-5678  ¥156,000     │
│  LINE: @hanako_sato    ¥13,000 avg  │
│                                      │
│  [Preferences & Allergies]           │
│  Hair Type: Fine, Straight           │
│  Allergies: None Known               │
│                                      │
└──────────────────────────────────────┘
```

### Staff Card Grid
```
┌──────────────┬──────────────┬──────────────┐
│   [Photo]    │   [Photo]    │   [Photo]    │
│  田中 美容    │  山田 太郎    │  鈴木 良子    │
│  オーナー     │  スタイリスト  │  マネージャー  │
│  📞 090-1234 │  📞 080-5678 │  📞 070-9012 │
│  12 来店回数  │  8 来店回数   │  15 来店回数  │
│  ¥156,000   │  ¥98,000    │  ¥203,000   │
│ [Records][Book] [Records][Book] [Records][Book] │
└──────────────┴──────────────┴──────────────┘
```

---

## Motion & Animation

### Transition Timing
```scss
$timing-fast: 100ms;      // Hover effects
$timing-normal: 200ms;    // Standard transitions
$timing-slow: 300ms;      // Complex animations
$timing-entering: 250ms;  // Elements entering
$timing-leaving: 200ms;   // Elements leaving
```

### Easing Functions
```scss
$ease-standard: cubic-bezier(0.4, 0.0, 0.2, 1);
$ease-decelerate: cubic-bezier(0.0, 0.0, 0.2, 1);
$ease-accelerate: cubic-bezier(0.4, 0.0, 1, 1);
```

### Micro-interactions
- **Button Press**: Scale(0.95) on active
- **Card Hover**: TranslateY(-2px) + shadow
- **Tab Switch**: Slide + fade
- **Loading**: Shimmer effect
- **Success**: Check mark draw animation

---

## Accessibility

### Touch Targets
- **Minimum Size**: 44x44px
- **Spacing**: 8px between targets
- **Contrast**: 4.5:1 for normal text
- **Focus Indicators**: 2px outline

### Screen Reader Support
```html
<!-- Example accessible button -->
<button 
  aria-label="新規予約を作成"
  role="button"
  tabindex="0">
  <icon>📅</icon>
  <span>新規予約</span>
</button>
```

### Keyboard Navigation
- **Tab**: Navigate through elements
- **Arrow Keys**: Navigate within components
- **Enter/Space**: Activate buttons
- **Escape**: Close modals/menus

---

## Platform-Specific Adjustments

### iOS/iPadOS
- **Safe areas**: Respect notch and home indicator
- **Rubber band scrolling**: Enabled
- **Haptic feedback**: On key actions
- **System fonts**: San Francisco for Latin

### Android
- **Back button**: Handle system back
- **Material ripple**: On touch feedback
- **Status bar**: Transparent with scrim
- **System fonts**: Roboto for Latin

---

## Performance Guidelines

### Asset Optimization
- **Images**: WebP format, 2x maximum
- **Icons**: SVG when possible
- **Lazy Loading**: For off-screen content
- **Caching**: Aggressive for static assets

### Rendering Performance
- **FPS Target**: 60fps for animations
- **Paint Areas**: Minimize repaints
- **Layer Promotion**: For animated elements
- **Virtual Scrolling**: For long lists

---

## Implementation Notes

### Flutter-Specific
```dart
// Theme configuration example
ThemeData(
  primaryColor: Color(0xFFFF8C00),
  fontFamily: 'Hiragino Sans',
  cardTheme: CardTheme(
    elevation: 2,
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(8),
    ),
  ),
);
```

### Component Library
- Use Flutter's Material widgets as base
- Apply Fluent UI styling via themes
- Create custom widgets for unique patterns
- Maintain consistent animation curves

---

## Design Tokens

### Spacing Scale
```scss
$space-xs: 4px;
$space-sm: 8px;
$space-md: 16px;
$space-lg: 24px;
$space-xl: 32px;
$space-xxl: 48px;
```

### Border Radius
```scss
$radius-sm: 4px;
$radius-md: 8px;
$radius-lg: 12px;
$radius-full: 9999px;
```

### Shadows
```scss
$shadow-sm: 0 1px 2px rgba(0,0,0,0.08);
$shadow-md: 0 2px 4px rgba(0,0,0,0.12);
$shadow-lg: 0 4px 8px rgba(0,0,0,0.16);
$shadow-xl: 0 8px 16px rgba(0,0,0,0.20);
```

---

## Appendix: Icon Set

### Navigation Icons
- Dashboard: 🏠 or chart icon
- Calendar: 📅 or calendar icon
- Customers: 👥 or people icon
- POS: 💳 or cash register icon
- Staff: 👤 or badge icon
- Settings: ⚙️ or gear icon

### Status Icons
- Confirmed: ✓ check circle
- Pending: ⏱ clock
- Cancelled: ✗ x circle
- In Progress: ↻ refresh

### Action Icons
- Add: + plus circle
- Edit: ✏️ pencil
- Delete: 🗑 trash
- Search: 🔍 magnifier
- Filter: ⊞ funnel
- More: ⋯ ellipsis