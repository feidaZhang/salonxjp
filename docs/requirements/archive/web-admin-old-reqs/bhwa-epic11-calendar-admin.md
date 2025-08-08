# PRD: EPIC 11 - Calendar & Appointment Administration (Web Admin)

**Product:** BeautyHub (ビューティーハブ) - Web Admin Portal
**Document Version:** 1.0
**Date:** June 19, 2025
**Status:** Draft for Review
**Author:** Chief Technology Officer (CTO)

---

## 0. Notes for Implementation
* **Technology Stack:** Built using **React/Next.js with TypeScript**. Use Shadcn UI as the primary component library with Tailwind CSS.
* **Styling & Design System:** All UI components must adhere to the BeautyHub design system with adaptations for desktop-first Web Admin.
* **Language for Development:** All UI text, labels, and messages will be developed in **Japanese first** (日本語優先).
* **Modality:** This epic is exclusively for the **Web Admin Portal (Desktop)** accessed by salon owners/admins only.
* **Access Control:** Features require admin authentication with appropriate role permissions.

## 1. Epic Overview

This epic provides powerful calendar administration capabilities through the Web Admin portal, extending beyond the iPad's operational functions. It enables salon owners to create calendar templates and recurring schedules, manage blackout dates across all staff, configure service-specific booking rules with deposit requirements, override capacity limits when needed, search and tag appointments with admin-only notes, customize the online booking widget, and manage external platform integrations like Kanzashi. The system maintains infinite appointment history with advanced filtering and provides the foundation for analytics insights.

---

## 2. Features within this Epic

### Feature 11.1: Calendar Templates & Recurring Schedules
* **Feature Description & User Goal:** Create reusable calendar patterns and set up recurring appointments for regular clients.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Template Types:
1. **Weekly Templates** - Standard week patterns
2. **Seasonal Templates** - Holiday/summer schedules
3. **Event Templates** - Special salon events
4. **Recurring Appointments** - Regular client bookings

#### Component Specification (`Screen: Calendar Templates` - Web Admin):

| Element Type | Content/Label (Japanese First) | Key Attributes/Behavior |
|:-------------|:------------------------------|:------------------------|
| **Page Header** | カレンダーテンプレート | With help tooltip |
| **Template List** | | |
| Grid Cards | Template preview cards | Visual representation |
| - Name | テンプレート名 | Editable |
| - Type | 週次 / 季節 / イベント | Icon indicator |
| - Last Used | 最終使用: 3日前 | Usage tracking |
| **Create Button** | + 新規テンプレート | Opens editor |
| **Template Editor** | | |
| Name Input | テンプレート名 | Required |
| Type Select | テンプレートタイプ | Determines options |
| **Schedule Builder** | | |
| Staff List | スタッフ選択 | Multi-select |
| Time Grid | Visual schedule editor | Drag to create blocks |
| - Working Hours | 勤務時間 | Green blocks |
| - Breaks | 休憩時間 | Gray blocks |
| - Special Hours | 特別営業時間 | Yellow blocks |
| **Recurring Setup** | | |
| Pattern Select | 繰り返しパターン | Daily/Weekly/Monthly |
| Date Range | 開始日 - 終了日 | Required |
| Skip Dates | 除外日 | Holiday picker |
| **Apply Section** | | |
| Preview | 適用プレビュー | Shows conflicts |
| Conflict Resolution | 既存予約との競合 | Options to handle |
| Apply Button | テンプレートを適用 | With confirmation |

#### Recurring Appointment Management:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Recurring List** | 定期予約一覧 | Filterable table |
| Columns | 顧客名 \| サービス \| パターン \| 次回 \| 状態 | |
| **Create Recurring** | | |
| Client Select | 顧客を選択 | Search/select |
| Service Select | サービス | Multiple allowed |
| Staff Preference | 担当スタッフ | Specific or any |
| Pattern | 毎週月曜 14:00 | Custom patterns |
| End Condition | 終了条件 | Date or count |
| **Bulk Actions** | | |
| Pause/Resume | 一時停止 / 再開 | Vacation handling |
| Modify Series | シリーズを編集 | Update all future |
| Cancel Series | シリーズをキャンセル | With reason |

---

### Feature 11.2: Blackout Dates & Capacity Management
* **Feature Description & User Goal:** Manage salon-wide or staff-specific blackout periods and override capacity limits.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Blackout Types:
1. **Salon Closure** - Entire salon closed
2. **Staff Unavailable** - Specific staff out
3. **Reduced Capacity** - Limited operations
4. **No New Clients** - Existing clients only

#### Component Specification (`Modal: Blackout Management` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Blackout Type** | ブロックアウトタイプ | Radio selection |
| - Full Closure | 全店休業 | Blocks everything |
| - Staff Specific | スタッフ指定 | Select staff |
| - Reduced Capacity | 収容人数制限 | Set percentage |
| - Service Restrictions | サービス制限 | Select services |
| **Date/Time Selection** | | |
| Date Range | 期間 | Start/end dates |
| Time Range | 時間帯 | Optional partial day |
| Repeat Pattern | 繰り返し | Optional recurring |
| **Affected Resources** | | |
| Staff Selector | 対象スタッフ | Multi-select |
| Service Selector | 制限サービス | If applicable |
| **Reason & Notes** | | |
| Reason Dropdown | 理由 | Holiday/Training/Maintenance |
| Internal Notes | 内部メモ | Admin only |
| Client Message | 顧客向けメッセージ | Shows in widget |
| **Impact Preview** | | |
| Affected Bookings | 影響を受ける予約: 5件 | Count with list |
| Action Options | 自動キャンセル / 手動確認 | Choose handling |

#### Capacity Override Interface:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Override Request** | 容量オーバーライド | When booking exceeds |
| Warning Box | ⚠️ 容量制限を超えています | Red alert |
| Current Status | 現在: 3/3 使用中 | Visual indicator |
| Override Input | 新しい容量制限 | Number input |
| Justification | 理由を入力 | Required text |
| **Confirmation** | | |
| Risk Warning | リスクの確認 | Checkbox required |
| Authorize | オーナー権限で承認 | Password confirm |

---

### Feature 11.3: External Integration Configuration
* **Feature Description & User Goal:** Configure and manage Kanzashi integration with manual sync controls.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Integration Features:
1. **Credentials Management** - API keys/tokens
2. **Sync Configuration** - Frequency and rules
3. **Mapping Setup** - Service/staff matching
4. **Error Handling** - Failed sync resolution

#### Component Specification (`Screen: Integration Settings` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Integration List** | 連携サービス | Expandable cards |
| **Kanzashi Card** | | |
| Status Badge | 接続済み ✓ | Green/Red/Yellow |
| Last Sync | 最終同期: 5分前 | Live timestamp |
| **Configuration Section** | | |
| API Credentials | APIキー設定 | Masked input |
| Test Connection | 接続テスト | Validates credentials |
| **Sync Settings** | | |
| Auto Sync | 自動同期 | Toggle on/off |
| Sync Interval | 同期間隔 | 5/10/15/30 minutes |
| Manual Sync | 今すぐ同期 | Force sync button |
| **Service Mapping** | | |
| Mapping Table | サービスマッピング | Match external to internal |
| - External Service | 外部サービス名 | From Kanzashi |
| - Internal Service | 内部サービス | Dropdown select |
| - Duration Override | 時間調整 | If different |
| **Staff Assignment** | | |
| Default Staff | デフォルト担当 | For unmapped bookings |
| Assignment Rules | 割り当てルール | Round-robin/Specific |
| **Error Log** | | |
| Recent Errors | 最近のエラー | Last 50 entries |
| - Timestamp | 発生時刻 | |
| - Error Type | エラータイプ | Sync/Mapping/Auth |
| - Resolution | 解決アクション | Retry/Ignore/Manual |

---

### Feature 11.4: Advanced Appointment Search & Management
* **Feature Description & User Goal:** Search appointments with multiple criteria and add admin-only tags/notes.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Search Capabilities:
- Client name (Kanji/Kana)
- Phone number
- Email address
- Date range
- Service type
- Staff member
- Booking source
- Tags

#### Component Specification (`Screen: Appointment Management` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Search Bar** | 予約を検索 | Multi-field search |
| **Filter Panel** | | |
| Date Range | 期間 | Calendar picker |
| Staff Filter | スタッフ | Multi-select |
| Service Filter | サービス | Multi-select |
| Source Filter | 予約元 | Direct/External/Online |
| Tag Filter | タグ | Existing tags |
| **Results Table** | | |
| Columns | 日時 \| 顧客 \| サービス \| スタッフ \| 状態 \| タグ | |
| Row Actions | 詳細 \| 編集 \| タグ追加 | Quick actions |
| Bulk Select | Checkboxes | For bulk operations |
| **Appointment Detail Modal** | | |
| Customer Info | 顧客情報 | Link to CRM |
| Service Details | サービス詳細 | With pricing |
| **Admin Section** | 管理者専用 | Highlighted box |
| Tags | タグ管理 | Add/remove tags |
| - Predefined | VIP / 要注意 / 初回 | Quick select |
| - Custom | カスタムタグ | Free text |
| Admin Notes | 管理メモ | Private text area |
| Visibility | スタッフに表示 | Toggle per note |
| **History** | | |
| Change Log | 変更履歴 | Who changed what |
| Source Trail | 予約経路 | Original platform |

#### Tag System:
```typescript
interface AppointmentTag {
  id: string;
  name: string;
  color: string;
  visibility: 'admin' | 'manager' | 'all';
  category: 'system' | 'custom';
}

// Predefined tags
const systemTags = [
  { name: 'VIP', color: 'gold', visibility: 'all' },
  { name: '要注意', color: 'red', visibility: 'manager' },
  { name: '初回', color: 'blue', visibility: 'all' },
  { name: 'トラブル履歴', color: 'orange', visibility: 'admin' }
];
```

---

### Feature 11.5: Service-Specific Booking Rules
* **Feature Description & User Goal:** Configure detailed booking policies per service type including deposits.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Rule Categories:
1. **Booking Window** - How far ahead
2. **Cancellation Policy** - Time limits
3. **Payment Requirements** - Deposits/full payment
4. **Client Restrictions** - New vs existing

#### Component Specification (`Screen: Booking Rules` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Default Rules** | デフォルトルール | Apply to all services |
| **Service Overrides** | サービス別設定 | Expand to configure |
| Service List | Service name + current rules | Edit icon |
| **Rule Editor Modal** | | |
| Service Name | [Service] のルール設定 | Display only |
| **Booking Window** | | |
| Min Notice | 最短予約時間 | Hours before |
| Max Advance | 最大事前予約 | Days ahead |
| **Cancellation Rules** | | |
| Free Cancel | 無料キャンセル期限 | Hours before |
| Cancel Fee | キャンセル料 | Percentage/Fixed |
| No-Show Fee | 無断キャンセル料 | Amount |
| **Payment Settings** | | |
| Payment Required | 事前決済必須 | Toggle |
| Payment Type | 全額 / デポジット | Radio select |
| Deposit Amount | デポジット金額 | Fixed or percentage |
| **Client Rules** | | |
| New Clients | 新規顧客 | Special rules |
| - Require Deposit | デポジット必須 | Toggle |
| - Limited Services | 利用可能サービス | Multi-select |
| **Display Settings** | | |
| Widget Message | 予約時メッセージ | Shown to clients |
| Terms Text | 利用規約 | Rich text editor |

---

### Feature 11.6: Online Booking Widget Configuration
* **Feature Description & User Goal:** Customize the appearance and behavior of the online booking widget.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Customization Options:
1. **Visual Design** - Colors, fonts, layout
2. **Availability Rules** - Widget-specific limits
3. **Content** - Welcome messages, instructions
4. **Conversion Tracking** - Analytics setup

#### Component Specification (`Screen: Widget Settings` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Preview Panel** | ウィジェットプレビュー | Live preview |
| Device Toggle | PC / タブレット / スマホ | Responsive preview |
| **Design Tab** | | |
| Theme Selector | テーマ選択 | Presets + custom |
| Color Pickers | 主要色 / アクセント色 | Brand colors |
| Font Selection | フォント | Japanese fonts |
| Logo Upload | ロゴ画像 | Auto-resize |
| **Content Tab** | | |
| Welcome Message | ウェルカムメッセージ | Rich text |
| Instructions | 予約手順 | Step text |
| Service Descriptions | サービス説明表示 | Toggle |
| Staff Profiles | スタッフ紹介表示 | Toggle |
| **Rules Tab** | | |
| Available Hours | 表示可能時間 | May differ from actual |
| Service Filter | 表示サービス | Hide some services |
| Staff Filter | 表示スタッフ | Hide some staff |
| Booking Limit | 予約制限 | Per client per month |
| **Analytics Tab** | | |
| Conversion Tracking | コンバージョン設定 | |
| - Page Views | ページビュー | Auto-tracked |
| - Booking Starts | 予約開始数 | Funnel step 1 |
| - Completions | 予約完了数 | Funnel complete |
| - Drop-off Points | 離脱ポイント | Where users quit |
| UTM Parameters | UTMパラメータ | Campaign tracking |
| **Embed Code** | | |
| Code Display | 埋め込みコード | Copy button |
| Installation Guide | 設置ガイド | Step by step |

#### Widget Analytics Data:
```typescript
interface WidgetAnalytics {
  views: number;
  uniqueVisitors: number;
  bookingStarts: number;
  bookingCompletions: number;
  conversionRate: number;
  dropOffPoints: {
    serviceSelection: number;
    dateSelection: number;
    confirmation: number;
  };
  averageTimeToBook: number; // seconds
  popularServices: ServiceRanking[];
  popularTimes: TimeSlotRanking[];
}
```

---

## 3. Out of Scope for this Epic (MVP)
* SMS appointment reminders
* Voice booking integration
* AI-powered scheduling optimization
* Multi-location calendar sync
* Third-party calendar exports (Google, Apple)
* Automated conflict resolution
* Dynamic pricing rules
* Group booking management
* Equipment/room resource scheduling
* Video consultation bookings

## 4. Technical Considerations & Dependencies

### Database Schema Extensions:
```sql
-- Calendar templates
CREATE TABLE calendar_templates (
  id UUID PRIMARY KEY,
  salon_id UUID,
  name VARCHAR(255),
  type VARCHAR(50), -- weekly, seasonal, event
  schedule_data JSONB,
  created_at TIMESTAMP
);

-- Recurring appointments
CREATE TABLE recurring_appointments (
  id UUID PRIMARY KEY,
  client_id UUID,
  pattern JSONB, -- Complex recurrence rules
  next_occurrence DATE,
  end_condition JSONB,
  status VARCHAR(50)
);

-- Blackout periods
CREATE TABLE blackout_periods (
  id UUID PRIMARY KEY,
  salon_id UUID,
  type VARCHAR(50),
  start_datetime TIMESTAMP,
  end_datetime TIMESTAMP,
  affected_resources JSONB,
  reason TEXT
);

-- Appointment tags
CREATE TABLE appointment_tags (
  appointment_id UUID,
  tag_id UUID,
  added_by UUID,
  added_at TIMESTAMP,
  PRIMARY KEY (appointment_id, tag_id)
);

-- Service booking rules
CREATE TABLE service_booking_rules (
  service_id UUID PRIMARY KEY,
  booking_window JSONB,
  cancellation_policy JSONB,
  payment_requirements JSONB,
  client_restrictions JSONB
);
```

### API Endpoints:
- `GET/POST/PUT /api/v1/admin/calendar/templates`
- `POST /api/v1/admin/calendar/blackouts`
- `GET/PUT /api/v1/admin/integrations/kanzashi`
- `GET /api/v1/admin/appointments/search`
- `PUT /api/v1/admin/services/{id}/booking-rules`
- `GET/PUT /api/v1/admin/widget/settings`
- `GET /api/v1/admin/widget/analytics`

### Performance Requirements:
- Template application: <5 seconds for month
- Appointment search: <1 second for 10k records
- Widget load time: <2 seconds
- Integration sync: <30 seconds for day

### Real-time Considerations:
- Capacity changes broadcast immediately
- Blackout updates reflect instantly
- Widget availability real-time accurate
- Integration sync status live updates