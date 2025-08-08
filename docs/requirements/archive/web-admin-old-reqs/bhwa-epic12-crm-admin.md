# PRD: EPIC 12 - Customer Relationship Management (Web Admin)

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
* **Access Control:** Features require admin authentication with appropriate CRM permissions.

## 1. Epic Overview

This epic provides comprehensive customer relationship management capabilities through the Web Admin portal, significantly extending the iPad's Digital Karute functionality. It enables salon owners to import/export client data in bulk, detect and merge duplicates, create dynamic or static client segments with custom criteria, manage individual LINE communications, track consent and photo usage rights, perform bulk photo operations with storage management, collect NPS-style satisfaction scores, and maintain APPI-compliant data retention policies with automatic archival after 3 years of inactivity.

---

## 2. Features within this Epic

### Feature 12.1: Client Data Import/Export & Management
* **Feature Description & User Goal:** Bulk manage client data with import/export capabilities and duplicate detection.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Import/Export Features:
1. **CSV Import** - Add multiple clients
2. **Data Export** - Full or filtered client lists
3. **Template Download** - For correct formatting
4. **Validation Report** - Import results

#### Component Specification (`Screen: Client Data Management` - Web Admin):

| Element Type | Content/Label (Japanese First) | Key Attributes/Behavior |
|:-------------|:------------------------------|:------------------------|
| **Page Header** | 顧客データ管理 | With help documentation |
| **Action Bar** | | |
| Import Button | CSVインポート | Opens import modal |
| Export Button | データエクスポート | Opens export options |
| Merge Tool | 重複を統合 | Duplicate detection |
| **Import Modal** | | |
| File Upload | CSVファイルを選択 | .csv only, 10MB max |
| Template Link | テンプレートをダウンロード | Sample CSV |
| **Field Mapping** | | |
| Auto-detect | 自動マッピング | Smart column matching |
| Manual Map | 手動マッピング | Dropdown per column |
| Preview | インポートプレビュー | First 10 rows |
| **Validation Results** | | |
| Success Count | 成功: 245件 | Green indicator |
| Error Count | エラー: 5件 | Red with details |
| Warning Count | 警告: 12件 | Yellow (duplicates) |
| Download Report | レポートをダウンロード | Detailed results |
| **Export Options** | | |
| Data Range | エクスポート範囲 | All/Filtered/Segment |
| Fields | 含めるフィールド | Checkbox selection |
| Format | ファイル形式 | CSV/Excel |
| Include Photos | 写真を含める | ZIP file if yes |

#### Duplicate Detection & Merge:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Duplicate Finder** | 重複検出 | Runs automatically |
| Match Criteria | 一致条件 | Phone/Email/Name |
| **Results List** | | |
| Duplicate Groups | Similar clients grouped | Expandable cards |
| Confidence Score | 一致度: 95% | Based on criteria |
| **Merge Interface** | | |
| Master Record | 主レコードを選択 | Radio button |
| Field Comparison | Side-by-side view | Choose per field |
| Treatment History | 施術履歴を統合 | Checkbox |
| Preview | 統合プレビュー | Before confirmation |
| Merge Button | 統合を実行 | With undo option |

#### Data Validation Rules:
```typescript
interface ImportValidation {
  phoneFormat: RegExp; // Japanese phone numbers
  emailFormat: RegExp;
  requiredFields: string[];
  duplicateCheck: {
    fields: ['phone', 'email'];
    action: 'skip' | 'update' | 'create_new';
  };
}
```

---

### Feature 12.2: Advanced Client Segmentation
* **Feature Description & User Goal:** Create and manage client segments with custom criteria for targeted actions.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Segment Types:
1. **Static Segments** - Fixed client list
2. **Dynamic Segments** - Auto-updating based on criteria
3. **System Segments** - Predefined (New, VIP, Dormant)

#### Component Specification (`Screen: Client Segments` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Segment List** | セグメント一覧 | Grid of cards |
| **Segment Card** | | |
| Name | セグメント名 | Editable |
| Type Badge | 動的 / 静的 | Visual indicator |
| Client Count | 顧客数: 156 | Live count |
| Last Updated | 更新: 1時間前 | For dynamic |
| Actions | 編集 \| 削除 \| エクスポート | |
| **Create Segment** | + 新規セグメント | Opens builder |
| **Segment Builder** | | |
| Name Input | セグメント名 | Required |
| Type Toggle | 動的 / 静的 | Changes UI |
| **Criteria Builder** (Dynamic) | | |
| Add Condition | + 条件を追加 | Multiple allowed |
| - Visit Frequency | 来店頻度 | Last X months |
| - Total Spending | 総支払額 | Amount range |
| - Last Visit | 最終来店日 | Date range |
| - Service History | 利用サービス | Multi-select |
| - Product Purchases | 商品購入 | Yes/No/Specific |
| - Birthday Month | 誕生月 | Month selector |
| - Tags | タグ | Include/Exclude |
| Logic Operator | AND / OR | Between conditions |
| **Manual Selection** (Static) | | |
| Client Search | 顧客を検索 | Multi-select |
| Import List | リストをインポート | CSV of IDs |
| **Preview** | | |
| Matching Clients | 該当顧客: 156名 | Real-time count |
| Sample List | First 10 clients | Preview table |
| Save Button | セグメントを保存 | Creates segment |

#### Predefined System Segments:
```typescript
const systemSegments = [
  {
    name: '新規顧客',
    criteria: { visitCount: 1, lastVisit: '30_days' }
  },
  {
    name: 'VIP顧客',
    criteria: { totalSpending: '>200000', visitFrequency: '>monthly' }
  },
  {
    name: '休眠顧客',
    criteria: { lastVisit: '>90_days', visitCount: '>1' }
  },
  {
    name: '誕生月',
    criteria: { birthdayMonth: 'current_month' }
  }
];
```

---

### Feature 12.3: Individual LINE Communication
* **Feature Description & User Goal:** Enable one-to-one LINE messaging directly from client profiles.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### LINE Integration:
- Opens LINE app with pre-selected contact
- Tracks communication attempts
- No bulk messaging (separate marketing function)

#### Component Specification (`Client Profile - Communication Tab` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Contact Methods** | 連絡方法 | Card layout |
| **LINE Section** | | |
| LINE ID | LINE ID: @yamada | If available |
| Contact Button | LINEで連絡 | Opens LINE app |
| Last Contact | 最終連絡: 5日前 | From history |
| **Communication Log** | | |
| Log Entry | Manual entry option | |
| - Date/Time | 日時 | Auto-filled |
| - Method | 方法: LINE | Dropdown |
| - Purpose | 目的 | Appointment/Follow-up/Other |
| - Notes | メモ | Text area |
| - Staff | 担当者 | Who contacted |
| Save Log | ログを保存 | Adds to history |
| **Quick Templates** | | |
| Template List | よく使うメッセージ | Copyable |
| - Thank You | ご来店ありがとうございました | |
| - Reminder | 次回予約のご案内 | |
| - Special Offer | 特別キャンペーンのお知らせ | |

#### LINE App Integration:
```typescript
const openLINEChat = (clientLineId: string) => {
  const lineUrl = `line://ti/p/${clientLineId}`;
  window.open(lineUrl, '_blank');
  
  // Log the communication attempt
  logCommunication({
    clientId,
    method: 'LINE',
    timestamp: new Date(),
    staffId: currentUser.id
  });
};
```

---

### Feature 12.4: Enhanced Digital Karute Management
* **Feature Description & User Goal:** Advanced treatment record management with bulk operations and analysis tools.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Enhanced Features:
1. **Bulk Photo Management** - Across all clients
2. **Treatment Search** - Within notes
3. **Outcome Tracking** - Before/after tools
4. **Satisfaction Integration** - From surveys

#### Component Specification (`Screen: Karute Management` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Photo Management** | 写真管理 | Dedicated section |
| Storage Usage | 使用容量: 45GB / 100GB | Progress bar |
| **Bulk Operations** | | |
| Filter Photos | 写真をフィルター | Date/Size/Client |
| Select All | すべて選択 | Checkbox |
| Actions | ダウンロード \| 圧縮 \| 削除 | Bulk actions |
| **Compression Tool** | | |
| Quality Slider | 画質: 80% | Preview updates |
| Size Estimate | 圧縮後: 約15GB削減 | Before/after |
| Compress Button | 一括圧縮 | Progress bar |
| **Treatment Search** | | |
| Search Box | 施術記録を検索 | Full-text search |
| Filters | 期間 \| スタッフ \| サービス | Narrow results |
| Results | Highlighted matches | With context |
| **Before/After Tool** | | |
| Comparison View | ビフォーアフター比較 | Side-by-side |
| Date Selection | 比較する日付を選択 | Two date pickers |
| Sync Zoom | ズーム同期 | Pinch both images |
| Annotations | 注釈を表示 | Toggle overlay |
| Export | 比較画像を保存 | Combined image |

#### Storage Management:
```typescript
interface StorageAlert {
  threshold: 0.8; // 80% full
  warningMessage: 'ストレージ容量が残り20%です';
  suggestedActions: [
    'Compress old photos',
    'Delete duplicate images',
    'Archive inactive client photos'
  ];
}
```

---

### Feature 12.5: Client Satisfaction & NPS Tracking
* **Feature Description & User Goal:** Collect and analyze client satisfaction scores integrated with reviews.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### NPS Implementation:
- Post-appointment survey emails
- Simple 0-10 scale
- Follow-up question based on score
- Integration with Store Web App reviews

#### Component Specification (`Tab: Satisfaction Scores` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **NPS Overview** | | |
| Current Score | NPS: +45 | Large display |
| Trend Chart | 過去6ヶ月の推移 | Line graph |
| Response Rate | 回答率: 68% | Of surveys sent |
| **Score Breakdown** | | |
| Promoters | 推奨者 (9-10): 55% | Green |
| Passives | 中立 (7-8): 30% | Yellow |
| Detractors | 批判者 (0-6): 15% | Red |
| **Recent Responses** | 最新の回答 | List view |
| - Client Name | 顧客名 | Link to profile |
| - Score | スコア: 9 | Color-coded |
| - Comment | コメント | Expandable |
| - Date | 回答日 | |
| - Follow-up | フォローアップ | Action button |
| **Survey Settings** | | |
| Timing | 送信タイミング | 24 hours post-visit |
| Question | 質問文をカスタマイズ | Text editor |
| Follow-ups | フォローアップ質問 | Per score range |

#### Survey Email Template:
```
件名: [サロン名] - ご利用ありがとうございました

[顧客名]様

昨日はご来店いただき、ありがとうございました。
サービス向上のため、簡単なアンケートにご協力ください。

「友人や同僚に当サロンを薦める可能性はどのくらいありますか？」

[0] [1] [2] [3] [4] [5] [6] [7] [8] [9] [10]
全く薦めない ← → 非常に薦める

[スコアに基づく追加質問]

ご協力ありがとうございます。
[サロン名]
```

---

### Feature 12.6: Consent & Privacy Management
* **Feature Description & User Goal:** Track consent, photo rights, and maintain APPI compliance.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Consent Categories:
1. **Marketing Communications** - Email/LINE
2. **Photo Usage** - Gallery/marketing
3. **Data Processing** - Third-party sharing
4. **Treatment Records** - Long-term storage

#### Component Specification (`Screen: Privacy & Consent` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Consent Overview** | 同意管理 | Dashboard view |
| Statistics | 同意率 | Per category charts |
| **Consent Matrix** | | |
| Client Filter | 顧客をフィルター | Search/segment |
| Consent Grid | Clients × Consent types | Checkboxes |
| Bulk Update | 一括更新 | Select multiple |
| **Individual Consent** | | |
| Marketing | マーケティング通信 | |
| - Email | メール: ✓ | Toggle with date |
| - LINE | LINE: ✗ | Toggle with date |
| Photo Rights | 写真使用権 | |
| - Gallery | ギャラリー: ✓ | Specific photos |
| - Marketing | マーケティング: ✗ | Restrictions |
| - Expiry | 有効期限: 2026-06-19 | Optional |
| **Audit Trail** | 監査ログ | All changes |
| - Date | 変更日時 | |
| - Type | 同意タイプ | |
| - Old/New | 変更前/後 | |
| - Method | 取得方法 | Web/iPad/Import |
| - Staff | 記録者 | Who recorded |

#### Data Retention & Archival:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Retention Rules** | データ保持ルール | |
| Inactive Period | 非アクティブ期間: 3年 | Before archival |
| **Auto-Archive** | 自動アーカイブ設定 | |
| Enable Toggle | 自動アーカイブ: ON | System-wide |
| Warning Period | 警告期間: 30日前 | Email notice |
| **Archive Actions** | | |
| Archive Now | 今すぐアーカイブ | Manual trigger |
| Restore | アーカイブから復元 | Search archived |
| **Deletion Policy** | | |
| Request Delete | 削除リクエスト | Requires confirm |
| Retained Data | 保持されるデータ | |
| - Transactions | 取引記録: 7年 | Legal requirement |
| - Tax Records | 税務記録: 7年 | Cannot delete |
| - Appointments | 予約履歴: 5年 | |
| Delete Button | 完全削除 | After confirmation |

---

## 3. Out of Scope for this Epic (MVP)
* External CRM system integration
* Social media profile connections
* Automated referral tracking
* AI-powered client insights
* Predictive churn models
* Complex loyalty programs
* Multi-location client sharing
* Third-party review platform sync
* Advanced attribution tracking
* Automated re-engagement campaigns (in Marketing)

## 4. Technical Considerations & Dependencies

### Database Schema Extensions:
```sql
-- Client segments
CREATE TABLE client_segments (
  id UUID PRIMARY KEY,
  salon_id UUID,
  name VARCHAR(255),
  type VARCHAR(20), -- static/dynamic
  criteria JSONB,
  client_count INTEGER,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

-- Segment membership
CREATE TABLE segment_members (
  segment_id UUID,
  client_id UUID,
  added_at TIMESTAMP,
  PRIMARY KEY (segment_id, client_id)
);

-- Communication log
CREATE TABLE communication_log (
  id UUID PRIMARY KEY,
  client_id UUID,
  method VARCHAR(50),
  purpose VARCHAR(100),
  notes TEXT,
  staff_id UUID,
  created_at TIMESTAMP
);

-- NPS responses
CREATE TABLE nps_responses (
  id UUID PRIMARY KEY,
  client_id UUID,
  appointment_id UUID,
  score INTEGER CHECK (score >= 0 AND score <= 10),
  comment TEXT,
  responded_at TIMESTAMP
);

-- Consent records
CREATE TABLE consent_records (
  client_id UUID,
  consent_type VARCHAR(50),
  granted BOOLEAN,
  granted_at TIMESTAMP,
  expires_at TIMESTAMP,
  method VARCHAR(50),
  recorded_by UUID,
  PRIMARY KEY (client_id, consent_type)
);

-- Archive status
CREATE TABLE client_archive_status (
  client_id UUID PRIMARY KEY,
  last_activity DATE,
  archived_at TIMESTAMP,
  archived_by UUID,
  restore_count INTEGER DEFAULT 0
);
```

### Performance Requirements:
* Import: 1000 clients/minute
* Duplicate detection: <5 seconds for 10k clients
* Segment calculation: <3 seconds
* Photo compression: 10 photos/second
* Search: <1 second for 100k records

### Integration Points:
* Store Web App reviews → NPS dashboard
* iPad Karute → Web Admin enhancements
* Consent changes → All platforms
* Archive status → Access control

### Storage Considerations:
* Photo storage alerts at 80% capacity
* Automatic compression options
* CDN for photo delivery
* Backup before bulk operations