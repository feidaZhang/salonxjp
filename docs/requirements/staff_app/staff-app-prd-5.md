# PRD: EPIC-S5 - Learning & Development

**Product:** BeautyHub Staff App (ビューティーハブ・スタッフアプリ)  
**Document Version:** 1.0  
**Date:** January 2025  
**Status:** Ready for Development  
**Author:** Chief Product Officer (CPO)

---

## 0. Notes for Implementation
* **Gamification:** Implement XP points and levels to make learning engaging
* **Progress Tracking:** All learning activities must be logged with timestamps
* **Certification:** Digital certificates stored permanently in the system
* **Feedback Loop:** Client reviews linked to skill development insights
* **Mobile-First:** All features optimized for smartphone learning on-the-go

---

## 1. Epic Overview

This epic transforms staff development from unmeasured practice to a structured, engaging journey. It provides tools to track training hours, log skill development, receive client feedback, set career goals, and visualize progression—addressing the core issue of staff not knowing their true experience level and growth trajectory.

---

## 2. Features within this Epic

### Feature S5.1: Training Hours Tracker
* **Feature Description & User Goal:** Enable staff to accurately log and track their training hours across different skill categories, providing concrete evidence of experience.
* **Modality:** Staff Mobile Web (Learning Tab)
* **Priority:** MVP Must-Have

#### Learning Dashboard:

```
📚 スキル開発センター

総訓練時間: 1,847時間
レベル: Senior Stylist (Lv.23)
[████████████░░░] 次レベルまで153h

--- 今月の学習 ---
訓練時間: 24時間
新スキル: ハイライト技術
達成率: 120% 🔥

[訓練を記録] [スキル一覧]
```

#### Training Log Interface:

```
➕ 訓練記録を追加

日付: [2025/01/17]
時間: [09:00] - [11:00]
種類: [カット技術 ▼]

詳細:
[メンズフェードカット練習
 講師: 山田先輩
 3名のモデルで実践]

証拠: 
[📷 写真を追加]
[📎 証明書をアップロード]

獲得XP: +20 ⭐

[保存する]
```

#### Skill Categories & Hours:

```
💇 スキル別訓練時間

カット技術
[████████████████] 520h
- ベーシック: 200h ✅
- レイヤー: 150h ✅
- メンズ: 120h ✅
- 特殊: 50h 🔄

カラー技術  
[██████████░░░░░] 380h
- 基本カラー: 200h ✅
- ハイライト: 100h ✅
- ブリーチ: 80h 🔄

パーマ技術
[████████░░░░░░░] 245h
- コールド: 120h ✅
- デジタル: 80h ✅
- 特殊: 45h 🔄

トリートメント
[██████░░░░░░░░░] 180h

ヘアセット
[████░░░░░░░░░░░] 95h

接客・カウンセリング
[███████████░░░░] 427h

[詳細を見る]
```

#### Experience Milestones:

```
🏆 経験マイルストーン

達成済み ✅
―――――――――
100時間: 見習い卒業
500時間: ジュニア認定
1000時間: スタイリスト認定
1500時間: シニア認定

次の目標 🎯
―――――――――
2000時間: エキスパート
あと153時間！

3000時間: マスター
5000時間: グランドマスター
```

---

### Feature S5.2: Skill Certification System
* **Feature Description & User Goal:** Track and display professional certifications and completed training programs with digital badges.
* **Modality:** Staff Mobile Web (Certifications)
* **Priority:** MVP Must-Have

#### Certification Gallery:

```
🏅 取得資格・認定

--- 公式資格 ---
[美容師免許]
取得: 2018/03/15
番号: TK-123456

[管理美容師]
取得: 2023/04/01
番号: MK-789012

--- 技術認定 ---
[カラーリスト認定 Lv.3]
発行: 資生堂プロ
取得: 2024/06/15
[証明書を見る]

[パーママスター]
発行: BeautyHub Academy
取得: 2024/12/20
[証明書を見る]

--- 研修修了 ---
[接客マナー研修]
[SNSマーケティング]
[サロン経営基礎]

[新規追加]
```

#### Add Certification:

```
📜 資格を追加

種類: [技術認定 ▼]
- 公式資格
- 技術認定  
- 研修修了
- 大会受賞

名称: [_______________]
発行元: [_____________]
取得日: [2025/01/17]
有効期限: [無期限 ▼]

証明書:
[📷 写真をアップロード]

[保存する]
```

#### Digital Badge Display:

```
🎖️ デジタルバッジ

--- レアリティ: レジェンド ---
[✨] 1000時間マスター

--- レアリティ: エピック ---
[🏆] カラーリスト Lv.3
[🥇] 月間MVP 3回

--- レアリティ: レア ---
[⭐] 顧客満足度 95%+
[🎯] 売上目標達成 連続6ヶ月
[📚] 研修皆勤賞

--- レアリティ: コモン ---
[💇] カット検定合格
[🎨] カラー検定合格
[💪] 100時間達成

[全バッジを見る (23個)]
```

---

### Feature S5.3: Client Feedback & Reviews
* **Feature Description & User Goal:** View and analyze client feedback to identify strengths and areas for improvement.
* **Modality:** Staff Mobile Web (Feedback Tab)
* **Priority:** MVP Must-Have

#### Feedback Dashboard:

```
⭐ お客様評価

総合評価: 4.8/5.0
レビュー数: 156件

--- 最新のフィードバック ---

山田 花子様 ⭐⭐⭐⭐⭐
2025/01/15
「いつも丁寧で、要望を
 完璧に理解してくれます」
カテゴリ: 技術力、接客

佐藤 美咲様 ⭐⭐⭐⭐
2025/01/10  
「仕上がりは満足。
 もう少し時間短縮できれば」
カテゴリ: 技術力、時間管理

[もっと見る]
```

#### Skill-Based Analysis:

```
📊 スキル別評価

技術力
[█████████████████] 4.9
「正確」「丁寧」「センスが良い」

接客・コミュニケーション
[████████████████░] 4.8
「話しやすい」「親切」「笑顔」

時間管理
[██████████████░░░] 4.3
「予定通り」「少し長い」

提案力
[████████████████░] 4.7
「的確」「押し付けない」

知識
[█████████████████] 4.9
「詳しい」「最新情報」「安心」
```

#### Improvement Insights:

```
💡 成長のヒント

強み 💪
1. 技術の正確性が高評価
2. 髪質診断が的確
3. 優しい接客が好評

改善ポイント 📈
1. 施術時間の短縮
   平均より15分長い
   → 効率化のコツを学ぶ

2. スタイリング指導
   「家での再現が難しい」3件
   → 説明方法を改善

推奨トレーニング:
[タイムマネジメント研修]
[ホームケア指導法]
```

---

### Feature S5.4: Career Goal Setting
* **Feature Description & User Goal:** Set and track personal career goals with visual progress tracking and milestone celebrations.
* **Modality:** Staff Mobile Web (Goals Section)
* **Priority:** MVP Must-Have

#### Goal Dashboard:

```
🎯 キャリア目標

--- 2025年の目標 ---

年間売上 ¥1,200万
[████████░░░░] ¥580万/¥1,200万
ペース: ✅ 順調

スキル習得: カラーリスト Lv.3
[███████████░] 筆記試験合格
次: 実技試験 (2/15)

顧客基盤: 200名
[██████████░░] 145名/200名
月平均: +5名

[目標を編集]
```

#### Goal Creation Wizard:

```
🎯 新しい目標を設定

カテゴリ: [スキル向上 ▼]
- 売上・数値目標
- スキル向上
- 資格取得
- 顧客満足度
- 個人ブランディング

具体的な目標:
[インスタフォロワー1000人]

期限: [2025/12/31]

マイルストーン:
1. [3ヶ月で300人]
2. [6ヶ月で600人]
3. [年末までに1000人]

なぜこの目標？
[集客力を高めて独立準備]

[設定する]
```

#### Progress Visualization:

```
📈 成長グラフ

   売上成長率（月別）
   
150%|     ╱╲
    |    ╱  ╲ ✨目標達成!
120%|   ╱    ╲╱
    |  ╱
100%|─╯──────────
    |
 80%|
    └─────────────
     J F M A M J

前年同月比: +23%
サロン平均: +12%

あなたの成長 > サロン平均 🎉
```

---

### Feature S5.5: Learning Journal & Reflection
* **Feature Description & User Goal:** Document daily learnings and reflections to track soft skill development and personal insights.
* **Modality:** Staff Mobile Web (Journal)
* **Priority:** MVP Must-Have

#### Journal Entry:

```
📝 今日の学び

2025年1月17日（金）

技術的な学び:
[グレーカラーで黄味を
 抑える配合を教わった
 8:2の比率が最適]

接客での気づき:
[初回客には施術中の
 説明を丁寧にすると
 安心される]

失敗から学んだこと:
[時間配分ミス。カラーの
 放置時間を有効活用する]

明日への目標:
[時間管理を意識して
 15分短縮を目指す]

#カラー技術 #時間管理

[保存する]
```

#### Learning Timeline:

```
📚 学びの軌跡

2025年1月
―――――――――
17日: 時間管理の改善策
16日: 新規客対応のコツ
15日: ハイライト配置法
14日: 頭皮ケアの知識
[...]

タグ別:
#カラー技術 (45)
#接客 (38)
#時間管理 (23)
#トレンド (19)

[検索] [エクスポート]
```

#### AI Learning Insights:

```
🤖 AI学習アシスタント

あなたの成長パターン:

1. カラー技術の習得が早い
   → 月平均8つの新技法

2. 時間管理が課題
   → 3ヶ月連続で言及

3. 顧客対応力が向上中
   → 満足度15%アップ

おすすめ学習:
[効率的な施術フロー]
予想習得時間: 20h
期待効果: 15分/人短縮

[詳細を見る]
```

#### Peer Learning:

```
👥 チーム学習

山田さんがシェア:
「ブリーチの塗布順序」
[読む] [いいね!]

あなたの投稿:
「グレーカラーの配合」
👍 12  💬 3

今月の学習チャンピオン:
🏆 鈴木さん (投稿15)

[新規投稿]
```

---

## 3. Out of Scope for this Epic
* External course marketplace
* Video training content
* Certification exam system
* Salary negotiation tools
* Career counseling chat
* Skills assessment tests

---

## 4. Success Metrics
* Daily journal entry rate >60%
* Goal completion rate >70%
* Skill tracking accuracy 100%
* User engagement 5+ times/week
* Career progression satisfaction >4.5/5

---

## 5. Technical Considerations
* Use Chart.js for progress visualizations
* Implement streak tracking with Redis
* Store certificates in secure S3 bucket
* Natural language processing for journal insights
* Gamification engine for XP/levels
* Export journal as PDF for portfolio