# PRD: EPIC-S2 - Staff Dashboard & Analytics

**Product:** BeautyHub Staff App (ビューティーハブ・スタッフアプリ)  
**Document Version:** 1.0  
**Date:** January 2025  
**Status:** Ready for Development  
**Author:** Chief Product Officer (CPO)

---

## 0. Notes for Implementation
* **Real-time Updates:** Use Supabase Realtime for live commission and booking updates
* **Performance:** Dashboard must load in <2 seconds on 4G mobile
* **Caching:** Implement aggressive caching for historical data
* **Responsive:** Mobile-first design, optimized for smartphones
* **Calculations:** All commission calculations done server-side for consistency

---

## 1. Epic Overview

This epic delivers a comprehensive personal dashboard for salon staff to track their performance, commissions, and progress in real-time. It transforms the current manual, opaque process into a transparent, motivating system that helps staff understand their earnings and growth trajectory.

---

## 2. Features within this Epic

### Feature S2.1: Personal Performance Dashboard
* **Feature Description & User Goal:** Provide staff with an at-a-glance view of their daily, weekly, and monthly performance metrics with real-time updates.
* **Modality:** Staff Mobile Web (Home Screen)
* **Priority:** MVP Must-Have

#### Dashboard Layout (Mobile):

```
🌟 こんにちは、田中さん！
2025年1月17日（金）

--- 本日の実績 ---
売上: ¥45,000 / ¥60,000 (75%)
[████████████░░░░░] 

来客: 6名 / 8名
次の予約: 14:30 山田様（カット＆カラー）

--- 今月の実績 ---
売上: ¥580,000 / ¥800,000
[██████████░░░░░░░░] 72.5%

予想歩合: ¥145,000
(25% + ボーナス ¥5,000)

<リアルタイム更新中...>

[詳細を見る ↓]
```

#### Key Metrics Display:
1. **Daily Snapshot**
   - Current sales vs. daily target
   - Customers served vs. booked
   - Next appointment countdown
   - Progress bar animation

2. **Monthly Overview**
   - Total sales with visual progress
   - Commission estimate (real-time)
   - Ranking within salon (optional)
   - Days remaining in month

3. **Quick Stats** (Swipeable cards)
   - Average ticket: ¥7,250
   - Top service: カラー (45%)
   - Client retention: 85%
   - Product sales: ¥45,000

#### Real-time Features:
- WebSocket connection for instant updates
- Celebration animation on target achievement
- Push notification on commission milestones
- Live ranking updates (if enabled by salon)

---

### Feature S2.2: Commission Tracking & Calculator
* **Feature Description & User Goal:** Provide transparent, detailed commission tracking with historical data and projections.
* **Modality:** Staff Mobile Web (Commission Section)
* **Priority:** MVP Must-Have

#### Commission Dashboard:

```
💰 歩合管理
2025年1月

--- 今月の歩合 ---
基本歩合 (25%): ¥145,000
達成ボーナス: ¥5,000
-----------------
予想合計: ¥150,000

支払予定日: 1月25日

[詳細を見る]

--- 歩合計算ルール ---
売上 ¥0-50万: 20%
売上 ¥50-80万: 25%
売上 ¥80万+: 30%

[過去の履歴を見る]
```

#### Detailed Commission View:

##### 1. Calculation Breakdown
```
期間: 2025年1月1日〜17日

技術売上:
- カット: ¥120,000 × 25% = ¥30,000
- カラー: ¥180,000 × 25% = ¥45,000
- パーマ: ¥80,000 × 25% = ¥20,000
- トリート: ¥60,000 × 25% = ¥15,000

店販売上:
- 商品: ¥140,000 × 10% = ¥14,000

ボーナス:
- 指名率90%+: ¥5,000
- 月間MVP: ¥0 (未確定)

小計: ¥129,000
源泉徴収: -¥12,900
-----------------
手取予想: ¥116,100
```

##### 2. Historical View
- Monthly comparison chart (6 months)
- Year-to-date earnings
- Best month highlighting
- Growth percentage

##### 3. Commission Simulator
```
もし今月¥100万売上げたら...

基本歩合: ¥280,000 (28%)
達成ボーナス: ¥15,000
-----------------
合計: ¥295,000 💰

[目標まであと ¥420,000]
```

---

### Feature S2.3: Sales Analytics & Insights
* **Feature Description & User Goal:** Provide actionable insights about sales patterns, popular services, and growth opportunities.
* **Modality:** Staff Mobile Web (Analytics Tab)
* **Priority:** MVP Must-Have

#### Analytics Dashboard:

##### 1. Service Performance
```
サービス別売上（今月）

カラー        ¥280,000 (35%)
[████████████████░░░░]

カット        ¥200,000 (25%)
[████████████░░░░░░░░]

パーマ        ¥160,000 (20%)
[██████████░░░░░░░░░░]

トリートメント ¥120,000 (15%)
[███████░░░░░░░░░░░░░]

その他        ¥40,000 (5%)
[██░░░░░░░░░░░░░░░░░░]
```

##### 2. Client Analytics
```
顧客分析

総顧客数: 145名
新規顧客: 12名（今月）
リピート率: 85%
平均来店周期: 6.5週間

--- 優良顧客TOP5 ---
1. 山田様 - ¥45,000/月
2. 佐藤様 - ¥38,000/月
3. 鈴木様 - ¥35,000/月
4. 高橋様 - ¥32,000/月
5. 田中様 - ¥30,000/月

[全顧客リストを見る]
```

##### 3. Time Analytics
```
時間帯別パフォーマンス

09-12時: ¥125,000 ⭐⭐⭐⭐⭐
12-15時: ¥95,000  ⭐⭐⭐⭐
15-18時: ¥145,000 ⭐⭐⭐⭐⭐
18-21時: ¥85,000  ⭐⭐⭐

最も効率的: 土曜午前
改善余地: 平日夕方
```

##### 4. Growth Insights (AI-Powered)
```
💡 成長のヒント

1. カラー施術が好調です！
   関連メニューの提案で売上15%UP可能

2. 木曜日の予約が少なめ
   既存客への特別オファーを検討

3. 新規客のリピート率が高い
   紹介キャンペーンで集客UP

[詳しく見る]
```

---

### Feature S2.4: Goal Setting & Progress Tracking
* **Feature Description & User Goal:** Enable staff to set personal goals and track progress with visual motivators.
* **Modality:** Staff Mobile Web (Goals Section)
* **Priority:** MVP Must-Have

#### Goal Management Interface:

##### 1. Goal Creation
```
🎯 目標設定

月間売上目標
[¥1,000,000___] 
現在: ¥580,000 (58%)

新規顧客獲得
[15名___]
現在: 8名 (53%)

スキル目標
[メンズカット講習修了]
進捗: 6/10時間 (60%)

[新しい目標を追加]
```

##### 2. Progress Visualization
```
2025年1月の進捗

売上目標まで
[███████████░░░░░] 58%
あと¥420,000

ペース: ✅ 順調
予想達成日: 1月28日

--- マイルストーン ---
✅ ¥250,000 達成 (1/7)
✅ ¥500,000 達成 (1/15)
⭕ ¥750,000 (1/23予定)
⭕ ¥1,000,000 (1/28予定)
```

##### 3. Achievement Badges
```
🏆 獲得バッジ

[⭐] 月間売上100万円
[🔥] 30日連続目標達成
[💎] VIP顧客10名獲得
[🎯] 四半期MVP

--- 獲得間近 ---
[🌟] リピート率90%+
   あと2名で達成！
```

---

### Feature S2.5: Real-time Notifications & Alerts
* **Feature Description & User Goal:** Keep staff informed with smart notifications about their performance and opportunities.
* **Modality:** Staff Mobile Web (Push Notifications)
* **Priority:** MVP Must-Have

#### Notification Types:

##### 1. Achievement Alerts
- "🎉 目標の50%を達成しました！"
- "💰 今月の歩合が¥100,000を超えました"
- "⭐ 新記録！本日の売上¥80,000"

##### 2. Opportunity Alerts
- "📅 明日14時に空き時間があります"
- "👥 山田様が2ヶ月来店されていません"
- "💡 土曜日の予約がまだ60%です"

##### 3. Update Notifications
- "✅ 歩合計算が更新されました"
- "📊 先月の実績レポートが見れます"
- "🎯 新しい月間目標を設定しましょう"

#### Notification Settings:
```
通知設定

売上更新 [ON ✓]
目標達成 [ON ✓]
予約変更 [ON ✓]
ヒント提案 [OFF ]

通知時間帯
09:00 - 21:00
```

---

## 3. Out of Scope for this Epic
* Comparative analytics with other staff (unless owner enables)
* Financial advice or tax calculations
* Automated goal recommendations
* Integration with external finance apps
* Detailed P&L statements

---

## 4. Success Metrics
* Daily active usage rate >80%
* Average session time >3 minutes
* Goal completion rate >60%
* Commission calculation accuracy 100%
* User satisfaction score >4.5/5

---

## 5. Technical Considerations
* Use Chart.js for data visualizations
* Implement service worker for offline viewing
* Redis caching for commission calculations
* WebSocket for real-time updates
* Progressive loading for historical data
* Optimize for low-end smartphones