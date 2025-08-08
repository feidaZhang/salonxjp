# PRD: EPIC-S4 - Shift & Schedule Management

**Product:** BeautyHub Staff App (ビューティーハブ・スタッフアプリ)  
**Document Version:** 1.0  
**Date:** January 2025  
**Status:** Ready for Development  
**Author:** Chief Product Officer (CPO)

---

## 0. Notes for Implementation
* **Real-time Sync:** Schedule changes must sync immediately across all platforms
* **Conflict Prevention:** System must prevent double-booking and capacity conflicts
* **Notification System:** All schedule changes trigger appropriate notifications
* **Mobile Optimization:** Calendar must be touch-friendly for mobile devices
* **Offline Support:** View-only mode when offline, queue changes for sync

---

## 1. Epic Overview

This epic provides staff with comprehensive schedule management capabilities, including viewing their appointments, requesting schedule changes, swapping shifts with colleagues, and managing their availability. It transforms scheduling from a top-down process to a collaborative system that respects staff preferences while maintaining salon operations.

---

## 2. Features within this Epic

### Feature S4.1: Personal Schedule Calendar
* **Feature Description & User Goal:** Enable staff to view their complete schedule with appointments, breaks, and tasks in an intuitive calendar interface.
* **Modality:** Staff Mobile Web (Schedule Tab)
* **Priority:** MVP Must-Have

#### Calendar Views:

##### Daily View (Default):
```
📅 2025年1月17日（金）
   [昨日] [今日] [明日]

08:00 ―――――――――――――
09:00 ―――――――――――――
      山田 花子 様
09:30 カット＆カラー (2.5h)
      💰 ¥18,000
10:00 担当: あなた
      ―――――――――――――
10:30 
      ―――――――――――――
11:00 
11:30 ―――――――――――――
      
12:00 🍱 休憩 (1h)
      
13:00 ―――――――――――――
      佐藤 美咲 様
13:30 パーマ (2h)
      💰 ¥15,000
14:00 担当: あなた
      
14:30 ―――――――――――――
15:00 
15:30 ⚡ 空き時間
      [予約を入れる]
16:00 
      ―――――――――――――
16:30 田中 恵子 様
      トリートメント (1h)
17:00 💰 ¥8,000
      担当: あなた
17:30 ―――――――――――――

本日の予定: 4名
予想売上: ¥41,000
稼働率: 75%
```

##### Weekly View:
```
📅 今週のスケジュール
2025/1/13(月) - 1/19(日)

    月  火  水  木  金  土  日
    13  14  15  16  17  18  19
    
午前 ●  ●  ●  ●  ●  ●  休
    2   3   2   1   2   4

午後 ●  ●  ●  ●  ●  ●  
    3   2   3   2   2   5
    
計  5   5   5   3   4   9   0

[詳細表示]

● 予約あり
○ 空き時間
― 休み

今週の予約: 31名
予想売上: ¥465,000
```

##### Monthly Overview:
```
📅 2025年1月

日 月 火 水 木 金 土
      1  2  3  4
   休 5  6  4  8
5  6  7  8  9  10 11
休 5  5  5  3  4  9
[...]

出勤日数: 22日
総予約数: 156名
月間売上: ¥580,000

[シフト希望を提出]
```

#### Appointment Details:
```
予約詳細

山田 花子 様
2025/1/17 09:30-12:00

メニュー: カット＆カラー
料金: ¥18,000
所要時間: 2.5時間

前回来店: 12/15 (33日前)
前回内容: カット＆カラー

📝 注意事項:
- 頭皮が敏感
- イルミナカラー希望

[カルテを見る] [メッセージ]
```

---

### Feature S4.2: Shift Change Requests
* **Feature Description & User Goal:** Allow staff to request schedule changes, time off, and shift modifications with manager approval workflow.
* **Modality:** Staff Mobile Web (Request System)
* **Priority:** MVP Must-Have

#### Request Types:

##### 1. Time Off Request:
```
🏖️ 休暇申請

種類: [有給休暇 ▼]
- 有給休暇
- 病気休暇
- 私用

期間:
開始: [2025/02/01]
終了: [2025/02/03]
日数: 3日間

理由:
[友人の結婚式のため___________]

既存予約: 12件
※マネージャーが再割当します

[申請する]
```

##### 2. Shift Time Change:
```
⏰ シフト時間変更

日付: 2025/1/25(土)

現在: 09:00 - 18:00
変更: 11:00 - 20:00

理由:
[朝に私用があるため_________]

影響: 予約1件の時間調整必要

[申請する]
```

##### 3. Additional Shift Request:
```
➕ 追加シフト希望

希望日: 2025/1/20(月)
時間: 10:00 - 19:00

メモ:
[もっと働きたいです________]

[申請する]
```

#### Request Status Tracking:
```
📋 申請履歴

申請中 (2)
―――――――――――
2025/1/25 時間変更
11:00-20:00
ステータス: 承認待ち

2025/2/1-3 有給休暇
友人の結婚式
ステータス: 承認待ち
―――――――――――

承認済み (5)
―――――――――――
2025/1/10 早退
体調不良
承認: 田中マネージャー
[もっと見る]
```

---

### Feature S4.3: Shift Swap System
* **Feature Description & User Goal:** Enable staff to swap shifts with colleagues directly, with automatic compatibility checking.
* **Modality:** Staff Mobile Web (Swap Feature)
* **Priority:** MVP Must-Have

#### Shift Swap Interface:

##### Initiate Swap:
```
🔄 シフト交換

交換したいシフト:
2025/1/25(土) 09:00-18:00

交換可能なスタッフ:
―――――――――――
鈴木さん ✓
1/25 休み予定
スキル: カット、カラー、パーマ
[交換をリクエスト]

山田さん ✓
1/25 13:00-21:00
スキル: カット、カラー
[交換をリクエスト]

高橋さん ✗
スキル不一致（パーマ不可）
―――――――――――

自動マッチング条件:
✓ 必要スキル保有
✓ 労働時間規定内
✓ 予約対応可能
```

##### Swap Request Notification:
```
🔔 シフト交換リクエスト

田中さんからのリクエスト:

あなたの: 1/25(土) 休み
交換: 1/25(土) 09:00-18:00

予約詳細:
- 09:30 カット
- 11:00 カラー
- 14:00 パーマ
- 16:00 カット

メッセージ:
「急用ができました。
 交換お願いできますか？」

[承認] [拒否] [相談する]
```

#### Swap History:
```
📊 交換履歴

今月の交換: 2回

2025/1/10
自分の休み → 鈴木さんのシフト
理由: 体調不良

2024/12/28
自分のシフト → 山田さんの休み
理由: 年末旅行

交換バランス: +1
(もらった: 2 / あげた: 1)
```

---

### Feature S4.4: Availability Management
* **Feature Description & User Goal:** Allow staff to set their preferred working hours and blocked times for better work-life balance.
* **Modality:** Staff Mobile Web (Settings)
* **Priority:** MVP Must-Have

#### Availability Settings:

##### Regular Availability:
```
📋 基本勤務可能時間

      可能時間帯
月曜: [10:00] - [19:00] ✓
火曜: [09:00] - [18:00] ✓
水曜: [10:00] - [19:00] ✓
木曜: [定休日_________] ✗
金曜: [09:00] - [18:00] ✓
土曜: [09:00] - [20:00] ✓
日曜: [10:00] - [18:00] ✓

希望勤務時間/週: [40時間]

[保存する]
```

##### Specific Date Blocks:
```
🚫 特定日ブロック

ブロック済み:
―――――――――――
2025/2/14 終日
バレンタインデー

2025/3/3 午後
子供の卒業式

2025/4/1-7 終日
家族旅行
―――――――――――

[新規ブロック追加]

日付: [_________]
時間: [終日 ▼]
理由: [_________]

※3ヶ月前から設定可能
```

##### Preferred Patterns:
```
⭐ 勤務パターン希望

希望パターン:
□ 早番優先 (09:00-18:00)
☑ 遅番OK (11:00-20:00)
□ 通し勤務希望
☑ 分割勤務OK

週末勤務:
☑ 土曜勤務OK
□ 日曜は月2回まで

その他の希望:
[木曜は子供の送迎で
 難しいです_______]

[更新する]
```

---

### Feature S4.5: Schedule Notifications
* **Feature Description & User Goal:** Keep staff informed about their schedule with smart notifications and reminders.
* **Modality:** Staff Mobile Web (Push/Email)
* **Priority:** MVP Must-Have

#### Notification Types:

##### 1. Daily Reminders:
```
🔔 明日の予定

2025/1/18(土)の予定
出勤: 09:00
予約: 8名
初回客: 2名

--- スケジュール ---
09:00 新規・田中様
11:00 山田様(VIP)
13:00 休憩
14:00 佐藤様
[...]

予想売上: ¥72,000
頑張りましょう！💪
```

##### 2. Change Alerts:
```
⚠️ 予約変更

山田様の予約が変更されました

変更前: 1/20 14:00
変更後: 1/20 16:00

自動で空き時間を調整しました
[詳細を確認]
```

##### 3. Approval Notifications:
```
✅ 申請承認

休暇申請が承認されました
期間: 2/1-2/3
承認者: 店長

既存予約は他スタッフに
割り当てられました
```

##### 4. Reminder Settings:
```
🔔 通知設定

前日リマインダー
[21:00 ▼] [ON ✓]

当日リマインダー  
[07:00 ▼] [ON ✓]

予約変更通知
[即時] [ON ✓]

シフト申請結果
[即時] [ON ✓]

交換リクエスト
[即時] [ON ✓]
```

---

## 3. Out of Scope for this Epic
* Automated scheduling AI
* Cross-salon shift sharing  
* Overtime calculation
* Payroll integration
* Complex rotation patterns
* Multi-location scheduling

---

## 4. Success Metrics
* Shift swap success rate >80%
* Request approval time <24 hours
* Schedule conflict rate <1%
* Staff satisfaction with flexibility >4.5/5
* Notification engagement rate >90%

---

## 5. Technical Considerations
* Use fullcalendar.js for calendar UI
* Implement optimistic UI updates
* Queue offline changes with service worker
* Real-time updates via WebSocket
* Conflict detection algorithm
* Push notifications via FCM