# PRD: EPIC-S3 - Client Relationship Management

**Product:** BeautyHub Staff App (ビューティーハブ・スタッフアプリ)  
**Document Version:** 1.0  
**Date:** January 2025  
**Status:** Ready for Development  
**Author:** Chief Product Officer (CPO)

---

## 0. Notes for Implementation
* **Data Protection:** All client data must be watermarked and access logged
* **LINE Integration:** All messages sent through salon's official LINE Business account
* **Performance:** Client list must support 500+ clients with instant search
* **Offline Access:** Recent client data cached for offline viewing
* **Privacy:** Client contact details shown but not copyable/exportable

---

## 1. Epic Overview

This epic empowers staff with professional client relationship management tools while maintaining salon ownership of client data. Staff can view their assigned clients, access digital Karute records, see appointment histories, and communicate via the salon's official LINE account—all with comprehensive security measures.

---

## 2. Features within this Epic

### Feature S3.1: Client List & Search
* **Feature Description & User Goal:** Enable staff to quickly find and access their assigned clients with powerful search and filtering capabilities.
* **Modality:** Staff Mobile Web (Clients Tab)
* **Priority:** MVP Must-Have

#### Client List Interface:

```
👥 担当顧客 (145名)

[🔍 検索: 名前, カナ, 電話番号]

--- フィルター ---
[すべて ▼] [来店順 ▼] [★]

--- 顧客リスト ---

⭐ 山田 花子 様
   最終来店: 1月15日
   カット＆カラー
   累計: ¥125,000
   [詳細]

⭐ 佐藤 美咲 様
   最終来店: 1月10日
   パーマ
   累計: ¥98,000
   ⚠️ 2ヶ月未来店
   [詳細]

田中 恵子 様
   最終来店: 1月8日
   トリートメント
   累計: ¥67,000
   [詳細]

[もっと見る...]
```

#### Search Features:
1. **Instant Search** (as-you-type)
   - Name (Kanji/Kana)
   - Phone number
   - Email
   - Tags

2. **Smart Filters**
   - ⭐ VIP customers only
   - 🔄 Recent visits (week/month)
   - ⚠️ Long time no see (2+ months)
   - 🎂 Birthday this month
   - 🏷️ Custom tags

3. **Sort Options**
   - Last visit date
   - Total spent
   - Visit frequency
   - Alphabetical

#### Security Features:
- Watermark: "スタッフ名 - YYYY/MM/DD"
- No bulk selection
- Copy/paste disabled
- Export blocked

---

### Feature S3.2: Digital Karute Access
* **Feature Description & User Goal:** Provide full access to client treatment records, preferences, and history for personalized service.
* **Modality:** Staff Mobile Web (Client Detail)
* **Priority:** MVP Must-Have

#### Client Detail Screen:

```
< 戻る

山田 花子 様
やまだ はなこ

📱 090-XXXX-5678 [LINE登録済み]
✉️ yamada@example.com
🎂 1985年3月15日 (39歳)

--- 基本情報 ---
初回来店: 2023年4月10日
来店回数: 24回
累計売上: ¥385,000
平均単価: ¥16,041

[カルテ履歴] [予約履歴] [メッセージ]
```

#### Karute History View:

```
📋 施術履歴

2025年1月15日 - 田中スタイリスト
---------------------------------
カット＆カラー (¥18,000)

薬剤: イルミナカラー オーシャン8
時間: 13:30-16:00

Before: [写真]
After: [写真]

メモ:
- 白髪が少し気になり始めた
- 次回はハイライト提案
- 首筋に敏感な部分あり注意

アレルギー: なし
満足度: ⭐⭐⭐⭐⭐

[詳細を見る]

2024年12月8日 - 田中スタイリスト
---------------------------------
カット＆トリートメント (¥12,000)
[もっと見る...]
```

#### Preferences & Notes:

```
💡 お客様情報

--- 好み・要望 ---
• 派手すぎない上品なスタイル
• 白髪を自然にカバー
• 月1回のペースで来店希望
• 土曜午後が都合良い

--- 注意事項 ---
⚠️ 頭皮が敏感
⚠️ 首筋の施術は優しく
✓ イルミナカラー相性良好

--- ライフスタイル ---
職業: オフィスワーク
家族: 既婚、子供2人
趣味: ヨガ、読書

[編集] ← スタッフも編集可能
```

---

### Feature S3.3: Appointment History & Patterns
* **Feature Description & User Goal:** View comprehensive appointment history with insights into client behavior patterns.
* **Modality:** Staff Mobile Web (Appointment Tab)
* **Priority:** MVP Must-Have

#### Appointment History:

```
📅 予約履歴

来店パターン: 月1回ペース
平均滞在: 2.5時間
予約方法: LINE 80% / 電話 20%

--- 2025年 ---
1月15日(水) 13:30-16:00 ✓
カット＆カラー ¥18,000

--- 2024年 ---
12月8日(土) 14:00-15:30 ✓
カット＆トリート ¥12,000

11月10日(土) 14:00-16:30 ✓
カット＆カラー ¥18,000

10月5日(土) 13:00-15:00 ✓
カット＆パーマ ¥20,000

[全履歴を見る (24件)]
```

#### Behavioral Insights:

```
📊 来店分析

最頻メニュー:
1. カット＆カラー (62%)
2. カット単体 (25%)
3. トリートメント (13%)

来店タイミング:
• 土曜日: 75%
• 平日: 25%
• 午後希望: 90%

キャンセル率: 0%
平均予約間隔: 4.5週間

💡 提案のヒント
「次回は2月中旬の土曜午後に
カラーのご予約はいかがですか？」
```

---

### Feature S3.4: LINE Messaging Integration
* **Feature Description & User Goal:** Enable professional client communication through salon's official LINE Business account with templates and history.
* **Modality:** Staff Mobile Web (Message Tab)
* **Priority:** MVP Must-Have

#### Messaging Interface:

```
💬 メッセージ (LINE公式)

--- クイックアクション ---
[予約確認] [お礼] [次回提案] [誕生日]

--- メッセージ履歴 ---

2025/1/15 15:45
スタッフ: 田中
本日はご来店ありがとうございました。
仕上がりはいかがでしょうか？

2025/1/14 10:00
スタッフ: 田中
明日15日13:30〜のご予約を
確認させていただきました。
お待ちしております！

2025/1/10 11:00
自動送信
【リマインド】前回から1ヶ月経ちました。
ご予約はこちらから→

[もっと見る]

[新しいメッセージを送る]
```

#### Message Composer:

```
新規メッセージ

宛先: 山田花子様

テンプレート:
[選択してください ▼]
- 予約確認
- 施術後のお礼
- 次回予約の提案
- お誕生日おめでとう
- 長期未来店フォロー
- カスタム

--- メッセージ内容 ---
[自動入力されたテンプレート
 必要に応じて編集可能]

[プレビュー] [送信]

注: サロン公式LINEから送信されます
```

#### Message Templates:

```
📝 テンプレート管理

施術後のお礼:
「{customer_name}様
本日はご来店いただき
ありがとうございました。
{service_name}の仕上がりは
いかがでしょうか？
また次回お会いできるのを
楽しみにしております。
{staff_name}」

[カスタマイズ可能な変数]
```

#### Security & Compliance:
- All messages logged
- Salon owner can review all messages
- No personal LINE exchange allowed
- Automated compliance check
- Message history retained 2 years

---

### Feature S3.5: Client Notes & Tags
* **Feature Description & User Goal:** Add and manage personal notes and tags to provide personalized service.
* **Modality:** Staff Mobile Web (Client Detail)
* **Priority:** MVP Must-Have

#### Notes Management:

```
📝 スタッフメモ

2025/1/15 - 田中
「息子さんの入学式があるそう。
 次回は4月初旬希望」

2024/12/8 - 田中
「年末は仕事が忙しい。
 土曜の早い時間が良い」

2024/10/5 - 鈴木
「パーマのもちが良いと喜んでいた」

[新しいメモを追加]
```

#### Tag System:

```
🏷️ タグ管理

現在のタグ:
[VIP] [カラー常連] [土曜派] 
[子育て中] [敏感肌]

よく使うタグ:
[新規] [常連] [要フォロー]
[学生] [OL] [主婦]
[ショート] [ロング] [メンズ]

[新しいタグを作成]
```

#### Quick Actions:

```
⚡ クイックアクション

[📅 次回予約を提案]
[💬 LINEメッセージ]
[🎂 誕生日リマインダー設定]
[⭐ VIPに設定]
[🔔 来店アラート設定]
```

---

## 3. Out of Scope for this Epic
* Direct client phone/email communication
* Client data export functionality
* Bulk messaging capabilities
* Social media integration
* Payment history details
* Medical/health records

---

## 4. Success Metrics
* Client search speed <500ms
* Zero data breach incidents
* Message open rate >80%
* Client retention improvement >10%
* Staff satisfaction with CRM >4.5/5

---

## 5. Technical Considerations
* Implement virtual scrolling for large client lists
* Use Algolia or ElasticSearch for instant search
* Cache recent clients for offline access
* Encrypt sensitive data at rest
* Rate limit API calls per staff member
* Implement WebSocket for real-time LINE status