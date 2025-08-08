# PRD: EPIC 14 - Integration & Payment Configuration (Web Admin)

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
* **Access Control:** Features require admin authentication with appropriate permissions.

## 1. Epic Overview

This epic provides comprehensive payment and integration configuration through the Web Admin portal. It enables salon owners to complete Stripe Connect onboarding for card payments or operate cash-only, configure payout schedules, manage integration credentials for Kanzashi and LINE, monitor payment reconciliation with automated daily settlement reports, track all fees as a single MDR rate, handle refunds and chargebacks, maintain PCI compliance, and test all configurations in a staging environment. The system supports flexible payment options while ensuring accurate financial reconciliation and regulatory compliance.

---

## 2. Features within this Epic

### Feature 14.1: Payment Gateway Configuration
* **Feature Description & User Goal:** Configure payment processing with Stripe Connect or operate cash-only.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Payment Setup Options:
1. **Stripe Connect** - Full payment processing
2. **Cash Only** - No card processing
3. **External Gateway** - Own payment solution

#### Component Specification (`Screen: Payment Configuration` - Web Admin):

| Element Type | Content/Label (Japanese First) | Key Attributes/Behavior |
|:-------------|:------------------------------|:------------------------|
| **Payment Method Selection** | 決済方法の選択 | |
| Radio Options | | |
| - Stripe | Stripeで決済 (推奨) | Shows onboarding |
| - Cash Only | 現金のみ | Skips Stripe setup |
| - External | 外部決済サービス | Manual config |
| **Stripe Connect Section** | | |
| Status Badge | 未接続 / 接続済み / 保留中 | Visual indicator |
| Connect Button | Stripeアカウントを接続 | OAuth flow |
| **Onboarding Steps** | | |
| 1. Business Info | 事業者情報 | Via Stripe |
| 2. Bank Account | 振込先口座 | For payouts |
| 3. Identity | 本人確認 | KYC process |
| 4. Review | 確認・承認 | Final step |
| **Connected Account Info** | | |
| Account ID | acct_xxxxx | Read-only |
| Business Name | 登録事業者名 | From Stripe |
| Status | アクティブ | Green check |
| **Payout Configuration** | | |
| Schedule | 入金スケジュール | |
| - Daily | 毎日 | Default |
| - Weekly | 週次 (月曜日) | Select day |
| - Monthly | 月次 (1日) | Select date |
| **Fee Display** | | |
| MDR Rate | 決済手数料: 3.0% | Total rate only |
| Note | Stripe利用料を含む | Clarification |

#### Cash-Only Configuration:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Cash Setup** | 現金決済設定 | Simplified flow |
| Confirmation | 現金のみで運営 | Checkbox |
| Warning | カード決済は利用できません | Yellow alert |
| **Features Available** | | |
| POS | ✓ POSシステム | |
| Receipt | ✓ レシート発行 | |
| Reports | ✓ 売上レポート | |
| **Continue** | 設定を完了 | No Stripe needed |

#### External Gateway Option:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **External Config** | 外部決済の設定 | |
| Provider Name | 決済サービス名 | Free text |
| Notes | 統合に関する注意 | Warning text |
| - Manual Entry | 手動で売上入力が必要 | |
| - No Auto Sync | 自動同期なし | |

---

### Feature 14.2: Integration Management Hub
* **Feature Description & User Goal:** Centralized management for all third-party integrations.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Current Integrations:
1. **Kanzashi** - Booking platforms
2. **LINE** - Messaging API
3. **Stripe** - Payments

#### Component Specification (`Screen: Integrations` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Integration Cards** | 連携サービス | Grid layout |
| **Kanzashi Card** | | |
| Logo | Kanzashi logo | |
| Status | 接続状態: アクティブ | Green/Red |
| Last Sync | 最終同期: 5分前 | Live update |
| Config Button | 設定 | Opens details |
| **LINE Card** | | |
| Logo | LINE logo | |
| Status | 接続状態: アクティブ | |
| Messages Sent | 今月: 156通 | Usage stats |
| Config Button | 設定 | Opens details |
| **Integration Detail Modal** | | |
| **Credentials** | 認証情報 | |
| API Key | APIキー | Masked input |
| Secret | シークレット | Masked input |
| Test Button | 接続テスト | Validates |
| **Webhook Config** | | |
| Webhook URL | [Copy button] | Read-only |
| Events | 受信イベント | Checkboxes |
| **Activity Log** | | |
| Recent Activity | 最近のアクティビティ | Last 50 |
| - Timestamp | 日時 | |
| - Event | イベント | Success/Error |
| - Details | 詳細 | Expandable |
| **Error Handling** | | |
| Retry Failed | 失敗を再試行 | Manual retry |
| Clear Errors | エラーをクリア | Reset status |

---

### Feature 14.3: Payment Reconciliation & Settlement
* **Feature Description & User Goal:** Match POS transactions with Stripe payouts and generate settlement reports.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Reconciliation Features:
- Automatic transaction matching
- Daily settlement reports
- Refund/chargeback tracking
- Export for accounting

#### Component Specification (`Screen: Payment Reconciliation` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Date Selector** | 期間を選択 | Default: Today |
| **Daily Summary** | 日次サマリー | |
| POS Total | POS売上: ¥125,000 | From EOD |
| Stripe Captured | Stripe決済: ¥80,000 | Confirmed |
| Cash Sales | 現金売上: ¥45,000 | From POS |
| **Match Status** | 照合状態 | |
| Matched | 一致: ¥79,000 | Green |
| Unmatched | 不一致: ¥1,000 | Red alert |
| Pending | 保留中: ¥0 | Processing |
| **Transaction List** | 取引一覧 | |
| Columns | 時刻 \| 金額 \| 方法 \| Stripe ID \| 状態 | |
| Row Actions | 詳細 \| 手動照合 | For unmatched |
| **Refunds Section** | 返金 | |
| Refund Count | 返金: 2件 | |
| Refund Total | 返金額: -¥8,000 | |
| **Fees Summary** | 手数料サマリー | |
| Gross Sales | 総売上: ¥80,000 | |
| MDR Fees | 決済手数料: -¥2,400 | 3.0% |
| Net Amount | 純売上: ¥77,600 | |
| **Settlement Report** | 決済レポート | |
| Generate | レポート生成 | Auto at EOD |
| Format | PDF / CSV / Excel | Export options |
| Email | メール送信 | To accounting |

#### Automatic EOD Settlement:
```typescript
interface SettlementReport {
  date: Date;
  posTotal: number;
  stripeTotal: number;
  cashTotal: number;
  refunds: RefundRecord[];
  fees: {
    mdrRate: 0.03; // 3%
    totalFees: number;
  };
  netSettlement: number;
  matchStatus: 'matched' | 'discrepancy';
  discrepancyAmount?: number;
}
```

#### Manual Reconciliation Modal:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Unmatched Transaction** | 不一致の取引 | |
| POS Record | POS記録 | Amount, time |
| Search Stripe | Stripe取引を検索 | By amount/time |
| Suggested Matches | 候補 | Similar amounts |
| Manual Link | 手動でリンク | Select & confirm |
| Mark as Cash | 現金として記録 | If no Stripe match |

---

### Feature 14.4: Compliance & Security Dashboard
* **Feature Description & User Goal:** Monitor PCI compliance and security status.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Compliance Features:
- PCI compliance status
- Security audit logs
- Data access tracking
- Regulatory requirements

#### Component Specification (`Screen: Security & Compliance` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Compliance Status** | コンプライアンス状態 | |
| PCI Badge | PCI準拠 ✓ | Via Stripe |
| Last Check | 最終確認: 2025-06-19 | Auto-updated |
| Certificate | 証明書を表示 | PDF download |
| **Security Audit Log** | セキュリティ監査ログ | |
| Filter | イベントタイプ | Payment/Access/Data |
| Log Entries | 最近のイベント | Last 90 days |
| - Timestamp | 日時 | JST |
| - Event | イベント | Payment processed |
| - User | ユーザー | Who initiated |
| - IP Address | IPアドレス | For tracking |
| **Data Sharing** | データ共有状況 | |
| Stripe | Stripe: 決済データのみ | Required |
| Kanzashi | Kanzashi: 予約データ | If connected |
| LINE | LINE: 顧客名、電話番号 | For messaging |
| **Export Audit** | 監査エクスポート | |
| Date Range | 期間を選択 | Required |
| Export | ログをエクスポート | CSV format |

---

### Feature 14.5: Staging Environment & Testing
* **Feature Description & User Goal:** Test payment and integration configurations safely.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Staging Features:
- Separate test database
- Stripe test mode
- Integration sandbox
- Data reset options

#### Component Specification (`Screen: Staging Environment` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Environment Toggle** | 環境切替 | Top bar |
| - Production | 本番環境 | Red indicator |
| - Staging | ステージング環境 | Yellow indicator |
| **Test Data** | テストデータ | |
| Reset Options | リセットオプション | |
| - All Data | 全データ | Complete reset |
| - Transactions | 取引のみ | Keep settings |
| - Specific Date | 特定日のデータ | Date picker |
| Reset Button | リセット実行 | Confirmation required |
| **Test Cards** | テストカード | Stripe provided |
| Success | 4242 4242 4242 4242 | Always succeeds |
| Decline | 4000 0000 0000 0002 | Always fails |
| 3D Secure | 4000 0025 0000 3155 | Requires auth |
| **Test Scenarios** | テストシナリオ | |
| Scenario List | 一般的なテスト | Checklist |
| - New Payment | 新規決済 | ✓ Tested |
| - Refund | 返金処理 | ✗ Not tested |
| - Integration | 連携同期 | ✓ Tested |
| **Copy to Production** | 本番環境へコピー | |
| Warning | ⚠️ 設定のみコピー | Not data |
| Settings | 設定項目 | Checkboxes |
| Copy Button | 本番環境へ適用 | Admin password |

#### Test Data Management:
```typescript
interface TestDataReset {
  resetAll(): Promise<void>;
  resetTransactions(date?: Date): Promise<void>;
  resetSpecificData(options: {
    appointments?: boolean;
    customers?: boolean;
    inventory?: boolean;
  }): Promise<void>;
  
  // Seed with sample data
  seedTestData(): Promise<void>;
}
```

---

## 3. Out of Scope for this Epic (MVP)
* Multiple payment gateways simultaneously
* Cryptocurrency payments
* BNPL (Buy Now Pay Later) options
* International currency support
* Custom API development for salons
* Automated chargeback defense
* Complex fee splitting scenarios
* Third-party accounting software direct sync
* Custom webhook development
* Payment fraud detection

## 4. Technical Considerations & Dependencies

### Database Schema Extensions:
```sql
-- Payment configuration
CREATE TABLE payment_config (
  salon_id UUID PRIMARY KEY,
  payment_type VARCHAR(20), -- stripe/cash_only/external
  stripe_account_id VARCHAR(255),
  payout_schedule VARCHAR(20),
  mdr_rate DECIMAL(5,4), -- 0.0300 = 3%
  created_at TIMESTAMP
);

-- Integration credentials
CREATE TABLE integration_credentials (
  id UUID PRIMARY KEY,
  salon_id UUID,
  integration_type VARCHAR(50),
  credentials JSONB ENCRYPTED,
  webhook_secret VARCHAR(255),
  status VARCHAR(20),
  last_sync TIMESTAMP
);

-- Payment reconciliation
CREATE TABLE payment_reconciliation (
  id UUID PRIMARY KEY,
  date DATE,
  pos_total DECIMAL(10,2),
  stripe_total DECIMAL(10,2),
  cash_total DECIMAL(10,2),
  match_status VARCHAR(20),
  discrepancy_amount DECIMAL(10,2),
  created_at TIMESTAMP
);

-- Security audit log
CREATE TABLE security_audit_log (
  id UUID PRIMARY KEY,
  event_type VARCHAR(100),
  user_id UUID,
  ip_address INET,
  details JSONB,
  created_at TIMESTAMP
);
```

### Stripe Connect Integration:
```typescript
// OAuth flow for Stripe Connect
const stripeOAuth = {
  authorizeUrl: 'https://connect.stripe.com/oauth/authorize',
  tokenUrl: 'https://connect.stripe.com/oauth/token',
  clientId: process.env.STRIPE_CLIENT_ID,
  scope: 'read_write',
  redirectUri: `${BASE_URL}/admin/integrations/stripe/callback`
};

// Webhook handling
const handleStripeWebhook = async (event: Stripe.Event) => {
  switch (event.type) {
    case 'payment_intent.succeeded':
      await reconcilePayment(event.data.object);
      break;
    case 'charge.refunded':
      await recordRefund(event.data.object);
      break;
  }
};
```

### Performance Requirements:
* Reconciliation: <5 seconds for daily data
* Settlement report: <3 seconds generation
* Integration test: <2 seconds response
* Audit log query: <1 second for 90 days

### Security Considerations:
* Encrypted credential storage
* OAuth for Stripe Connect
* Webhook signature validation
* Audit all payment operations
* Staging/production isolation