# PRD: EPIC 9 - Store Web App & Online Booking

**Product:** BeautyHub (ビューティーハブ)
**Document Version:** 1.0
**Date:** June 19, 2025
**Status:** Draft for Review
**Author:** Chief Technology Officer (CTO)

---

## 0. Notes for Implementation
* **Technology Stack:** Progressive Web App (PWA) built with **React/Next.js with TypeScript**. Use Tailwind CSS with Shadcn UI components for rapid development.
* **Styling & Design System:** All UI components must adhere to the styles, colors, typography, and component principles defined in the **"BeautyHub Brand Design Guidelines"** document.
* **Language for Development:** All UI text, labels, and messages will be developed in **Japanese first** (日本語優先). English translations will be a subsequent step post-MVP.
* **Modality:** Mobile-first responsive PWA accessible via subdomain ([store_name].beautyhub.jp) or custom domain for premium tiers.
* **API Integration:** Connects to the same REST API as iPad and Web Admin platforms.

## 1. Epic Overview

This epic defines BeautyHub's customer-facing Store Web App, providing salons with a professional online presence and 24/7 booking capability. The PWA serves as a mini-website for each salon, enabling customers to create accounts (synced with BeautyHub CRM), browse services and products, book appointments with real-time availability, make advance payments via Stripe, leave reviews, and view gallery portfolios. The system supports both subdomain and custom domain deployment, with full SEO optimization and Japanese-first user experience.

---

## 2. Features within this Epic

### Feature 9.1: Customer Account Management
* **Feature Description & User Goal:** Enable customers to create and manage their accounts, which automatically sync with the salon's CRM (Digital Karute).
* **Modality:** PWA (Mobile & Desktop)
* **Priority:** MVP Must-Have

#### Account Creation Flow:
1. Customer clicks "新規登録" (Sign Up) or attempts to book.
2. Choose registration method:
   - Email + Password
   - Continue with Email (magic link)
3. Enter required profile information:
   - 姓 (Last Name) - Kanji & Kana
   - 名 (First Name) - Kanji & Kana  
   - 電話番号 (Phone Number)
   - メールアドレス (Email)
   - 生年月日 (Birthday) - Optional
4. Marketing consent checkbox
5. Email verification (if password method)
6. Account created and synced to CRM

#### Account Dashboard Features:
- Profile editing
- Booking history
- Upcoming appointments
- Payment methods (Stripe)
- Communication preferences
- Review history

#### Component Specification (`Screen: Account Dashboard` - PWA):

| Element Type | Content/Label (Japanese First) | Key Attributes/Behavior |
|:-------------|:------------------------------|:------------------------|
| **Navigation** | | |
| Tab Menu | マイページ \| 予約履歴 \| お支払い \| 設定 | Mobile: bottom nav |
| **Profile Section** | | |
| Avatar | Initials or upload | 150x150px |
| Name Display | [姓] [名] 様 | Non-editable |
| Phone | 電話番号: [number] | Editable |
| Email | メール: [email] | Change requires verification |
| **Booking Section** | | |
| Upcoming | 今後の予約 | Card list with actions |
| - Date/Time | 2025年6月20日 14:00 | |
| - Services | カット、カラー | Comma separated |
| - Actions | 変更 \| キャンセル | Based on policy |
| History | 過去の予約 | Paginated list |
| **Settings** | | |
| Notifications | 通知設定 | Email/LINE toggles |
| - Confirmations | 予約確認 | Default: ON |
| - Reminders | リマインダー (24時間前) | Default: ON |
| - Marketing | お得な情報 | Default: OFF |
| Language | 言語 | Japanese only for MVP |

#### API Specifications:

##### POST /api/v1/public/customers/register
**Request:**
```json
{
  "lastNameKanji": "山田",
  "firstNameKanji": "花子",
  "lastNameKana": "ヤマダ",
  "firstNameKana": "ハナコ",
  "email": "yamada@example.com",
  "password": "hashed_password",
  "phone": "090-1234-5678",
  "birthday": "1990-03-15",
  "marketingConsent": true,
  "salonId": "uuid"
}
```

**Response:**
```json
{
  "customerId": "uuid",
  "emailVerificationRequired": true,
  "crmSyncStatus": "completed"
}
```

---

### Feature 9.2: Service & Product Catalog Browsing
* **Feature Description & User Goal:** Display salon's services and retail products in an attractive, SEO-optimized format.
* **Modality:** PWA
* **Priority:** MVP Must-Have

#### Catalog Structure:
1. **Service Categories** (Admin-defined)
   - カット (Cut)
   - カラー (Color)
   - パーマ (Perm)
   - トリートメント (Treatment)
   - [Custom categories]

2. **Service Display:**
   - Name, description, duration, price
   - Staff who can perform
   - Gallery images (if linked)

3. **Product Display:**
   - Name, brand, description
   - Price and stock status
   - Product images

#### Component Specification (`Screen: Services` - PWA):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Header** | サービス一覧 | With search |
| **Category Filter** | All horizontal scroll pills | Active state |
| **Service Cards** | | |
| Image | Service photo or placeholder | 16:9 ratio |
| Name | Service name | H3 style |
| Duration | 所要時間: 90分 | Icon + text |
| Price | ¥12,000 (税込) | Prominent |
| Description | 2-line preview | Expandable |
| CTA | このサービスを予約 | Primary button |
| **Product Section** | | |
| Header | 取扱商品 | Separate section |
| Product Grid | 2 columns mobile, 4 desktop | |
| - Image | Square product shot | |
| - Name & Brand | Product details | |
| - Price | ¥3,500 | |
| - Stock | 在庫あり / 在庫わずか | Color-coded |

#### SEO Optimization:
```html
<!-- Structured data for each service -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "プレミアムカラー",
  "provider": {
    "@type": "BeautySalon",
    "name": "Beauty Hub Salon"
  },
  "areaServed": "渋谷区",
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "カラーサービス",
    "itemListElement": [{
      "@type": "Offer",
      "price": "12000",
      "priceCurrency": "JPY"
    }]
  }
}
</script>
```

---

### Feature 9.3: Online Appointment Booking with Payment
* **Feature Description & User Goal:** Enable customers to book appointments with real-time availability and optional advance payment.
* **Modality:** PWA
* **Priority:** MVP Must-Have

#### Booking Flow:
1. **Service Selection:**
   - Single or multiple services
   - System calculates total duration

2. **Date & Time Selection:**
   - Calendar with available dates
   - Time slots based on capacity
   - Real-time availability check

3. **Staff Selection (Optional):**
   - "指名なし" (No preference) default
   - Filter available staff only

4. **Confirmation & Payment:**
   - Review booking details
   - Payment required/optional (salon setting)
   - Stripe payment form

5. **Booking Confirmation:**
   - Confirmation number
   - Email/LINE notification
   - Add to calendar option

#### Component Specification (`Screen: Booking Flow` - PWA):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Step Indicator** | 1.サービス → 2.日時 → 3.確認 → 4.完了 | Progress bar |
| **Step 1: Services** | | |
| Selected Services | Chips with remove option | Running total |
| Service List | Checkbox selection | Multiple allowed |
| Duration Total | 合計時間: 120分 | Auto-calculated |
| Next Button | 次へ: 日時選択 | Disabled if none |
| **Step 2: DateTime** | | |
| Calendar | Month view | Unavailable dates grayed |
| Available Dates | Green dots | Visual indicator |
| Time Slots | 30-min intervals | Only available shown |
| Staff Filter | スタッフ指名 (optional) | Dropdown |
| **Step 3: Confirm** | | |
| Booking Summary | All details | Read-only |
| Payment Required | お支払い (¥15,000) | If salon requires |
| - Save Card | カード情報を保存 | Checkbox |
| Terms | キャンセルポリシー | Link to policy |
| Confirm Button | 予約を確定する | With payment |

#### Real-time Availability Check:
```typescript
// WebSocket connection for live updates
const checkAvailability = async (date: string, services: string[]) => {
  const response = await fetch('/api/v1/public/availability', {
    method: 'POST',
    body: JSON.stringify({
      salonId,
      date,
      services,
      duration: calculateDuration(services)
    })
  });
  
  // Subscribe to real-time updates
  const subscription = supabase
    .from(`availability:salon_id=eq.${salonId}`)
    .on('UPDATE', handleAvailabilityChange)
    .subscribe();
};
```

---

### Feature 9.4: Review & Rating System
* **Feature Description & User Goal:** Allow customers to leave feedback that salons can moderate and publish.
* **Modality:** PWA
* **Priority:** MVP Must-Have

#### Review Flow:
1. Post-appointment email/notification (24 hours later)
2. Customer accesses review form
3. Rates 3-5 criteria (1-5 stars each)
4. Optional text review
5. Optional photo upload (max 3)
6. Submit → Pending salon approval
7. Salon approves → Published on web app

#### Rating Criteria:
1. 総合評価 (Overall Experience)
2. 技術・仕上がり (Technique & Results)
3. 接客・サービス (Customer Service)
4. 清潔感 (Cleanliness)
5. コストパフォーマンス (Value for Money)

#### Component Specification (`Modal: Leave Review` - PWA):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Header** | ご利用ありがとうございました | |
| Appointment Info | 2025年6月17日 - カット | Reference |
| **Rating Section** | | |
| Overall | 総合評価 | 5-star selector |
| Sub-ratings | 4 additional criteria | 5-star each |
| **Review Text** | | |
| TextArea | ご感想 (任意) | 500 char limit |
| Character Count | 0/500 | Live update |
| **Photos** | | |
| Upload Button | 写真を追加 (最大3枚) | |
| Thumbnails | Preview with delete | 5MB each |
| **Submit** | | |
| Anonymous Option | 匿名で投稿 | Checkbox |
| Submit Button | レビューを送信 | |

---

### Feature 9.5: Gallery Portfolio
* **Feature Description & User Goal:** Showcase salon's work with customer consent management.
* **Modality:** PWA
* **Priority:** MVP Must-Have

#### Gallery Features:
- Admin-managed categories
- Before/after comparisons
- Stylist attribution
- Service tags
- Lightbox viewing

#### Display Limits:
- Maximum 100 images per salon
- 10MB per image (auto-compressed)
- Lazy loading for performance

#### Component Specification (`Screen: Gallery` - PWA):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Header** | ギャラリー | |
| **Category Filter** | All categories | Horizontal scroll |
| - All | すべて | Default |
| - By Service | カット, カラー, etc | Admin-defined |
| - By Stylist | Staff names | If attributed |
| **Image Grid** | | |
| Layout | Masonry style | Pinterest-like |
| Image Cards | With hover overlay | |
| - Service Tags | Small chips | On hover |
| - Stylist | By [Name] | If available |
| **Lightbox** | Full screen view | Swipe navigation |
| - Before/After | Toggle if available | Side-by-side |
| - Caption | Service details | |
| - CTA | このスタイルで予約 | Links to booking |

---

### Feature 9.6: PWA Installation & Notifications
* **Feature Description & User Goal:** Encourage app installation and enable push notifications for bookings.
* **Modality:** PWA
* **Priority:** MVP Must-Have

#### Installation Strategy:
1. **Smart Timing:**
   - After 2nd visit OR
   - After completed booking OR
   - After 3 minutes on site

2. **Installation Prompt:**
   - Custom UI banner
   - Benefits explanation
   - Native prompt trigger

#### Push Notification Scope:
1. 予約確認 (Booking confirmations)
2. リマインダー (Appointment reminders)
3. キャンセル通知 (Cancellation notices)
4. 重要なお知らせ (Important updates only)

#### Implementation:
```typescript
// Service Worker registration
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
    .then(registration => {
      // Check if should show install prompt
      if (shouldShowInstallPrompt()) {
        showCustomInstallBanner();
      }
    });
}

// Push notification permission
const requestNotificationPermission = async () => {
  const permission = await Notification.requestPermission();
  if (permission === 'granted') {
    subscribeUserToPush();
  }
};
```

---

## 3. Out of Scope for this Epic (MVP)
* Multi-language support beyond Japanese
* Social media login integration
* Loyalty/points system
* Gift certificates or packages
* Video consultations
* Chat/messaging with salon
* Membership tiers
* Group bookings
* Service recommendations AI
* Virtual try-on features
* Integration with Instagram/social feeds

## 4. Technical Considerations & Dependencies

### Frontend Stack:
* **Framework:** Next.js 14+ with App Router
* **Styling:** Tailwind CSS + Shadcn UI
* **State:** Zustand for client state
* **Forms:** React Hook Form + Zod
* **Payments:** Stripe Elements
* **PWA:** Workbox for service worker
* **SEO:** Next.js built-in + structured data

### Performance Targets:
* First Contentful Paint: <1.5s
* Time to Interactive: <3s
* Lighthouse Score: >90
* Image optimization: Next.js Image component

### API Integration:
```typescript
// Shared API client with other platforms
interface PublicAPIEndpoints {
  '/public/availability': POST;
  '/public/bookings': POST;
  '/public/customers': POST;
  '/public/reviews': POST;
  '/public/services': GET;
  '/public/products': GET;
  '/public/gallery': GET;
}
```

### Domain Configuration:
* **Subdomain:** [store].beautyhub.jp
* **Custom Domain:** CNAME configuration
* **SSL:** Automated via Vercel
* **CDN:** Vercel Edge Network

### Database Considerations:
* Customer data syncs to main CRM
* Reviews stored with moderation flags
* Gallery images in Supabase Storage
* Booking locks for 10 minutes during checkout

### Stripe Connect Integration:
* Salon onboarding via Web Admin
* Platform fees configured
* Automated payouts
* Refund handling via admin approval

### Security:
* OWASP compliance
* Rate limiting on bookings
* CAPTCHA for review submissions
* PCI compliance via Stripe