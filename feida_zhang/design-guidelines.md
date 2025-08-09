# React Native Mobile Application Design Guidelines for Augment AI

Project Name: StoreHub POS (Point of Sale) System

## 1. Existing Project Design Style:

This is a comprehensive React Native POS application with a mature design system focused on retail and restaurant operations. The design emphasizes functionality, accessibility, and multi-platform consistency.

### Color Palette:

**Primary Colors:**

- Primary Orange: `#FC7118` (Pumpkin) - Main brand color used for buttons and highlights
- Secondary Orange: `#FF8F00` (PrincetonOrange), `#FFB100` (Orange)

**Accent Colors:**

- Error/Alert: `#E53A3A` (Raspberry), `#FF2825` (Ferrair), `#FF4B61` (Radical)
- Success: `#009300` (Forest), `#00A86B` (Jade), `#40CD7D` (Emerald)
- Info: `#008EC4` (PacificBlue), `#1C7BFF` (SkyBlue), `#8BBBFF` (Maya)
- Purple: `#5447C8` (Royal), `#B660CD` (Lilac)

**Neutral Colors:**

- Main Text: `#303030` (MainTextGrey)
- Secondary Text: `#717171` (Icon), `#9E9E9E` (Placeholder)
- Background: `#F5F6FA` (iOS), `#EFF2F3` (Android)
- White: `#FFFFFF`
- Disabled: `#DBDBDB`
- Border: `#D6D6D6`

### Typography:

**Font System:** Platform-specific fonts with responsive scaling

- **iOS:** SF Pro Display (system default)
- **Android:** Roboto (system default)
- **Custom Fonts:** Chalkboard-Bold.ttf, Noteworthy-Bold.ttf for special displays

**Font Sizes (Responsive):**

- H1: `setSpText(144)` - Extra large displays
- H2: `setSpText(100)` - Large headers
- H3: `setSpText(72)` - Section headers
- H4: `setSpText(48)` - Subsection headers
- Body Large: `setSpText(24)` - Primary body text
- Body Medium: `setSpText(18)` - Secondary body text
- Body Small: `setSpText(16)` - Tertiary text
- Caption: `setSpText(14)` - Small labels
- Button Text: `setSpText(18)` - Button labels

### Component Styling:

**Buttons:**

- Primary Button: Orange background (`#FC7118`), white text, `4px` border radius, `108px` height
- Disabled Button: Light gray background (`#DBDBDB`)
- Outline Button: White background, gray border (`#D6D6D6`), `4px` border radius

**Cards & Containers:**

- Border Radius: `4px` standard
- Shadow (iOS): `shadowOffset: {width: 0, height: 1}`, `shadowRadius: 1`, `shadowOpacity: 0.1`
- Shadow (Android): `elevation: 1`

**Input Fields:**

- Border: Light gray (`#D6D6D6`)
- Focus State: Primary orange border
- Placeholder Text: `#9F9F9F`

### Iconography Style:

**Icon System:**

- **Vector Icons:** react-native-vector-icons (FontAwesome, MaterialIcons)
- **Custom SVG Icons:** Extensive custom icon set with consistent stroke width
- **PNG Assets:** Multi-resolution support (@1x, @2x, @3x)
- **Default Size:** `48px` (scalable)
- **Color:** `#717171` (Icon) for inactive, `#FC7118` for active states

### Spacing and Layout Principles:

**Spacing System:**

- Base unit: `8px` (scaled responsively)
- Small padding: `scaleSizeH(16)`
- Medium padding: `scaleSizeH(24)`
- Large padding: `scaleSizeH(32)`
- Container margins: `scaleSizeW(11)` horizontal, `scaleSizeH(12)` vertical

**Layout Patterns:**

- Flexbox-based responsive layouts
- Consistent header height: `108px` (scaled)
- Modal width: 80% of screen width
- Cart width: `596px` (scaled)

## 2. Target Platforms:

Both iOS and Android with platform-specific optimizations

## 3. Desired User Experience (UX) Principles:

- **Efficiency-focused:** Optimized for high-volume operations
- **Touch-friendly:** Large touch targets suitable for tablet use
- **Accessible:** high contrast options
- **Reliable:** Offline-first architecture with robust error handling
- **Consistent:** Unified experience across different hardware configurations
- **Scalable:** Responsive design adapting to various screen sizes

## 6. Specific UI Component Requirements/Preferences:

- **Navigation:** Drawer navigation for main sections, stack navigation for workflows
- **Data Display:** List views with search and filtering capabilities
- **Input Methods:** Touch-optimized keyboards, barcode scanning integration
- **Feedback:** Toast notifications, loading indicators, confirmation dialogs
- **Layout:** Grid-based product displays with customizable layouts
- **Modals:** Overlay modals for secondary actions and confirmations

## 7. Accessibility Considerations:

- **Touch Targets:** Minimum 44px touch targets following platform guidelines
- **Text Scaling:** Support for system font size preferences
- **Keyboard Navigation:** Full keyboard accessibility for all interactive elements
- **Focus Management:** Clear focus indicators and logical tab order
