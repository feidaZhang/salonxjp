# PRD: EPIC 17 - Marketing & Campaign Management (Web Admin)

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
* **Integration:** Leverages customer segments from EPIC 12 (CRM) and consent management.

## 1. Epic Overview

This epic provides comprehensive marketing campaign management through the Web Admin portal, enabling salon owners to create and send LINE message campaigns to segmented customer lists, manage automated triggered campaigns for birthdays and follow-ups, track campaign performance with attribution analytics, maintain template libraries for consistent messaging, and manage message costs with subscription limits and prepaid credits. The system integrates with CRM segments and consent data while ensuring compliance with LINE messaging rules and Japanese communication etiquette, supporting both personal LINE accounts for small volume and LINE Business Accounts for bulk messaging.

---

## 2. Features within this Epic

### Feature 17.1: Campaign Dashboard & Overview
* **Feature Description & User Goal:** Central hub for managing all marketing campaigns with usage tracking and quick actions.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Dashboard Metrics:
- Monthly message usage vs limit
- Campaign performance summary
- Upcoming scheduled campaigns
- Credit balance (if applicable)

#### Component Specification (`Screen: Marketing Dashboard` - Web Admin):

| Element Type | Content/Label (Japanese First) | Key Attributes/Behavior |
|:-------------|:------------------------------|:------------------------|
| **Header** | マーケティング | With sync status |
| **Usage Widget** | 今月の使用状況 | |
| Messages Sent | 送信済み: 450 / 2,000 | Progress bar |
| - Percentage | 使用率: 22.5% | Visual indicator |
| - Days Left | 残り日数: 18日 | This month |
| Credits | クレジット残高: ¥5,000 | If purchased |
| **Quick Actions** | | |
| New Campaign | + 新規キャンペーン | Primary button |
| Templates | テンプレート管理 | Secondary |
| **Active Campaigns** | アクティブキャンペーン | |
| Campaign List | Name, type, status, next run | Table view |
| - Birthday | 誕生日キャンペーン | 自動・有効 |
| - Follow-up | フォローアップ | 自動・有効 |
| **Recent Campaigns** | 最近のキャンペーン | |
| Campaign Cards | Last 5 campaigns | With metrics |
| - Open Rate | 開封率: 65% | |
| - Click Rate | クリック率: 12% | |
| - Bookings | 予約数: 8 | Attribution |

#### LINE Account Status:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Account Type** | LINEアカウント設定 | |
| Personal | 個人アカウント | Limited volume |
| - Status | 接続済み ✓ | Green check |
| - Limit | 1対1メッセージのみ | Warning text |
| Business | ビジネスアカウント | High volume |
| - Status | 未接続 | Setup required |
| - Action | アカウントを接続 | Opens setup |

---

### Feature 17.2: Campaign Creation & Management
* **Feature Description & User Goal:** Create one-time broadcast campaigns with segment targeting and personalization.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Campaign Types:
1. **One-time Broadcast** - Send once to selected segment
2. **Automated Trigger** - Based on events/dates
3. **Post-appointment** - After service completion

#### Component Specification (`Screen: Create Campaign` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Campaign Type** | キャンペーンタイプ | |
| Radio Options | | |
| - Broadcast | 一括配信 | One-time send |
| - Automated | 自動配信 | Triggered |
| **Basic Information** | | |
| Campaign Name | キャンペーン名 | Internal reference |
| **Audience Selection** | 配信対象 | |
| Segment Dropdown | セグメントを選択 | From CRM |
| - All Customers | すべての顧客 | With consent |
| - Custom Segment | [Segment name] | Pre-defined |
| Audience Count | 対象者数: 156名 | Live count |
| - With Consent | 配信可能: 142名 | Green |
| - Without | 配信不可: 14名 | Red |
| **Message Content** | | |
| Template Select | テンプレートを選択 | Or create new |
| Message Editor | | LINE-specific |
| - Character Count | 450 / 500文字 | LINE limit |
| - Preview | プレビュー | Phone mockup |
| - Personalization | {{customer_name}}様 | Token dropdown |
| **Rich Content** | | |
| Image Upload | 画像を追加 | 1MB max |
| Action Buttons | ボタンを追加 | Max 3 |
| - Button Text | 予約する | |
| - Button URL | Link + UTM | Tracking |
| **Schedule** | | |
| Send Time | 配信日時 | |
| - Immediately | 今すぐ送信 | |
| - Scheduled | 予約配信 | DateTime picker |
| Time Zone | JST (固定) | No change |
| **Cost Preview** | | |
| Recipients | 配信数: 142 | |
| Cost per Message | 単価: ¥5 | Platform rate |
| Total Cost | 合計: ¥710 | |
| Warning | 大量配信の警告 | If >100 |

#### Message Editor (LINE-Optimized):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Text Area** | メッセージ本文 | |
| Toolbar | Bold, Emoji picker | LINE supported |
| Variables | 変数を挿入 | Dropdown menu |
| - Name | {{customer_name}} | |
| - Salon | {{salon_name}} | |
| - Service | {{last_service}} | |
| **Preview Pane** | | |
| Device Frame | iPhone mockup | LINE chat UI |
| Sender | [Salon name] | As appears |
| Message | Rendered preview | With variables |
| Timestamp | 配信予定時刻 | |

---

### Feature 17.3: Automated Campaign Configuration
* **Feature Description & User Goal:** Set up triggered campaigns for birthdays, anniversaries, and follow-ups.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Automation Types:
1. **Birthday Campaigns** - X days before birthday
2. **Anniversary** - Yearly from first visit
3. **Post-appointment** - X days after service
4. **Re-engagement** - After X days inactive

#### Component Specification (`Tab: Automated Campaigns` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Automation List** | 自動配信一覧 | |
| Add Button | + 自動配信を追加 | Opens modal |
| **Campaign Cards** | | |
| Birthday | 誕生日キャンペーン | |
| - Status | 有効 ✓ | Toggle on/off |
| - Trigger | 誕生日の3日前 | Editable |
| - Template | お誕生日テンプレート | Change |
| - Sent | 今月: 23通 | Stats |
| **Configuration Modal** | | |
| Trigger Type | トリガータイプ | |
| - Birthday | 誕生日 | Days before |
| - Anniversary | 記念日 | First visit |
| - Post-service | サービス後 | Days after |
| Timing | タイミング | |
| - Days | [3] 日前/後 | Number input |
| - Time | 10:00 | Best time |
| Template | テンプレート | Required |
| Conditions | 送信条件 | |
| - Consent | 同意必須 | Always on |
| - Segment | 特定セグメント | Optional |
| **Test Mode** | | |
| Test Send | テスト配信 | To admin |

#### Birthday Campaign Example:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Configuration** | 誕生日キャンペーン設定 | |
| Days Before | 誕生日の [3] 日前 | |
| Send Time | 午前 [10:00] | |
| Template | お誕生日おめでとうメッセージ | |
| Special Offer | 誕生月限定クーポン | Optional |
| - Discount | 20% OFF | |
| - Valid Days | 有効期限: 30日 | |
| Monthly Limit | 月間上限: 50通 | Cost control |

---

### Feature 17.4: Template Management
* **Feature Description & User Goal:** Create and organize message templates for consistent communication.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Template Categories:
1. **予約関連** (Appointment) - Reminders, confirmations
2. **お礼** (Thank You) - Post-service messages
3. **特別オファー** (Special Offers) - Promotions
4. **お祝い** (Celebrations) - Birthday, anniversary
5. **カスタム** (Custom) - User-defined

#### Component Specification (`Screen: Template Library` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Template Grid** | テンプレート一覧 | |
| Category Filter | カテゴリー: すべて ▼ | Dropdown |
| Add Template | + テンプレートを作成 | Opens editor |
| **Template Cards** | | |
| Template Name | お誕生日メッセージ | |
| Category | お祝い | Colored badge |
| Preview | First 50 chars... | Message preview |
| Usage | 使用回数: 45 | Popularity |
| Actions | 編集 \| 複製 \| 削除 | |
| **Template Editor** | | |
| Template Name | テンプレート名 | Required |
| Category | カテゴリー | Dropdown |
| Message Body | メッセージ本文 | |
| - Variables | Used: {{customer_name}}, {{birthday}} | Auto-detected |
| - Preview | With sample data | Live update |
| Tags | タグ | For search |
| Save Options | | |
| - Save | 保存 | |
| - Save & Use | 保存して使用 | To campaign |

#### Default Templates:
```
【誕生日メッセージ】
{{customer_name}}様

お誕生日おめでとうございます🎂
{{salon_name}}より、心からお祝い申し上げます。

今月中にご来店いただければ、
特別に20%OFFでご利用いただけます。

ご予約はこちら：
{{booking_url}}

皆様のご来店を心よりお待ちしております。
```

---

### Feature 17.5: Cost Management & Credits
* **Feature Description & User Goal:** Track message costs and manage prepaid credits for overages.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Subscription Limits:
- **Basic**: 500 messages/month
- **Professional**: 2,000 messages/month
- **Enterprise**: 10,000 messages/month

#### Component Specification (`Screen: Message Credits` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Current Plan** | 現在のプラン | |
| Plan Name | プロフェッショナル | |
| Monthly Limit | 月間上限: 2,000通 | |
| Used | 使用済み: 1,850通 | |
| Remaining | 残り: 150通 | Warning if low |
| **Credits** | 追加クレジット | |
| Balance | 残高: ¥3,000 | |
| Messages | 約600通分 | At ¥5/message |
| **Purchase Credits** | | |
| Packages | クレジットパック | |
| - Small | ¥1,000 (200通) | |
| - Medium | ¥5,000 (1,100通) | 10% bonus |
| - Large | ¥10,000 (2,500通) | 25% bonus |
| Purchase Button | 購入する | Stripe payment |
| **Usage History** | 利用履歴 | |
| Month | 月 \| 送信数 \| 費用 | Table |
| - June | 6月 \| 1,850 \| ¥0 | Within plan |
| - May | 5月 \| 2,250 \| ¥1,250 | 250 extra |

#### Cost Calculation:
```typescript
interface MessageCost {
  baseRate: 5; // ¥5 per message
  platformMarkup: 1.5; // 50% markup
  
  calculateCost(messages: number, plan: Plan): number {
    const includedMessages = plan.monthlyLimit;
    const extraMessages = Math.max(0, messages - includedMessages);
    return extraMessages * this.baseRate * this.platformMarkup;
  }
}
```

---

### Feature 17.6: Campaign Analytics & Attribution
* **Feature Description & User Goal:** Track campaign performance and attribute bookings to marketing efforts.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Tracked Metrics:
- Delivery rate
- Open rate (LINE read receipts)
- Click rate (UTM tracking)
- Booking conversions
- Revenue attribution

#### Component Specification (`Screen: Campaign Analytics` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Campaign Selector** | キャンペーンを選択 | Dropdown |
| **Overview Cards** | | |
| Sent | 送信数: 142 | |
| Delivered | 到達率: 98% | 139 delivered |
| Opened | 開封率: 67% | 93 opened |
| Clicked | クリック率: 15% | 21 clicked |
| Booked | 予約数: 8 | Attributed |
| Revenue | 売上貢献: ¥68,000 | From bookings |
| **Performance Chart** | | |
| Timeline | 24-hour view | Line chart |
| - Opens | 開封数推移 | Blue line |
| - Clicks | クリック数推移 | Green line |
| **Conversion Funnel** | | |
| Visual Funnel | 送信 → 開封 → クリック → 予約 | |
| Drop-off Rates | At each stage | Percentages |
| **Attributed Bookings** | | |
| Booking List | 予約者リスト | |
| - Customer | 顧客名 | Link to profile |
| - Service | サービス | Booked service |
| - Revenue | 売上 | ¥amount |
| - Days to Book | 予約まで | 2日 |
| **ROI Calculation** | | |
| Campaign Cost | 費用: ¥710 | Messages sent |
| Revenue | 売上: ¥68,000 | Attributed |
| ROI | ROI: 9,477% | Green indicator |

#### UTM Tracking:
```typescript
interface CampaignTracking {
  generateTrackingUrl(campaignId: string, medium: 'line'): string {
    const baseUrl = 'https://salon.beautyhub.jp/booking';
    const utm = {
      utm_source: 'beautyhub',
      utm_medium: medium,
      utm_campaign: campaignId,
      utm_content: 'button1' // For A/B testing
    };
    return `${baseUrl}?${new URLSearchParams(utm)}`;
  }
}
```

---

### Feature 17.7: Compliance & Consent Management
* **Feature Description & User Goal:** Ensure all campaigns comply with consent and provide easy unsubscribe.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Compliance Features:
- Automatic consent checking
- Unsubscribe link in all messages
- Suppression list management
- Message archive (2 years)
- Quiet hours enforcement (21:00-10:00)

#### Component Specification (`Tab: Compliance` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Consent Overview** | 同意状況 | |
| Total Customers | 総顧客数: 1,245 | |
| With Consent | LINE配信可: 1,156 (93%) | Green |
| Without Consent | 配信不可: 89 | Gray |
| **Suppression List** | 配信停止リスト | |
| Count | 停止者数: 23 | |
| Reasons | 理由 | |
| - Unsubscribed | 配信停止希望: 18 | |
| - Bounced | 無効なID: 5 | |
| Actions | リストを管理 | Opens modal |
| **Quiet Hours** | 配信禁止時間 | |
| Current | 21:00 - 10:00 | |
| Override | 緊急時のみ解除可 | Toggle |
| **Message Archive** | メッセージ履歴 | |
| Search | 期間・顧客で検索 | |
| Archive List | Date, recipient, message | |
| Retention | 保存期間: 2年 | Auto-delete |

#### Unsubscribe Flow:
```
Every message includes:
━━━━━━━━━━━━━
配信停止はこちら：
{{unsubscribe_url}}
```

---

## 3. Out of Scope for this Epic (MVP)
* SMS messaging campaigns
* Email marketing (LINE only for MVP)
* A/B testing for message content
* Complex drip campaign sequences
* AI-powered send time optimization
* Multi-language campaigns
* Integration with external marketing tools
* QR code generation for campaigns
* Loyalty point integration
* Referral campaign management

## 4. Technical Considerations & Dependencies

### Database Schema:
```sql
-- Campaigns
CREATE TABLE campaigns (
  id UUID PRIMARY KEY,
  salon_id UUID,
  name VARCHAR(255),
  type VARCHAR(50), -- broadcast/automated
  status VARCHAR(50),
  created_at TIMESTAMP
);

-- Campaign messages
CREATE TABLE campaign_messages (
  id UUID PRIMARY KEY,
  campaign_id UUID,
  recipient_id UUID,
  sent_at TIMESTAMP,
  delivered_at TIMESTAMP,
  opened_at TIMESTAMP,
  clicked_at TIMESTAMP,
  cost DECIMAL(10,2)
);

-- Templates
CREATE TABLE message_templates (
  id UUID PRIMARY KEY,
  salon_id UUID,
  name VARCHAR(255),
  category VARCHAR(50),
  content TEXT,
  variables JSONB
);

-- Message credits
CREATE TABLE message_credits (
  salon_id UUID PRIMARY KEY,
  balance INTEGER,
  last_purchase TIMESTAMP
);

-- Automated rules
CREATE TABLE automation_rules (
  id UUID PRIMARY KEY,
  salon_id UUID,
  trigger_type VARCHAR(50),
  trigger_config JSONB,
  template_id UUID,
  is_active BOOLEAN
);
```

### LINE Integration:
```typescript
// LINE Messaging API
class LINEService {
  async sendMessage(recipient: string, message: string) {
    if (this.isBusinessAccount) {
      return this.sendBulkMessage([recipient], message);
    } else {
      return this.sendPersonalMessage(recipient, message);
    }
  }
  
  async sendBulkMessage(recipients: string[], message: string) {
    // LINE Business Account API
    const response = await axios.post(
      'https://api.line.me/v2/bot/message/multicast',
      {
        to: recipients,
        messages: [{ type: 'text', text: message }]
      },
      { headers: { 'Authorization': `Bearer ${this.accessToken}` }}
    );
  }
}
```

### Performance Requirements:
* Campaign creation: <2 seconds
* Bulk send: 100 messages/second
* Analytics calculation: <5 seconds
* Template search: <500ms

### Cost Tracking:
* Real-time balance updates
* Webhook for credit purchases
* Monthly usage reset
* Over-limit prevention

### Security:
* LINE token encryption
* PII data in messages encrypted
* Audit log for all sends
* Rate limiting per salon