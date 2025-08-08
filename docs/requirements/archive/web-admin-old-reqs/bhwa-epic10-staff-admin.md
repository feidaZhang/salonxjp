# PRD: EPIC 10 - Staff & Role Administration (Web Admin)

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
* **Access Control:** All features require admin authentication and role-based permissions.

## 1. Epic Overview

This epic provides comprehensive staff management capabilities through the Web Admin portal, extending beyond the iPad app's functionality. It enables salon owners to invite and onboard staff via email, create custom roles with granular permissions, manage detailed staff profiles including emergency contacts, track login activity with device management, perform bulk schedule operations, set performance goals with KPIs, and maintain compliance with Japanese data regulations. The system includes advanced analytics, audit trails, and privacy controls to ensure secure and efficient staff administration.

---

## 2. Features within this Epic

### Feature 10.1: Staff Invitation & Onboarding
* **Feature Description & User Goal:** Enable salon owners to invite new staff members via email and guide them through account activation.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Invitation Process:
1. Admin clicks "新しいスタッフを招待" (Invite New Staff)
2. Enters staff email and assigns initial role
3. System sends invitation email
4. Staff clicks link (valid for 72 hours)
5. Staff creates password and completes profile
6. Account activated and ready for iPad login

#### Component Specification (`Modal: Invite Staff` - Web Admin):

| Element Type | Content/Label (Japanese First) | Key Attributes/Behavior |
|:-------------|:------------------------------|:------------------------|
| **Header** | スタッフを招待 | Close button (X) |
| **Invitation Form** | | |
| Input | メールアドレス | Required, email validation |
| Input | 氏名（フルネーム） | Required for invitation |
| Dropdown | 役割を選択 | Role templates |
| DatePicker | 開始日 | Optional, defaults to today |
| TextArea | 招待メッセージ（任意） | Custom welcome message |
| **Preview Section** | | |
| Email Preview | 招待メールプレビュー | Shows email template |
| **Actions** | | |
| Cancel | キャンセル | |
| Send | 招待を送信 | Creates pending user |

#### Invitation Email Template:
```
件名: BeautyHubへの招待 - [サロン名]

[スタッフ名]様

[サロン名]のBeautyHubシステムへご招待いたします。

以下のリンクから、アカウントの設定を完了してください：
[アクティベーションリンク]

このリンクは72時間有効です。

役割: [割り当てられた役割]
開始日: [開始日]

[カスタムメッセージ]

ご不明な点がございましたら、管理者までお問い合わせください。

よろしくお願いいたします。
[サロン名]
```

#### Verification Process:
1. Staff clicks activation link
2. `Screen: Account Setup` loads
3. Staff enters:
   - Password (with strength indicator)
   - Password confirmation
   - Phone number
   - Emergency contact
4. Reviews assigned permissions
5. Completes activation

---

### Feature 10.2: Enhanced Role Management
* **Feature Description & User Goal:** Manage roles with templates and detailed permission controls.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Role Templates (Extending EPIC 6):
1. **オーナー** (Owner) - Full system access
2. **マネージャー** (Manager) - Operational + analytics
3. **シニアスタイリスト** (Senior Stylist) - Standard + some admin
4. **ジュニアスタイリスト** (Junior Stylist) - Basic operations
5. **受付** (Receptionist) - Front desk only
6. **研修生** (Trainee) - Limited access

#### Component Specification (`Screen: Role Management` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Page Header** | 役割管理 | Breadcrumb navigation |
| **Role List** | | |
| Table Headers | 役割名 \| スタッフ数 \| 権限 \| アクション | Sortable |
| System Roles | Lock icon indicator | Non-editable |
| Custom Roles | Editable rows | Edit/Duplicate/Delete |
| **Add Button** | + 新しい役割を作成 | Opens creation modal |
| **Bulk Actions** | | |
| Export | 役割をエクスポート | JSON format |
| Import | テンプレートをインポート | From BeautyHub library |

#### Enhanced Permission Matrix:
```typescript
interface ExtendedPermissions {
  // Base permissions from EPIC 6
  calendar: Permission;
  appointments: Permission;
  customers: Permission;
  pos: Permission;
  
  // Web Admin exclusive
  analytics: {
    viewOwn: boolean;
    viewAll: boolean;
    exportData: boolean;
  };
  staff: {
    viewProfiles: boolean;
    editSchedules: boolean;
    viewPerformance: boolean;
    manageRoles: boolean;
  };
  settings: {
    businessProfile: boolean;
    integrations: boolean;
    billing: boolean;
  };
}
```

---

### Feature 10.3: Comprehensive Staff Profile Management
* **Feature Description & User Goal:** Manage detailed staff profiles with privacy controls and emergency contacts.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Profile Information Structure:
1. **Public Information** (Visible to all staff):
   - Name, role, profile photo
   - Work schedule
   - Service specialties

2. **Private Information** (Manager+ only):
   - Personal phone, email
   - Emergency contacts
   - Address
   - Performance data
   - Salary information (future)

3. **Sensitive Information** (Owner only):
   - Login history
   - Device information
   - Disciplinary records

#### Component Specification (`Screen: Staff Profile Detail` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Header** | スタッフ詳細: [名前] | Back to list button |
| **Status Badge** | アクティブ / 休職中 / 退職 | Color-coded |
| **Tab Navigation** | 基本情報 \| スケジュール \| パフォーマンス \| アクセス履歴 | |
| **Basic Info Tab** | | |
| Profile Photo | 150x150px | Upload/change |
| Input Fields | 氏名、メール、電話番号 | Editable |
| Role Selector | 役割: [Dropdown] | Change with confirmation |
| **Emergency Contacts** | | |
| Section Header | 緊急連絡先 | Required |
| Contact 1 | 名前、関係、電話番号 | Primary contact |
| Contact 2 | 名前、関係、電話番号 | Secondary (optional) |
| **Privacy Settings** | | |
| Toggle | プロフィールを他のスタッフに表示 | Default: ON |
| Checkboxes | 表示する情報を選択 | Granular control |

---

### Feature 10.4: Login History & Device Management
* **Feature Description & User Goal:** Track staff access patterns and manage device authorization.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Tracked Information:
- Login timestamp (JST)
- Device type and ID
- IP address
- Location (approximate)
- Session duration
- Failed login attempts

#### Component Specification (`Tab: Access History` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Filter Bar** | | |
| DateRange | 期間を選択 | Last 30 days default |
| Dropdown | デバイスタイプ | All/iPad/Browser |
| Search | IPアドレスで検索 | Optional |
| **Login Table** | | |
| Columns | 日時 \| デバイス \| IPアドレス \| 継続時間 \| ステータス | |
| Row Actions | セッションを終了 | Force logout |
| **Active Sessions** | | |
| Card List | Currently active devices | |
| - Device Info | iPad (Device ID) | Model info |
| - Last Activity | 最終アクティビティ: 5分前 | Real-time |
| - Action | 強制ログアウト | Immediate effect |
| **Security Actions** | | |
| Button | すべてのセッションを終了 | Logout all devices |
| Button | パスワードをリセット | Force password change |

---

### Feature 10.5: Advanced Schedule Management
* **Feature Description & User Goal:** Efficient bulk schedule operations and holiday management.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Bulk Operations:
1. Copy schedule patterns between weeks/months
2. Apply schedule templates
3. Bulk holiday assignments
4. Mass schedule updates

#### Component Specification (`Screen: Schedule Management` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **View Toggle** | 週表示 \| 月表示 \| スタッフ別 | Different perspectives |
| **Bulk Actions Bar** | | |
| Button | スケジュールをコピー | Opens copy modal |
| Button | テンプレートを適用 | Saved patterns |
| Button | 休日を一括設定 | Multiple staff |
| **Copy Schedule Modal** | | |
| Source | コピー元の週を選択 | Week picker |
| Destination | コピー先の期間 | Date range |
| Staff Selection | 対象スタッフ | Multi-select |
| Options | 休憩時間を含む | Checkbox |
| Preview | 変更のプレビュー | Before applying |
| **Holiday Management** | | |
| Calendar View | Holiday overlay | Visual indicators |
| Quick Add | 休暇を追加 | Right-click on date |
| Approval Status | 承認済み / 保留中 | For future workflow |

---

### Feature 10.6: Performance Goals & Analytics
* **Feature Description & User Goal:** Set KPIs and track detailed performance metrics beyond iPad dashboard.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### KPI Categories:
1. **売上目標** (Revenue Goals)
   - Monthly/weekly targets
   - Service vs product split
   - Growth percentages

2. **稼働率目標** (Utilization Goals)
   - Capacity utilization targets
   - Booking conversion rates
   - Client retention goals

3. **カスタムKPI** (Custom KPIs)
   - Admin-defined metrics
   - Formula-based calculations

#### Component Specification (`Tab: Performance` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Goal Setting Section** | | |
| Period Selector | 目標期間 | Month/Quarter/Year |
| **Revenue Goals** | | |
| Input | 月間売上目標 | ¥ amount |
| Slider | サービス/商品比率 | 70/30 default |
| Input | 成長率目標 | % vs previous |
| **Utilization Goals** | | |
| Input | 稼働率目標 | 75% default |
| Input | リピート率目標 | 60% default |
| **Performance Dashboard** | | |
| Chart Type | 折れ線グラフ \| 棒グラフ | Toggle view |
| Metrics Cards | Actual vs Goal | Visual indicators |
| Trend Analysis | 過去3ヶ月の推移 | With projections |
| **Export Section** | | |
| Button | レポートをダウンロード | CSV/PDF options |
| Schedule | 自動レポート設定 | Weekly/Monthly |

#### API Specifications:

##### GET /api/v1/admin/staff/{id}/performance
**Request:**
```json
{
  "staffId": "uuid",
  "startDate": "2025-06-01",
  "endDate": "2025-06-30",
  "metrics": ["revenue", "utilization", "retention", "custom_kpis"]
}
```

**Response:**
```json
{
  "performance": {
    "revenue": {
      "actual": 580000,
      "goal": 600000,
      "achievement": 0.97,
      "breakdown": {
        "services": 420000,
        "products": 160000
      }
    },
    "utilization": {
      "actual": 0.72,
      "goal": 0.75,
      "peakHours": { "14:00-17:00": 0.95 },
      "slowHours": { "10:00-12:00": 0.45 }
    },
    "clientMetrics": {
      "newClients": 12,
      "returningClients": 45,
      "retentionRate": 0.65,
      "averageTicket": 9500
    }
  }
}
```

---

### Feature 10.7: Audit Trail & Compliance
* **Feature Description & User Goal:** Maintain comprehensive logs and ensure data compliance.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Audit Trail Coverage:
- Profile changes
- Role modifications
- Schedule updates
- Permission changes
- Data exports
- Account deactivations

#### Data Retention Policy:
- Active staff: All data retained
- Terminated staff: 3 years (Japanese law)
- Login history: 1 year
- Performance data: 5 years
- Audit logs: 7 years

#### Component Specification (`Screen: Audit Log` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Filter Options** | | |
| Date Range | 期間 | Required |
| Staff Selector | スタッフ | Optional |
| Action Type | アクションタイプ | Dropdown |
| **Log Table** | | |
| Columns | 日時 \| 実行者 \| 対象 \| アクション \| 詳細 | |
| Row Expansion | 詳細を表示 | JSON diff view |
| **Compliance Section** | | |
| Info Box | データ保持ポリシー | Legal requirements |
| Button | 退職者データをアーカイブ | Manual trigger |
| Export | コンプライアンスレポート | For auditors |

---

## 3. Out of Scope for this Epic (MVP)
* Payroll/compensation management
* Time clock functionality
* Benefits administration
* Training/certification tracking
* Performance review workflows
* Shift bidding/swapping
* Multi-location staff sharing
* Background check integration
* Biometric data collection
* Staff mobile app

## 4. Technical Considerations & Dependencies

### Database Schema Extensions:
```sql
-- Staff invitations
CREATE TABLE staff_invitations (
  id UUID PRIMARY KEY,
  email VARCHAR(255),
  token VARCHAR(255) UNIQUE,
  role_id UUID,
  expires_at TIMESTAMP,
  accepted_at TIMESTAMP
);

-- Login sessions
CREATE TABLE staff_sessions (
  id UUID PRIMARY KEY,
  staff_id UUID,
  device_id VARCHAR(255),
  device_type VARCHAR(50),
  ip_address INET,
  started_at TIMESTAMP,
  last_activity TIMESTAMP,
  ended_at TIMESTAMP
);

-- Performance goals
CREATE TABLE staff_goals (
  id UUID PRIMARY KEY,
  staff_id UUID,
  period_start DATE,
  period_end DATE,
  goals JSONB, -- Flexible KPI structure
  created_by UUID
);

-- Audit log
CREATE TABLE audit_log (
  id UUID PRIMARY KEY,
  actor_id UUID,
  action VARCHAR(100),
  entity_type VARCHAR(50),
  entity_id UUID,
  changes JSONB,
  ip_address INET,
  created_at TIMESTAMP
);
```

### Security Considerations:
* Role-based access control (RBAC) at API level
* Invitation tokens expire after 72 hours
* Session management with JWT
* Force logout capability
* Audit trail for all modifications

### Performance Requirements:
* Staff list load: <1 second for 50 staff
* Schedule bulk copy: <3 seconds
* Analytics calculation: <2 seconds
* Export generation: <5 seconds

### API Integration:
* Shared authentication with iPad app
* Real-time updates via WebSocket
* Bulk operations via job queue
* Export via background jobs