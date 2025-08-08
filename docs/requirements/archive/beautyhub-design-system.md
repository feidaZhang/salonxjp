# BeautyHub Design System

**Document Version:** 1.0  
**Date:** June 25, 2025  
**Purpose:** Comprehensive design system for BeautyHub tablet POS app and Web Admin portal  
**Design Philosophy:** 和モダン (Wa-Modern) - Traditional Japanese aesthetics with modern functionality

---

## Table of Contents
1. [Design Principles](#1-design-principles)
2. [Foundations](#2-foundations)
3. [Component Library](#3-component-library)
4. [Layout Systems](#4-layout-systems)
5. [Platform-Specific Guidelines](#5-platform-specific-guidelines)
6. [Japanese UI Patterns](#6-japanese-ui-patterns)
7. [Implementation Guide](#7-implementation-guide)

---

## 1. Design Principles

### Core Philosophy: 和モダン (Wa-Modern)
Combining traditional Japanese design principles with modern digital interfaces:

- **間 (Ma) - Space**: Generous use of whitespace for clarity and breathing room
- **侘寂 (Wabi-Sabi)**: Beauty in simplicity and imperfection
- **粋 (Iki)**: Sophisticated restraint and refined aesthetics
- **型 (Kata)**: Consistent patterns and forms throughout the interface

### Design Values
1. **Clarity First**: Information hierarchy follows Japanese reading patterns
2. **Respectful Density**: Compact but not cluttered, following Japanese UI conventions
3. **Subtle Sophistication**: Minimal animations and gentle transitions
4. **Cultural Authenticity**: Appropriate use of Japanese typography and conventions

---

## 2. Foundations

### 2.1 Color Palette

#### Primary Colors
```scss
// Brand Colors
$primary-orange: #FA8C16;      // 橙 (Daidai) - Main brand color
$primary-hover: #FFA940;       // Lighter orange for hover states
$primary-pressed: #D46B08;     // Darker orange for pressed states

// Traditional Japanese Accent Colors
$sumi-black: #1C1C1C;         // 墨 - Deep ink black
$gofun-white: #FFFFFC;        // 胡粉 - Soft warm white
$hai-gray: #828282;           // 灰 - Ash gray
```

#### Semantic Colors
```scss
// Status Colors (Japanese Convention)
$success-green: #52C41A;      // 緑 - Success/Available
$warning-yellow: #FADB14;     // 黄 - Warning (softer than Western yellow)
$error-red: #CF1322;          // 朱 - Error (traditional red)
$info-blue: #1890FF;          // 青 - Information

// Booking Source Colors
$direct-booking: #4A90E2;     // 瑠璃 (Ruri) - Lapis lazuli blue
$online-booking: #7ED321;     // 若草 (Wakakusa) - Young grass green
$external-booking: #BD10E0;   // 紫 (Murasaki) - Purple

// Service Type Colors (Muted Palette)
$cut-color: #8B7355;          // 茶 - Brown (Hair cut)
$color-service: #E17B47;      // 柿 - Persimmon (Hair color)
$treatment: #00A0B0;          // 青緑 - Teal (Treatments)
$perm-service: #CC527A;       // 紅 - Crimson (Perm)
$other-service: #A8A7A7;      // 銀 - Silver (Other)
```

#### Grayscale
```scss
$gray-900: #262626;   // Primary text
$gray-800: #434343;   // Secondary text
$gray-700: #595959;   // Tertiary text
$gray-600: #6B6B6B;   // Disabled text
$gray-500: #8C8C8C;   // Placeholder text
$gray-400: #BFBFBF;   // Borders
$gray-300: #D9D9D9;   // Dividers
$gray-200: #F0F0F0;   // Background accents
$gray-100: #FAFAFA;   // Light backgrounds
```

### 2.2 Typography

#### Font Families
```scss
// Primary Font Stack
$font-primary: 'Noto Sans CJK JP', 'Hiragino Sans', 'Yu Gothic', sans-serif;
$font-mono: 'SF Mono', 'Consolas', monospace; // For numbers/codes

// Font Weights
$weight-regular: 400;
$weight-medium: 500;
$weight-bold: 700;
```

#### Type Scale

**Tablet (iPad)**
```scss
$heading-1: 28px;   // 見出し1
$heading-2: 24px;   // 見出し2
$heading-3: 20px;   // 見出し3
$body-large: 18px;  // 本文(大)
$body: 16px;        // 本文
$small: 14px;       // 小文字
$tiny: 12px;        // 極小文字
```

**Web Admin**
```scss
$heading-1: 32px;
$heading-2: 28px;
$heading-3: 24px;
$heading-4: 20px;
$body-large: 18px;
$body: 16px;
$small: 14px;
$tiny: 12px;
```

### 2.3 Spacing System

Based on traditional Japanese measurements (尺貫法 adapted for digital):
```scss
$spacing-unit: 4px;

$space-0: 0;                    // 0
$space-1: $spacing-unit;        // 4px
$space-2: $spacing-unit * 2;    // 8px (半)
$space-3: $spacing-unit * 3;    // 12px
$space-4: $spacing-unit * 4;    // 16px (一寸)
$space-5: $spacing-unit * 5;    // 20px
$space-6: $spacing-unit * 6;    // 24px
$space-8: $spacing-unit * 8;    // 32px (二寸)
$space-10: $spacing-unit * 10;  // 40px
$space-12: $spacing-unit * 12;  // 48px (三寸)
$space-16: $spacing-unit * 16;  // 64px
```

### 2.4 Shadows & Elevations

Subtle shadows inspired by traditional Japanese paper (和紙):
```scss
$shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
$shadow-md: 0 2px 4px rgba(0, 0, 0, 0.08);
$shadow-lg: 0 4px 8px rgba(0, 0, 0, 0.10);
$shadow-xl: 0 8px 16px rgba(0, 0, 0, 0.12);
```

### 2.5 Border Radius

Soft corners reflecting Japanese aesthetics:
```scss
$radius-sm: 4px;
$radius-md: 8px;
$radius-lg: 12px;
$radius-xl: 16px;
$radius-full: 9999px;
```

---

## 3. Component Library

### 3.1 Buttons

#### Primary Button (主要ボタン)
```typescript
interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  fullWidth?: boolean;
}
```

**Specifications:**
- Heights: Small: 36px, Medium: 44px, Large: 52px
- Min width: 120px (unless fullWidth)
- Padding: Horizontal 24px
- Font: Weight 500, sizes: S:14px, M:16px, L:18px
- Border radius: 8px

**States:**
| State | Background | Text | Border | Shadow |
|:------|:-----------|:-----|:-------|:-------|
| Default | $primary-orange | White | None | $shadow-sm |
| Hover | $primary-hover | White | None | $shadow-md |
| Pressed | $primary-pressed | White | None | None |
| Disabled | $gray-300 | $gray-600 | None | None |
| Loading | $primary-orange | Transparent | None | $shadow-sm |

#### Secondary Button (補助ボタン)
- Same dimensions as Primary
- Background: White
- Border: 1px solid $primary-orange
- Text: $primary-orange

#### Text Button (テキストボタン)
- No background or border
- Text: $primary-orange
- Underline on hover
- Min touch target: 44x44px

### 3.2 Form Controls

#### Input Field (入力欄)
```typescript
interface InputFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  type?: 'text' | 'email' | 'tel' | 'number' | 'password';
  
  // Japanese-specific
  furigana?: boolean;
  imeMode?: 'active' | 'inactive';
}
```

**Specifications:**
- Height: 44px (tablet), 40px (web)
- Border: 1px solid $gray-400
- Border radius: 4px
- Padding: 12px
- Focus border: $primary-orange
- Error border: $warning-yellow

**Japanese-Specific Inputs:**

**Name Input with Furigana:**
```
┌─────────────────────────┐
│ やまだ　たろう          │ <- Furigana (12px)
├─────────────────────────┤
│ 山田太郎                │ <- Main input (16px)
└─────────────────────────┘
```

**Postal Code Input:**
```
┌───────┐ ┌───────────┐
│ 123   │-│ 4567      │
└───────┘ └───────────┘
```

#### Select Dropdown (選択欄)
- Custom styled with Japanese aesthetics
- Chevron icon on right
- Same height as input fields
- Options panel with subtle shadow

#### Date/Time Picker
- Japanese calendar support (令和/平成 era)
- Time in 24-hour format
- 15-minute increments for appointments

### 3.3 Data Display

#### Tables (表)

**Compact Japanese Style:**
- Row height: 36px (compact), 44px (comfortable)
- Vertical borders between columns
- Alternating row colors: White / $gray-100
- Sticky header with $gray-200 background
- Font size: 14px

**Example Structure:**
```
┌────────┬──────────┬──────────┬──────────┐
│ 時間   │ 山田様   │ 佐藤様   │ 田中様   │ <- Sticky header
├────────┼──────────┼──────────┼──────────┤
│ 9:00   │ カット   │   --     │ カラー   │
├────────┼──────────┼──────────┼──────────┤
│ 9:15   │   ↓      │   --     │   ↓      │
└────────┴──────────┴──────────┴──────────┘
```

#### Cards (カード)
- Background: White
- Border: 1px solid $gray-300
- Border radius: 8px
- Padding: 16px
- Shadow: $shadow-sm
- Hover shadow: $shadow-md

### 3.4 Calendar Components

#### Timeline Calendar (タイムライン)

**Horizontal Timeline View (iPad):**
```
        9:00   9:15   9:30   9:45   10:00  10:15
空き枠    2      1      3      0      2      1    <- Capacity row
────────────────────────────────────────────────
山田    │█████████│         │██████████████│    <- Staff rows
佐藤    │         │█████████│              │
田中    │    │████████│     │█████████│    │
```

**Visual Specifications:**
- Time column width: 60px per 15 minutes
- Staff row height: 60px
- Capacity numbers: Bold, colored by availability
  - High (>2): $success-green
  - Medium (1-2): $warning-yellow  
  - None (0): $error-red
- Appointment blocks:
  - Border radius: 4px
  - Border: 2px solid based on booking source
  - Service type indicator: 4px colored bar on left

**Appointment Block Design:**
```
┌─┬─────────────────┐
│█│ 山田花子様      │ <- Name
│█│ カット          │ <- Service
│█│ 09:00-10:00    │ <- Time
└─┴─────────────────┘
  ^-- Service type color bar
```

### 3.5 Navigation

#### Tab Bar (iPad)
- Position: Bottom
- Height: 56px
- Background: White with top border
- Active tab: $primary-orange text and icon
- Icons: 24x24px
- Labels: 12px below icons

#### Sidebar (Web Admin)
- Width: 240px expanded, 64px collapsed
- Background: $sumi-black
- Active item: $primary-orange background
- Icons: 20x20px
- Hover: Subtle background change

### 3.6 Feedback Components

#### Toast Notifications
- Position: Top center (tablet), Top right (web)
- Max width: 400px
- Auto-dismiss: 4 seconds
- Colors based on type (success/warning/error/info)
- Slide in/out animation

#### Loading States
- Spinner: 24px, $primary-orange
- Skeleton screens: Animated $gray-200 blocks
- Progress bars: 4px height, rounded

---

## 4. Layout Systems

### 4.1 Grid System

**iPad (Landscape - 1024px width):**
- 12 column grid
- Gutter: 16px
- Margin: 24px

**Web Admin:**
- Container max-width: 1440px
- 12 column grid
- Gutter: 24px
- Margin: 32px

### 4.2 Breakpoints

```scss
$breakpoint-mobile: 375px;
$breakpoint-tablet-portrait: 768px;
$breakpoint-tablet-landscape: 1024px;
$breakpoint-desktop: 1280px;
$breakpoint-wide: 1440px;
```

### 4.3 Layout Patterns

#### Split View (iPad)
- Left panel: 320px (client list, navigation)
- Right panel: Remaining space (main content)
- Resizable divider

#### Master-Detail (Web)
- Master: 25% width (min 280px)
- Detail: 75% width
- Collapsible master on smaller screens

---

## 5. Platform-Specific Guidelines

### 5.1 iPad App (React Native)

#### Component Library Recommendation
**Use custom components built on React Native Elements**
- Better control over Japanese aesthetics
- Easier to maintain consistent styling
- React Native Elements provides solid foundation

#### Touch Targets
- Minimum: 44x44px (Apple guideline)
- Preferred: 48x48px for primary actions
- Spacing between targets: Minimum 8px

#### Gestures
- Swipe right: Navigate back
- Swipe left on appointment: Show actions
- Pinch: Zoom calendar timeline
- Long press: Context menu
- Pull to refresh: Update data

#### Animations
```javascript
// Standard animation config
const animationConfig = {
  duration: 250,
  easing: Easing.bezier(0.25, 0.1, 0.25, 1),
};

// Micro-interactions
const buttonPress = {
  scale: 0.97,
  duration: 100,
};
```

### 5.2 Web Admin (React/Next.js)

#### Shadcn UI Implementation
Follow Shadcn patterns with these customizations:
- Override default border radius to 4px
- Adjust shadows to Japanese aesthetic
- Modify color scheme to match our palette

#### Drag and Drop
- Visual feedback: Opacity 0.5 while dragging
- Drop zones: Highlight with dashed border
- Invalid drops: Red tint overlay

#### Keyboard Shortcuts
- `Cmd/Ctrl + S`: Save
- `Cmd/Ctrl + N`: New appointment
- `Esc`: Close modal
- Arrow keys: Navigate calendar

### 5.3 Store Web App

#### Mobile-First Design
- Hamburger menu for navigation
- Bottom sheet for actions
- Thumb-friendly button placement
- Simplified forms

#### PWA Features
- Install prompt: Custom branded design
- Offline indicator: Subtle top banner
- Update prompt: Non-intrusive toast

---

## 6. Japanese UI Patterns

### 6.1 Text Display Conventions

#### Name Display
- Format: `山田太郎` (no space)
- With honorific: `山田太郎様`
- In lists: Family name bold

#### Date/Time Format
```javascript
// Date: 2025年6月25日(水)
const formatDate = (date) => {
  const days = ['日', '月', '火', '水', '木', '金', '土'];
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日(${days[date.getDay()]})`;
};

// Time: 14:30
const formatTime = (date) => {
  return `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
};
```

#### Price Format
- Display: `¥1,000` (comma separator)
- Input: Accept both `1000` and `1,000`
- Always show ¥ symbol before amount

### 6.2 Form Validation Messages

Use casual, friendly Japanese:
```javascript
const validationMessages = {
  required: 'この項目は必須です',
  invalidEmail: 'メールアドレスを確認してください',
  invalidPhone: '電話番号を確認してください',
  tooShort: 'もう少し長く入力してください',
  tooLong: '文字数が多すぎます',
  invalidPostal: '郵便番号は7桁で入力してください',
};
```

### 6.3 Status Messages

Polite and clear:
```javascript
const statusMessages = {
  saving: '保存中...',
  saved: '保存しました',
  loading: '読み込み中...',
  error: 'エラーが発生しました',
  offline: 'オフラインです',
  syncing: '同期中...',
  synced: '同期完了',
};
```

### 6.4 Cultural Considerations

1. **Color Usage**: Blue for "proceed" actions (not green)
2. **Icons**: Use universally understood icons
3. **Density**: More information per screen is acceptable
4. **Hierarchy**: Clear visual hierarchy is crucial
5. **Politeness**: Always use respectful language

---

## 7. Implementation Guide

### 7.1 Design Tokens

Create a shared tokens file:
```typescript
// design-tokens.ts
export const tokens = {
  colors: {
    primary: {
      main: '#FA8C16',
      hover: '#FFA940',
      pressed: '#D46B08',
    },
    booking: {
      direct: '#4A90E2',
      online: '#7ED321',
      external: '#BD10E0',
    },
    service: {
      cut: '#8B7355',
      color: '#E17B47',
      treatment: '#00A0B0',
      perm: '#CC527A',
      other: '#A8A7A7',
    },
    // ... rest of colors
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
    // ... font sizes and weights
  },
};
```

### 7.2 Component Structure

Example component structure:
```typescript
// PrimaryButton.tsx
import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import styled from 'styled-components/native';
import { tokens } from '../design-tokens';

interface Props {
  title: string;
  onPress: () => void;
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
}

const StyledButton = styled(TouchableOpacity)<{ 
  size: string; 
  disabled: boolean; 
  fullWidth: boolean;
}>`
  background-color: ${props => 
    props.disabled ? tokens.colors.gray[300] : tokens.colors.primary.main};
  padding: ${tokens.spacing.md}px ${tokens.spacing.lg}px;
  border-radius: 8px;
  min-width: ${props => props.fullWidth ? 'auto' : '120px'};
  height: ${props => {
    switch(props.size) {
      case 'small': return '36px';
      case 'large': return '52px';
      default: return '44px';
    }
  }};
  justify-content: center;
  align-items: center;
`;

const ButtonText = styled(Text)<{ size: string; disabled: boolean }>`
  color: ${props => props.disabled ? tokens.colors.gray[600] : 'white'};
  font-weight: 500;
  font-size: ${props => {
    switch(props.size) {
      case 'small': return '14px';
      case 'large': return '18px';
      default: return '16px';
    }
  }};
`;

export const PrimaryButton: React.FC<Props> = ({ 
  title, 
  onPress, 
  size = 'medium',
  disabled = false,
  loading = false,
  fullWidth = false,
}) => {
  return (
    <StyledButton 
      onPress={onPress}
      disabled={disabled || loading}
      size={size}
      fullWidth={fullWidth}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color="white" size="small" />
      ) : (
        <ButtonText size={size} disabled={disabled}>
          {title}
        </ButtonText>
      )}
    </StyledButton>
  );
};
```

### 7.3 Testing Checklist

Before implementing any component:
- [ ] Meets minimum touch target size (44px)
- [ ] Has all required states (default, hover, pressed, disabled)
- [ ] Follows Japanese text conventions
- [ ] Works with Japanese input methods
- [ ] Accessible with screen readers
- [ ] Performs well with large datasets
- [ ] Handles offline scenarios gracefully

### 7.4 Accessibility Guidelines

1. **Color Contrast**: Minimum 4.5:1 for normal text
2. **Touch Targets**: 44x44px minimum
3. **Focus Indicators**: Visible keyboard navigation
4. **Screen Reader**: Proper labels in Japanese
5. **Motion**: Respect reduced motion preferences

---

## Appendix: Quick Reference

### Icon Set Recommendation
Use **Ionicons** as the primary icon library with these custom icons for Japanese context:
- Booking sources: Custom SVG icons
- Service types: Custom designed icons matching the wa-modern aesthetic
- Navigation: Standard Ionicons with Japanese labels

### Animation Presets
```javascript
export const animations = {
  // Page transitions
  pageEnter: {
    from: { opacity: 0, translateX: 20 },
    to: { opacity: 1, translateX: 0 },
    duration: 250,
  },
  
  // Modal appearance
  modalIn: {
    from: { opacity: 0, scale: 0.95 },
    to: { opacity: 1, scale: 1 },
    duration: 200,
  },
  
  // List item stagger
  listStagger: {
    delay: 50, // ms between items
    duration: 200,
  },
};
```

### Component Naming Convention
- English component names: `PrimaryButton`, `DataTable`
- Japanese in comments: `// 主要ボタン`
- Props in English with Japanese documentation
- User-facing text always in Japanese variables

---

This design system provides a comprehensive foundation for building BeautyHub with a traditional Japanese aesthetic while maintaining modern usability standards. The wa-modern approach ensures the interface feels both familiar to Japanese users and efficient for daily salon operations.