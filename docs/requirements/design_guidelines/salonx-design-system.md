# SalonX Design System

**Document Version:** 2.0  
**Date:** January 2025  
**Purpose:** Unified design system for SalonX tablet POS (Flutter) and Web Admin (Next.js)  
**Design Philosophy:** 和モダン (Wa-Modern) - Modern Japanese digital aesthetics with traditional harmony

---

## Table of Contents
1. [Design Philosophy](#1-design-philosophy)
2. [Foundations](#2-foundations)
3. [Component Library](#3-component-library)
4. [Layout Systems](#4-layout-systems)
5. [Platform Guidelines](#5-platform-guidelines)
6. [Modern Japanese UI Patterns](#6-modern-japanese-ui-patterns)
7. [Implementation Guide](#7-implementation-guide)
8. [Design Tokens](#8-design-tokens)

---

## 1. Design Philosophy

### Core Philosophy: 和モダン (Wa-Modern) 2.0
Evolving traditional Japanese design principles for modern digital interfaces:

- **間 (Ma) - Strategic Space**: Purposeful whitespace that guides user flow
- **調和 (Chōwa) - Harmony**: Balanced information density for efficiency
- **洗練 (Senren) - Refinement**: Sophisticated simplicity without excess
- **一貫性 (Ikkansei) - Consistency**: Unified experience across platforms

### Modern Japanese Digital Influence
Drawing inspiration from successful Japanese digital products:
- **LINE**: Clean iconography and intuitive navigation
- **Yahoo Japan**: Information density optimization
- **Rakuten**: Clear visual hierarchy and CTAs
- **PayPay**: Smooth animations and micro-interactions

### Design Values
1. **Efficiency First**: Optimized for salon staff speed and accuracy
2. **Respectful Density**: More information per screen (Japanese preference)
3. **Subtle Delight**: Smooth micro-interactions without distraction
4. **Cultural Authenticity**: Modern Japanese business aesthetics

---

## 2. Foundations

### 2.1 Color Palette

#### Primary Brand Colors
```scss
// SalonX Orange Gradient
$primary-orange: #FA8C16;      // Main brand orange (from BeautyHub)
$primary-orange-light: #FFA940; // Hover states
$primary-orange-dark: #D46B08;  // Pressed states
$primary-orange-50: #FFF7E6;    // Lightest tint
$primary-orange-100: #FFE7BA;
$primary-orange-200: #FFD591;
$primary-orange-300: #FFC069;
$primary-orange-400: #FFA940;
$primary-orange-500: #FA8C16;   // Primary
$primary-orange-600: #D46B08;
$primary-orange-700: #AD4E00;
$primary-orange-800: #873800;
$primary-orange-900: #612500;

// Neutral Palette (Warm Grays)
$white: #FFFFFF;
$gray-50: #FAFAFA;
$gray-100: #F5F5F5;
$gray-200: #E8E8E8;
$gray-300: #D4D4D4;
$gray-400: #A3A3A3;
$gray-500: #737373;
$gray-600: #525252;
$gray-700: #404040;
$gray-800: #262626;
$gray-900: #171717;
$black: #000000;
```

#### Semantic Colors
```scss
// Status Colors (Japanese Convention)
$success: #52C41A;        // 成功 - Success/Available
$warning: #FAAD14;        // 警告 - Warning (softer yellow)
$error: #F5222D;          // エラー - Error
$info: #1890FF;           // 情報 - Information

// Booking Source Colors
$direct-booking: #1890FF;  // 直接予約
$online-booking: #52C41A;  // オンライン予約
$phone-booking: #722ED1;   // 電話予約
$walk-in: #FA8C16;         // ウォークイン

// Service Type Colors
$service-cut: #8B7355;     // カット
$service-color: #E17B47;   // カラー
$service-treatment: #00A0B0; // トリートメント
$service-perm: #CC527A;    // パーマ
$service-other: #A8A7A7;   // その他
```

### 2.2 Typography

#### Font Families
```scss
// Primary Font Stack - Modern Japanese Digital
$font-primary: 'Noto Sans JP', 'Hiragino Kaku Gothic ProN', 
               'Yu Gothic', 'Meiryo', sans-serif;
$font-mono: 'SF Mono', 'Consolas', monospace; // Numbers/codes

// Font Weights (Noto Sans JP)
$weight-thin: 100;
$weight-light: 300;
$weight-regular: 400;
$weight-medium: 500;
$weight-bold: 700;
$weight-black: 900;
```

#### Type Scale

**Tablet (Flutter/Fluent UI)**
```scss
$display-large: 36px;  // 特大見出し
$display-medium: 32px; // 大見出し
$display-small: 28px;  // 中見出し
$headline: 24px;       // 見出し
$title-large: 22px;    // タイトル大
$title-medium: 20px;   // タイトル中
$title-small: 18px;    // タイトル小
$body-large: 16px;     // 本文大
$body-medium: 14px;    // 本文中
$body-small: 12px;     // 本文小
$label-large: 14px;    // ラベル大
$label-medium: 12px;   // ラベル中
$label-small: 11px;    // ラベル小
```

**Web Admin (Next.js)**
```scss
$heading-1: 36px;
$heading-2: 32px;
$heading-3: 28px;
$heading-4: 24px;
$heading-5: 20px;
$heading-6: 18px;
$body-large: 16px;
$body: 14px;
$small: 12px;
$tiny: 11px;
```

### 2.3 Spacing System

Modern Japanese spacing (compact but clear):
```scss
$spacing-unit: 4px;

$space-0: 0;                    // 0
$space-1: $spacing-unit;        // 4px
$space-2: $spacing-unit * 2;    // 8px
$space-3: $spacing-unit * 3;    // 12px
$space-4: $spacing-unit * 4;    // 16px
$space-5: $spacing-unit * 5;    // 20px
$space-6: $spacing-unit * 6;    // 24px
$space-7: $spacing-unit * 7;    // 28px
$space-8: $spacing-unit * 8;    // 32px
$space-10: $spacing-unit * 10;  // 40px
$space-12: $spacing-unit * 12;  // 48px
$space-16: $spacing-unit * 16;  // 64px
```

### 2.4 Shadows & Elevations

Subtle shadows for modern Japanese aesthetic:
```scss
$shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.04);
$shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.06);
$shadow-md: 0 2px 6px rgba(0, 0, 0, 0.08);
$shadow-lg: 0 4px 12px rgba(0, 0, 0, 0.10);
$shadow-xl: 0 8px 24px rgba(0, 0, 0, 0.12);
$shadow-2xl: 0 16px 48px rgba(0, 0, 0, 0.14);
```

### 2.5 Border Radius

Modern rounded corners:
```scss
$radius-none: 0;
$radius-xs: 2px;
$radius-sm: 4px;
$radius-md: 6px;
$radius-lg: 8px;
$radius-xl: 12px;
$radius-2xl: 16px;
$radius-full: 9999px;
```

---

## 3. Component Library

### 3.1 Buttons

#### Button Types & Hierarchy

**Primary Button (主要ボタン)**
- Use: Main CTAs, primary actions
- Color: $primary-orange background
- Text: White

**Secondary Button (補助ボタン)**
- Use: Secondary actions
- Color: White background, $primary-orange border
- Text: $primary-orange

**Ghost Button (ゴーストボタン)**
- Use: Tertiary actions, less emphasis
- Color: Transparent background
- Text: $primary-orange or $gray-700

**Danger Button (危険ボタン)**
- Use: Destructive actions
- Color: $error background
- Text: White

#### Button Sizes
| Size | Height (Tablet) | Height (Web) | Font Size | Padding |
|:-----|:---------------|:-------------|:----------|:--------|
| Large | 48px | 44px | 16px | 24px horizontal |
| Medium | 40px | 36px | 14px | 20px horizontal |
| Small | 32px | 28px | 12px | 16px horizontal |

#### Button States
| State | Change |
|:------|:-------|
| Default | Base styling |
| Hover | Brightness +10% |
| Active | Brightness -10% |
| Disabled | Opacity 0.5 |
| Loading | Show spinner |

### 3.2 Form Controls

#### Input Fields (入力欄)

**Standard Input**
```scss
height: 44px (tablet), 40px (web)
padding: 12px
border: 1px solid $gray-300
border-radius: 6px
font-size: 14px
focus-border: $primary-orange
```

**Japanese-Specific Inputs**

**Name Input with Furigana:**
```
┌─────────────────────────┐
│ ヤマダ　タロウ          │ <- Furigana field
├─────────────────────────┤
│ 山田　太郎              │ <- Kanji field
└─────────────────────────┘
```

**Phone Number Input:**
- Format: XXX-XXXX-XXXX
- Auto-formatting as user types
- Validation for Japanese numbers

**Postal Code Input:**
```
〒 [___-____]
```

### 3.3 Cards

Modern card design with subtle elevation:

```scss
.card {
  background: $white;
  border: 1px solid $gray-200;
  border-radius: 8px;
  padding: 16px;
  box-shadow: $shadow-sm;
  
  &:hover {
    box-shadow: $shadow-md;
    transform: translateY(-1px);
    transition: all 0.2s ease;
  }
}
```

### 3.4 Navigation Components

#### Tablet Navigation (Fluent UI)
- **NavigationView**: Collapsible sidebar
- **CommandBar**: Top action bar
- **Pivot**: Tab navigation
- **BottomNavigation**: Mobile-style bottom tabs

#### Web Admin Navigation (Shadcn)
- **Sidebar**: Fixed or collapsible
- **Breadcrumb**: Hierarchical navigation
- **Tabs**: Content organization
- **Command Menu**: Quick actions (⌘K)

---

## 4. Layout Systems

### 4.1 Grid System

**Tablet (Landscape - 1024px+)**
- 12 column grid
- Gutter: 16px
- Margin: 20px

**Web Admin (Desktop)**
- Container max-width: 1440px
- 12 column grid
- Gutter: 24px
- Margin: 24px

### 4.2 Breakpoints

```scss
$breakpoint-mobile: 428px;      // Large phones
$breakpoint-tablet: 768px;      // iPad Portrait
$breakpoint-desktop: 1024px;    // iPad Landscape / Small desktop
$breakpoint-wide: 1440px;       // Desktop
$breakpoint-ultrawide: 1920px;  // Large desktop
```

### 4.3 Layout Patterns

#### Master-Detail (Tablet)
```
┌─────────┬──────────────────┐
│ Master  │     Detail       │
│  List   │     View         │
│  320px  │   Remaining      │
└─────────┴──────────────────┘
```

#### Dashboard Grid (Both)
```
┌──────────┬──────────┬──────────┐
│  Metric  │  Metric  │  Metric  │
├──────────┴──────────┴──────────┤
│         Main Content            │
├─────────────────┬───────────────┤
│   Calendar      │   Activity    │
└─────────────────┴───────────────┘
```

---

## 5. Platform Guidelines

### 5.1 Flutter Tablet (Fluent UI)

#### Why Fluent UI for Tablets
- Optimized for larger touch screens
- Better information density
- Professional business aesthetic
- Superior tablet-specific components

#### Key Fluent UI Components
```dart
// Navigation
NavigationView(
  appBar: NavigationAppBar(
    title: Text('SalonX POS'),
    backgroundColor: AppColors.primaryOrange,
  ),
  pane: NavigationPane(
    selected: currentIndex,
    items: navigationItems,
  ),
)

// Buttons
FilledButton(
  onPressed: () {},
  style: ButtonStyle(
    backgroundColor: AppColors.primaryOrange,
  ),
  child: Text('お客様登録'),
)

// Cards
Card(
  backgroundColor: Colors.white,
  borderRadius: BorderRadius.circular(8),
  child: content,
)
```

#### Touch Targets
- Minimum: 44x44px
- Recommended: 48x48px
- Spacing between: 8px minimum

### 5.2 Next.js Admin (Shadcn UI)

#### Customizing Shadcn with SalonX Theme

**Update globals.css:**
```css
:root {
  /* SalonX Orange Theme */
  --primary: 24 93% 53%; /* #FA8C16 in HSL */
  --primary-foreground: 0 0% 100%;
  
  /* Keep other Shadcn defaults */
  --background: 0 0% 100%;
  --foreground: 0 0% 3.9%;
  
  /* Orange accents */
  --accent: 24 93% 95%; /* Light orange */
  --accent-foreground: 24 93% 40%;
}
```

#### Component Customization
```tsx
// Button with SalonX styling
<Button className="bg-orange-500 hover:bg-orange-600">
  お客様登録
</Button>

// Card with Japanese spacing
<Card className="p-4 space-y-3">
  <CardHeader className="pb-2">
    <CardTitle>売上レポート</CardTitle>
  </CardHeader>
  <CardContent>
    {/* Content */}
  </CardContent>
</Card>
```

---

## 6. Modern Japanese UI Patterns

### 6.1 Information Density

Following modern Japanese apps (LINE, PayPay):
- **Compact spacing**: Efficient use of space
- **Clear boundaries**: Visible separators between sections
- **Icon usage**: Small, clear icons with labels
- **Multi-column layouts**: Side-by-side information

### 6.2 Navigation Patterns

**Bottom Navigation (Mobile influence)**
- 4-5 main sections maximum
- Icons with labels always visible
- Current section highlighted in orange

**Hamburger + Tab Combo**
- Hamburger for settings/profile
- Tabs for main workflow sections

### 6.3 Status Indicators

Modern Japanese status colors:
```scss
$status-new: #1890FF;        // 新規 (Blue)
$status-progress: #FA8C16;   // 進行中 (Orange)
$status-complete: #52C41A;   // 完了 (Green)
$status-cancelled: #8C8C8C;  // キャンセル (Gray)
$status-error: #F5222D;      // エラー (Red)
```

### 6.4 Loading & Empty States

**Loading States**
```typescript
// Japanese loading messages
const loadingMessages = {
  default: '読み込み中...',
  saving: '保存中...',
  processing: '処理中...',
  connecting: '接続中...',
};
```

**Empty States**
- Friendly illustration
- Clear message: 'データがありません'
- Action button to add data

### 6.5 Form Patterns

**Step-by-step Forms**
- Progress indicator at top
- One section per screen on mobile
- Multiple sections visible on tablet
- Clear validation messages

**Inline Editing**
- Click to edit pattern
- Auto-save with indicator
- Undo option for 5 seconds

---

## 7. Implementation Guide

### 7.1 Shared Design Tokens

Create a package for shared tokens:

**packages/shared-tokens/design-tokens.ts**
```typescript
export const DesignTokens = {
  colors: {
    primary: {
      50: '#FFF7E6',
      100: '#FFE7BA',
      200: '#FFD591',
      300: '#FFC069',
      400: '#FFA940',
      500: '#FA8C16', // Primary
      600: '#D46B08',
      700: '#AD4E00',
      800: '#873800',
      900: '#612500',
    },
    // ... other colors
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  typography: {
    fontFamily: {
      primary: "'Noto Sans JP', sans-serif",
      mono: "'SF Mono', monospace",
    },
    // ... font sizes
  },
  shadows: {
    xs: '0 1px 2px rgba(0, 0, 0, 0.04)',
    sm: '0 1px 3px rgba(0, 0, 0, 0.06)',
    // ... other shadows
  },
};
```

### 7.2 Flutter Implementation

**lib/core/theme/app_colors.dart**
```dart
import 'package:flutter/material.dart';

class AppColors {
  // Primary Brand Colors
  static const Color primaryOrange = Color(0xFFFA8C16);
  static const Color primaryOrangeLight = Color(0xFFFFA940);
  static const Color primaryOrangeDark = Color(0xFFD46B08);
  
  // ... implement all tokens
}
```

### 7.3 Next.js Implementation

**src/styles/design-tokens.ts**
```typescript
import { DesignTokens } from '@salonx/shared-tokens';

export const colors = {
  primary: DesignTokens.colors.primary[500],
  primaryHover: DesignTokens.colors.primary[600],
  // ... map tokens
};
```

### 7.4 Component Examples

**Flutter Fluent Button:**
```dart
FilledButton(
  onPressed: onPressed,
  style: ButtonStyle(
    backgroundColor: ButtonState.all(AppColors.primaryOrange),
    padding: ButtonState.all(
      EdgeInsets.symmetric(horizontal: 24, vertical: 12),
    ),
  ),
  child: Text(
    'お客様登録',
    style: TextStyle(
      fontSize: 14,
      fontWeight: FontWeight.w500,
    ),
  ),
)
```

**Next.js Shadcn Button:**
```tsx
<Button 
  className="bg-[#FA8C16] hover:bg-[#D46B08] text-white"
  size="lg"
>
  お客様登録
</Button>
```

---

## 8. Design Tokens

### 8.1 Color Tokens Reference

| Token | Value | Usage |
|:------|:------|:------|
| `primary-orange` | #FA8C16 | Main brand color, CTAs |
| `primary-orange-light` | #FFA940 | Hover states |
| `primary-orange-dark` | #D46B08 | Active states |
| `success` | #52C41A | Success messages, available |
| `warning` | #FAAD14 | Warnings, low stock |
| `error` | #F5222D | Errors, required fields |
| `info` | #1890FF | Information, tips |

### 8.2 Spacing Tokens Reference

| Token | Value | Usage |
|:------|:------|:------|
| `space-xs` | 4px | Inline spacing |
| `space-sm` | 8px | Component padding |
| `space-md` | 16px | Section spacing |
| `space-lg` | 24px | Card padding |
| `space-xl` | 32px | Page margins |

### 8.3 Typography Tokens Reference

| Token | Size | Weight | Usage |
|:------|:-----|:-------|:------|
| `display-large` | 36px | 700 | Page titles |
| `headline` | 24px | 600 | Section headers |
| `body-large` | 16px | 400 | Main content |
| `body-medium` | 14px | 400 | Default text |
| `label-medium` | 12px | 500 | Form labels |

### 8.4 Component States Reference

| State | Opacity | Transform | Shadow |
|:------|:--------|:----------|:-------|
| Default | 1.0 | none | shadow-sm |
| Hover | 1.0 | translateY(-1px) | shadow-md |
| Active | 1.0 | translateY(0) | shadow-xs |
| Disabled | 0.5 | none | none |
| Loading | 0.8 | none | shadow-sm |

---

## Appendix: Quick Reference

### A. Japanese Text Formatting

```typescript
// Customer name with honorific
const formatCustomerName = (family: string, given: string) => 
  `${family} ${given} 様`;

// Date formatting
const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${year}年${month}月${day}日`;
};

// Currency formatting
const formatCurrency = (amount: number) => 
  `¥${amount.toLocaleString('ja-JP')}`;

// Phone formatting
const formatPhone = (phone: string) => 
  phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3');
```

### B. Accessibility Guidelines

1. **Color Contrast**: Minimum 4.5:1 for normal text
2. **Touch Targets**: 44x44px minimum on tablets
3. **Focus Indicators**: Orange outline for keyboard navigation
4. **Screen Readers**: Japanese labels for all interactive elements
5. **Font Scaling**: Support up to 200% zoom

### C. Performance Targets

| Metric | Target |
|:-------|:-------|
| First Load | < 2s |
| Navigation | < 300ms |
| Button Response | < 50ms |
| Animation FPS | 60fps |
| Search Results | < 500ms |

### D. Cultural Compliance Checklist

- [ ] Always use お客様 for customers
- [ ] Proper keigo in all messages
- [ ] Japanese date format (年月日)
- [ ] Currency with ¥ symbol
- [ ] Family name first
- [ ] Appropriate status terminology
- [ ] Respectful error messages
- [ ] Cultural color associations

---

This design system provides a modern Japanese aesthetic while maintaining efficiency for salon operations. The 和モダン philosophy ensures the interface feels both contemporary and culturally appropriate, optimized for the specific needs of Japanese beauty salons.