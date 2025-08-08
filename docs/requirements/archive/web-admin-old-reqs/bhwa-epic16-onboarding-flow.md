# PRD: EPIC 16 - Web Admin Onboarding Flow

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
* **Modality:** This epic is exclusively for the **Web Admin Portal (Desktop)** for initial salon setup.
* **Access Control:** Accessible to salon owners/admins on first login after account creation.

## 1. Epic Overview

This epic defines the comprehensive onboarding flow for new BeautyHub salons accessing the Web Admin portal for the first time. The wizard-based system guides owners through business profile setup, required configurations based on their payment preferences (cash-only vs digital payments), optional feature setup, and data import capabilities. It includes sample data for learning, validation checkpoints before going live, different paths based on subscription tiers, and post-onboarding tracking with a persistent dashboard widget. The system ensures salons are properly configured before accepting real bookings or payments.

---

## 2. Features within this Epic

### Feature 16.1: Onboarding Wizard Structure
* **Feature Description & User Goal:** Guide new salon owners through setup with a clear, step-by-step wizard interface.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Wizard Flow:
1. **Welcome & Overview**
2. **Business Profile** (Required)
3. **Payment Setup** (Branching path)
4. **Service Catalog** (Optional)
5. **Staff Setup** (Optional for solo)
6. **Booking Configuration** (Required for online)
7. **Store Web App** (Optional)
8. **Review & Go Live**

#### Component Specification (`Screen: Onboarding Welcome` - Web Admin):

| Element Type | Content/Label (Japanese First) | Key Attributes/Behavior |
|:-------------|:------------------------------|:------------------------|
| **Welcome Message** | BeautyHubへようこそ！ | Large heading |
| **Salon Name** | [サロン名]様 | Personalized |
| **Overview Text** | セットアップを始めましょう | Encouraging tone |
| **Progress Overview** | | |
| Setup Time | 所要時間: 約15-30分 | Expectation setting |
| Required Steps | 必須: 3ステップ | Visual count |
| Optional Steps | オプション: 4ステップ | Different color |
| **Quick Actions** | | |
| Import Data | データをインポート | Skip manual entry |
| Watch Tutorial | チュートリアルを見る | Video modal |
| **Start Button** | セットアップを開始 | Primary CTA |
| Skip Link | 後で設定する | Top right |

#### Wizard Navigation Component:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Progress Bar** | Top of screen | Shows completion % |
| **Step Indicators** | | |
| Completed | ✓ チェックマーク | Green |
| Current | 現在のステップ | Blue highlight |
| Required | * 必須 | Red asterisk |
| Optional | オプション | Gray text |
| **Navigation** | | |
| Back | 戻る | Always visible |
| Next | 次へ | When valid |
| Skip | このステップをスキップ | If optional |
| Save & Exit | 保存して終了 | Saves progress |

---

### Feature 16.2: Business Profile Setup (Required)
* **Feature Description & User Goal:** Complete essential business information for legal and operational requirements.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Required Business Information:
- Business name (Japanese & English)
- Business registration number
- Address and contact details
- Operating hours
- Owner information

#### Component Specification (`Step: Business Profile` - Wizard):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Step Header** | ステップ 1/8: 事業者情報 | Required badge |
| **Form Sections** | | |
| **Basic Information** | | |
| Salon Name (JP) | サロン名 (必須) | Pre-filled if exists |
| Salon Name (EN) | サロン名 (英語) | Optional |
| Registration # | 事業者登録番号 | T + 13 digits |
| **Contact Details** | | |
| Phone | 電話番号 (必須) | Main number |
| Email | メールアドレス (必須) | Admin email |
| **Address** | | |
| Postal Code | 郵便番号 | Auto-fills city |
| Prefecture | 都道府県 | Dropdown |
| Address Fields | 市区町村、番地 | Required |
| **Operating Hours** | | |
| Quick Template | テンプレート: 一般的な営業時間 | 10:00-20:00 |
| Day Grid | 月-日 with toggles | Open/closed |
| Holiday Setting | 定休日 | Multi-select |
| **Validation** | | |
| Save Progress | 自動保存 | Every 30 seconds |
| Completion Check | All required filled | Shows errors |

---

### Feature 16.3: Payment Setup with Branching Paths
* **Feature Description & User Goal:** Configure payment preferences with different paths for cash-only vs digital payments.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Payment Paths:
1. **Cash Only** - Simplified setup
2. **Digital Payments** - Stripe Connect flow
3. **External Gateway** - Manual configuration

#### Component Specification (`Step: Payment Setup` - Wizard):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Step Header** | ステップ 2/8: 決済設定 | Required |
| **Payment Choice** | 決済方法を選択 | |
| **Option Cards** | | |
| Cash Only Card | 現金決済のみ | Simplest path |
| - Description | レジ機能のみ使用 | |
| - Requirements | 特別な設定不要 | Green check |
| Digital Card | カード決済対応 | Recommended |
| - Description | Stripe決済を利用 | |
| - Requirements | 本人確認が必要 | Info icon |
| External Card | 外部決済サービス | Advanced |
| - Description | 既存の決済端末を使用 | |
| - Warning | 自動連携なし | Yellow alert |
| **Continue Button** | 選択して続行 | Opens sub-flow |

#### Digital Payment Sub-flow:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Stripe Connect** | Stripe接続設定 | |
| Connect Button | Stripeアカウントを接続 | OAuth flow |
| **Required Steps** | | |
| 1. Business Info | 事業者情報の確認 | Via Stripe |
| 2. Bank Account | 振込先口座の登録 | |
| 3. Identity | 本人確認 | KYC process |
| **Test Payment** | | |
| Info Box | テスト決済が必要です | Explanation |
| Test Amount | ¥1 | Minimum amount |
| Test Button | テスト決済を実行 | Opens Stripe |
| Success | ✓ テスト成功 | Auto-refunded |

---

### Feature 16.4: Optional Setup Steps
* **Feature Description & User Goal:** Configure optional features that can be completed later.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Optional Configurations:
1. **Service Catalog** - Add services
2. **Product Catalog** - Add products
3. **Staff Setup** - For multi-staff salons
4. **Store Web App** - Online presence

#### Component Specification (`Step: Service Catalog` - Optional):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Step Header** | ステップ 3/8: サービス設定 (オプション) | |
| **Quick Actions** | | |
| Use Templates | テンプレートから選択 | Common services |
| Import CSV | CSVをインポート | Bulk add |
| Add Manually | 手動で追加 | One by one |
| **Template Selection** | | |
| Salon Type | サロンタイプ | Hair/Nail/Beauty |
| Service List | Common services shown | Checkboxes |
| - Cut | カット ¥5,000 | Pre-configured |
| - Color | カラー ¥8,000 | With duration |
| Apply Template | テンプレートを適用 | Adds selected |
| **Import Option** | | |
| Download Template | テンプレートをダウンロード | CSV format |
| File Upload | ファイルを選択 | Drag & drop |
| Validation | 5件のエラー | Show issues |
| **Skip Option** | | |
| Skip Button | 後で設定する | Continue without |
| Note | サービスはいつでも追加できます | Reassurance |

---

### Feature 16.5: Sample Data & Testing Environment
* **Feature Description & User Goal:** Provide sample data for learning and testing before going live.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Sample Data Includes:
- 5 generic services
- 10 generic products
- Sample Store Web App content
- No historical transactions

#### Component Specification (`Modal: Sample Data Loaded` - Post-Setup):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Notification** | サンプルデータを準備しました | Success message |
| **What's Included** | | |
| Services | サービス: 5件 | Generic examples |
| Products | 商品: 10件 | Various categories |
| Store Content | ストアサンプル | Preview ready |
| **Actions Available** | | |
| Explore | サンプルを確認 | View in system |
| Customize | カスタマイズ | Edit samples |
| Remove Later | 後で削除 | From dashboard |
| **Tutorial Links** | | |
| How to Edit | 編集方法 | Video tutorial |
| Best Practices | ベストプラクティス | Documentation |

#### Dashboard Sample Data Widget:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Widget Header** | サンプルデータ | Persistent until removed |
| Status | アクティブ | Yellow indicator |
| **Quick Stats** | | |
| Items | サービス: 5, 商品: 10 | Counts |
| **Actions** | | |
| View All | すべて表示 | Opens list |
| Remove All | すべて削除 | One-click removal |
| **Confirmation** | サンプルデータを削除しますか？ | Modal |
| Warning | この操作は取り消せません | Red text |
| Confirm | 削除する | Removes all |

---

### Feature 16.6: Go-Live Validation & Checklist
* **Feature Description & User Goal:** Ensure all requirements are met before accepting real bookings/payments.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Validation Requirements:
- Business profile complete
- Payment method configured
- Test payment successful (if digital)
- Booking policies set (if online bookings)
- Test booking completed

#### Component Specification (`Step: Review & Go Live` - Final):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Checklist Header** | 運用開始前の確認 | Final review |
| **Required Items** | 必須項目 | Must be green |
| Business Profile | ✓ 事業者情報 | Completed |
| Payment Setup | ✓ 決済設定 | Cash or Stripe |
| Test Payment | ✓ テスト決済 (¥1) | If digital |
| Booking Policies | ⚠️ 予約ポリシー | If online |
| **Optional Items** | 推奨項目 | Can be yellow |
| Services | ⚠️ サービス: 5件 | Added |
| Staff | ✗ スタッフ: 未設定 | Not required |
| Store Setup | ⚠️ ストア: サンプルのみ | Customizable |
| **Test Requirements** | | |
| Test Booking | テスト予約を作成 | Required button |
| - Create Test | テスト予約を作成 | Opens modal |
| - Verify | 予約を確認 | In calendar |
| - Complete | ✓ テスト完了 | Marks done |
| **Go Live Action** | | |
| Final Review | All requirements met | Green checks |
| Activate | 運用を開始する | Big button |
| Confirmation | 本番環境で運用を開始します | Modal |

---

### Feature 16.7: Post-Onboarding Dashboard Integration
* **Feature Description & User Goal:** Track onboarding completion and encourage optional setup completion.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Dashboard Features:
- Completion percentage
- Remaining optional steps
- Quick action buttons
- Re-run onboarding option

#### Component Specification (`Widget: Onboarding Status` - Dashboard):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Widget Header** | セットアップ状況 | Collapsible |
| **Progress Ring** | 75% 完了 | Visual progress |
| **Status Summary** | | |
| Required | 必須: 3/3 ✓ | All complete |
| Optional | オプション: 2/4 | Pending items |
| **Pending Items** | 未完了の項目 | Actionable list |
| - Staff Setup | スタッフ設定 | → 設定する |
| - Notifications | 通知テンプレート | → 設定する |
| **Quick Actions** | | |
| Import Data | データインポート | If not done |
| Watch Tutorials | チュートリアル | Help videos |
| **Settings** | | |
| Hide Widget | このウィジェットを非表示 | User choice |
| Re-run Setup | セットアップを再実行 | Start over |

#### Reminder System:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Reminder Frequency** | After 3, 7, 14 days | Decreasing |
| **Reminder Banner** | Top of dashboard | Dismissible |
| Message | 残り2つの設定で完了です | Encouraging |
| Action | 今すぐ完了する | Links to items |
| Dismiss | 後で通知 | Snoozes reminder |

---

### Feature 16.8: Subscription Tier Variations
* **Feature Description & User Goal:** Adjust onboarding depth based on subscription plan.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Tier Differences:
1. **Basic** - Essential features only
2. **Professional** - Full feature set
3. **Enterprise** - Advanced configurations

#### Onboarding Variations:

| Feature | Basic | Professional | Enterprise |
|:--------|:------|:-------------|:-----------|
| Service Catalog | Optional | Recommended | Required |
| Product Catalog | Hidden | Optional | Recommended |
| Staff Setup | Hidden | Optional | Required |
| Store Web App | Hidden | Optional | Included |
| Integrations | Limited | Kanzashi | All |
| Analytics Setup | Hidden | Basic | Advanced |

#### Component Adaptation:
```typescript
interface OnboardingFlow {
  getSteps(tier: SubscriptionTier): OnboardingStep[] {
    const baseSteps = ['welcome', 'business', 'payment'];
    
    switch(tier) {
      case 'basic':
        return [...baseSteps, 'services', 'goLive'];
      case 'professional':
        return [...baseSteps, 'services', 'products', 'staff', 'store', 'goLive'];
      case 'enterprise':
        return [...baseSteps, 'services', 'products', 'staff', 'store', 'integrations', 'analytics', 'goLive'];
    }
  }
}
```

---

## 3. Out of Scope for this Epic (MVP)
* AI-powered setup recommendations
* Industry benchmark comparisons
* Competitor analysis during setup
* Automated service/product suggestions
* Multi-location setup wizard
* Team collaboration during onboarding
* Video conference support options
* Marketplace for service templates
* Integration with existing POS systems
* Custom branding during onboarding

## 4. Technical Considerations & Dependencies

### Database Schema:
```sql
-- Onboarding progress tracking
CREATE TABLE onboarding_progress (
  salon_id UUID PRIMARY KEY,
  current_step VARCHAR(50),
  completed_steps JSONB,
  optional_steps_completed JSONB,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  tier VARCHAR(20),
  sample_data_loaded BOOLEAN DEFAULT false
);

-- Onboarding checklist
CREATE TABLE onboarding_checklist (
  salon_id UUID,
  item_key VARCHAR(100),
  required BOOLEAN,
  completed BOOLEAN,
  completed_at TIMESTAMP,
  PRIMARY KEY (salon_id, item_key)
);

-- Sample data flags
CREATE TABLE sample_data (
  salon_id UUID,
  entity_type VARCHAR(50), -- service/product/content
  entity_id UUID,
  is_sample BOOLEAN DEFAULT true,
  PRIMARY KEY (salon_id, entity_id)
);
```

### State Management:
```typescript
interface OnboardingState {
  currentStep: number;
  completedSteps: string[];
  skippedSteps: string[];
  requiredSteps: string[];
  validationErrors: Record<string, string[]>;
  importResults: ImportResult[];
  testResults: {
    payment: boolean;
    booking: boolean;
  };
}
```

### Performance Requirements:
* Step navigation: <500ms
* Import validation: <3 seconds for 1000 rows
* Sample data creation: <5 seconds
* Progress save: <1 second
* Go-live validation: <2 seconds

### Security Considerations:
* Secure storage of partial data
* Validation at each step
* Prevent skipping critical steps
* Audit trail of setup choices
* Test payment security