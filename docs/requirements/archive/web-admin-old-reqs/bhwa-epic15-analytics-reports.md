# PRD: EPIC 15 - Analytics, Reports & Financial Management

**Product:** BeautyHub (ビューティーハブ) - Web Admin Portal
**Document Version:** 1.0
**Date:** June 19, 2025
**Status:** Draft for Review
**Author:** Chief Technology Officer (CTO)

---

## 0. Notes for Implementation
* **Technology Stack:** Built using **React/Next.js with TypeScript**. Use Shadcn UI as the primary component library with Tailwind CSS. Use Recharts or Chart.js for data visualization.
* **Styling & Design System:** All UI components must adhere to the BeautyHub design system with adaptations for desktop-first Web Admin.
* **Language for Development:** All UI text, labels, and messages will be developed in **Japanese first** (日本語優先).
* **Modality:** This epic is exclusively for the **Web Admin Portal (Desktop)** accessed by salon owners/admins only.
* **Access Control:** All analytics and financial data require admin authentication.

## 1. Epic Overview

This epic provides comprehensive analytics, reporting, and financial management capabilities through the Web Admin portal. It enables salon owners to monitor real-time KPIs through interactive dashboards, generate P&L statements with manual expense tracking, create cash flow and Japanese tax reports, build custom reports with saved templates, leverage predictive analytics for revenue forecasting, visualize data through various chart types, and export all reports in multiple formats. The system transforms raw operational data into actionable business insights while ensuring compliance with Japanese financial reporting requirements.

---

## 2. Features within this Epic

### Feature 15.1: Real-Time Analytics Dashboard
* **Feature Description & User Goal:** Monitor key business metrics in real-time through interactive visualizations.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Core KPIs:
1. **Revenue Metrics**
   - Today's revenue vs target
   - MTD revenue vs last month
   - Revenue by hour (heatmap)

2. **Booking Metrics**
   - Bookings today/week/month
   - Booking sources breakdown
   - No-show rate trends

3. **Client Metrics**
   - New vs returning clients
   - Client retention rate
   - Average lifetime value

4. **Operational Metrics**
   - Staff utilization rate
   - Service popularity ranking
   - Peak hours analysis

#### Component Specification (`Screen: Analytics Dashboard` - Web Admin):

| Element Type | Content/Label (Japanese First) | Key Attributes/Behavior |
|:-------------|:------------------------------|:------------------------|
| **Header** | 分析ダッシュボード | With date picker |
| **Time Period Selector** | 期間: [今日 ▼] | Today/Week/Month/Custom |
| **KPI Cards Row 1** | | |
| Revenue Today | 本日の売上 | ¥125,000 |
| - vs Target | 目標比: 85% | Progress bar |
| - vs Yesterday | 前日比: +12% | Green/red arrow |
| Bookings Today | 本日の予約 | 23件 |
| - Completion Rate | 完了率: 91% | Donut chart |
| Active Clients | アクティブ顧客 | 1,245名 |
| - New This Month | 今月の新規: 45 | Highlighted |
| **Charts Section** | | |
| Revenue Trend | 売上推移 | Line chart, 30 days |
| - Toggle | 日別 / 週別 / 月別 | View options |
| Service Mix | サービス構成 | Pie chart |
| - Top Services | 上位5サービス | With percentages |
| Peak Hours | ピークタイム分析 | Heatmap |
| - Days × Hours | 曜日 × 時間帯 | Color intensity |
| **Staff Performance** | スタッフ実績 | |
| Utilization | 稼働率 | Horizontal bars |
| - Per Staff | 個人別稼働率 | With targets |
| Revenue/Staff | スタッフ別売上 | Bar chart |
| **Quick Actions** | | |
| Export | ダッシュボードをエクスポート | PDF/Image |
| Customize | ウィジェットをカスタマイズ | Add/remove KPIs |

#### Real-Time Updates:
```typescript
// WebSocket subscription for live metrics
const subscribeToDashboard = () => {
  const ws = new WebSocket(WS_URL);
  
  ws.on('revenue_update', (data) => {
    updateRevenueCard(data);
    updateRevenueChart(data);
  });
  
  ws.on('booking_update', (data) => {
    updateBookingMetrics(data);
    refreshUtilizationRate();
  });
};
```

---

### Feature 15.2: Financial Reports & P&L Generation
* **Feature Description & User Goal:** Generate profit & loss statements and other financial reports with manual expense tracking.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### P&L Components:
1. **Revenue** (Automated)
   - Service revenue
   - Product sales
   - Other income

2. **COGS** (Automated)
   - Product costs
   - Service supplies

3. **Operating Expenses** (Manual)
   - Rent
   - Utilities
   - Salaries
   - Marketing
   - Other expenses

#### Component Specification (`Screen: Financial Reports` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Report Selector** | レポートタイプ | Dropdown |
| - P&L | 損益計算書 | Default |
| - Cash Flow | キャッシュフロー | |
| - Tax Summary | 税務サマリー | |
| **Period Selection** | | |
| Month/Year | 2025年6月 | Month picker |
| Comparison | 比較期間 | Optional |
| **P&L Statement** | | |
| **Revenue Section** | 収益 | |
| Service Revenue | サービス売上 | ¥2,500,000 |
| Product Sales | 商品売上 | ¥500,000 |
| Total Revenue | 総収益 | ¥3,000,000 |
| **COGS Section** | 売上原価 | |
| Product Costs | 商品原価 | ¥150,000 |
| Supplies | 消耗品費 | ¥50,000 |
| Total COGS | 総原価 | ¥200,000 |
| **Gross Profit** | 粗利益 | ¥2,800,000 |
| Margin % | 粗利率 | 93.3% |
| **Operating Expenses** | 営業費用 | |
| Rent | 家賃 | [Manual input] |
| Utilities | 光熱費 | [Manual input] |
| Salaries | 人件費 | [Manual input] |
| Marketing | 広告宣伝費 | [Manual input] |
| Other | その他経費 | [Manual input] |
| Total OpEx | 総営業費用 | [Calculated] |
| **Net Profit** | 純利益 | [Calculated] |
| Net Margin % | 純利益率 | [Calculated] |
| **Actions** | | |
| Edit Expenses | 経費を編集 | Opens modal |
| Export | エクスポート | PDF/Excel |

#### Expense Input Modal:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Fixed Monthly Expenses** | 固定費 | |
| Rent | 家賃 | ¥ input |
| - Recurring | 毎月同額 | Checkbox |
| Utilities Base | 基本光熱費 | ¥ input |
| Staff Salaries | 基本給与 | ¥ input |
| Insurance | 保険料 | ¥ input |
| **Variable Expenses** | 変動費 | |
| Marketing | 今月の広告費 | ¥ input |
| Maintenance | 修繕費 | ¥ input |
| Training | 研修費 | ¥ input |
| Other | その他 | ¥ input |
| - Description | 説明 | Text field |
| **Save Options** | | |
| Save This Month | 今月のみ保存 | |
| Save as Default | デフォルトとして保存 | For recurring |

---

### Feature 15.3: Cash Flow & Tax Reports
* **Feature Description & User Goal:** Generate cash flow statements and Japanese tax compliance reports.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Cash Flow Categories:
1. **Operating Activities**
   - Cash from sales
   - Payments to suppliers
   - Salary payments

2. **Investing Activities**
   - Equipment purchases
   - Asset sales

3. **Financing Activities**
   - Loan proceeds/payments
   - Owner investments

#### Component Specification (`Tab: Cash Flow Report` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Period** | 期間: 2025年6月 | Month selector |
| **Opening Balance** | 月初残高 | ¥1,500,000 |
| **Operating Activities** | 営業活動 | |
| Cash Receipts | 現金収入 | |
| - From Sales | 売上収入 | ¥3,000,000 |
| - Other | その他収入 | ¥0 |
| Cash Payments | 現金支出 | |
| - Suppliers | 仕入支払 | -¥200,000 |
| - Salaries | 給与支払 | -¥800,000 |
| - Rent | 家賃支払 | -¥300,000 |
| - Other | その他支払 | -¥150,000 |
| Net Operating | 営業CF | ¥1,550,000 |
| **Investing Activities** | 投資活動 | |
| Equipment | 設備投資 | -¥100,000 |
| Net Investing | 投資CF | -¥100,000 |
| **Net Cash Flow** | 純キャッシュフロー | ¥1,450,000 |
| **Closing Balance** | 月末残高 | ¥2,950,000 |

#### Tax Reports (Japanese Requirements):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **消費税レポート** | Consumption Tax Report | |
| Period | 課税期間 | Quarter/Year |
| **Sales Tax** | 売上消費税 | |
| Taxable Sales | 課税売上高 | ¥3,000,000 |
| Tax Collected | 消費税額 | ¥300,000 |
| **Purchase Tax** | 仕入消費税 | |
| Taxable Purchases | 課税仕入高 | ¥200,000 |
| Tax Paid | 支払消費税 | ¥20,000 |
| **Net Tax** | 納付税額 | ¥280,000 |
| **確定申告用データ** | Tax Return Data | |
| Revenue Summary | 収入金額 | By category |
| Expense Summary | 必要経費 | By category |
| Depreciation | 減価償却費 | If applicable |
| Export | CSVエクスポート | For tax software |

---

### Feature 15.4: Custom Report Builder
* **Feature Description & User Goal:** Create and save custom reports with specific metrics and filters.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Report Components:
- Metrics selection
- Filter criteria
- Grouping options
- Visualization type
- Export format

#### Component Specification (`Screen: Custom Report Builder` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Report Name** | レポート名 | Required field |
| **Metrics Selection** | 指標を選択 | |
| Available Metrics | 利用可能な指標 | Drag from here |
| - Revenue | 売上 | |
| - Bookings | 予約数 | |
| - Clients | 顧客数 | |
| - Products Sold | 商品販売数 | |
| Selected Metrics | 選択した指標 | Drop here |
| **Filters** | フィルター | |
| Date Range | 期間 | Required |
| Service Type | サービスタイプ | Multi-select |
| Staff | スタッフ | Multi-select |
| **Grouping** | グループ化 | |
| Group By | グループ化基準 | Day/Week/Month |
| Secondary Group | 第2基準 | Service/Staff |
| **Visualization** | 表示形式 | |
| Chart Type | グラフタイプ | Line/Bar/Table |
| **Preview** | プレビュー | Live preview |
| Chart Preview | Real-time update | As config changes |
| **Actions** | | |
| Save Template | テンプレート保存 | For reuse |
| Generate | レポート生成 | Creates report |

#### Saved Templates:
```typescript
const defaultTemplates = [
  {
    name: 'スタッフ別月次実績',
    metrics: ['revenue', 'bookings', 'utilization'],
    groupBy: 'staff',
    period: 'month'
  },
  {
    name: 'サービス別売上分析',
    metrics: ['revenue', 'count'],
    groupBy: 'service',
    chartType: 'pie'
  },
  {
    name: '時間帯別稼働率',
    metrics: ['bookings', 'capacity'],
    groupBy: 'hour',
    chartType: 'heatmap'
  }
];
```

---

### Feature 15.5: Predictive Analytics & Forecasting
* **Feature Description & User Goal:** Forecast future revenue and bookings based on historical patterns.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Forecasting Features:
- Monthly revenue forecast
- Quarterly projections
- Seasonal pattern detection
- Trend analysis
- Confidence intervals

#### Component Specification (`Screen: Predictive Analytics` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Forecast Period** | 予測期間 | |
| Horizon | 予測範囲 | Next Month / Quarter |
| **Revenue Forecast** | 売上予測 | |
| Chart | 30-day forecast | Line with confidence |
| - Historical | 過去データ | Solid line |
| - Forecast | 予測 | Dashed line |
| - Confidence | 信頼区間 | Shaded area |
| Predicted Total | 予測売上: ¥3,200,000 | |
| Confidence | 信頼度: 85% | Based on data |
| **Influencing Factors** | 影響要因 | |
| Seasonal | 季節性: +5% | Summer boost |
| Trend | トレンド: +3% | Growth rate |
| Day of Week | 曜日影響 | Pattern shown |
| **Booking Forecast** | 予約数予測 | |
| Daily Average | 日平均: 28件 | Expected |
| Peak Days | ピーク予測 | Highlighted |
| **Alerts** | アラート設定 | |
| Unusual Pattern | 異常パターン | Auto-detect |
| - Example | 予約が通常の50%以下 | Warning |
| **What-If Analysis** | シナリオ分析 | |
| Staff Addition | スタッフ追加 | +1 person |
| Impact | 予測影響: +15% | Revenue increase |

#### Forecasting Algorithm:
```typescript
interface ForecastModel {
  // Simple time series decomposition
  components: {
    trend: number[];      // Linear/polynomial trend
    seasonal: number[];   // Monthly patterns
    weekly: number[];     // Day of week effects
    holiday: number[];    // Japanese holidays
  };
  
  forecast(horizon: number): {
    predictions: number[];
    lowerBound: number[];  // 80% confidence
    upperBound: number[];
    confidence: number;
  };
}
```

---

### Feature 15.6: KPI Tracking & Insights
* **Feature Description & User Goal:** Track detailed KPIs with automated insights and recommendations.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Tracked KPIs:
1. **Client Retention Rate** - % returning within 90 days
2. **Average Ticket Value** - Revenue per transaction
3. **Service Utilization** - Capacity vs actual
4. **Product Turnover** - Inventory efficiency
5. **Lifetime Value** - Average per client
6. **Lead Time** - Booking advance days
7. **Staff Productivity** - Revenue per hour

#### Component Specification (`Screen: KPI Insights` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **KPI Grid** | 主要指標 | Card layout |
| **Retention Card** | 顧客維持率 | |
| Current | 現在: 65% | Large number |
| Trend | 推移: ↑ 3% | vs last month |
| Benchmark | 目標: 70% | Progress bar |
| Insight | "水曜日の顧客が最も定着率が高い" | Auto-generated |
| **Average Ticket** | 平均客単価 | |
| Current | ¥8,500 | |
| Breakdown | サービス: ¥6,500, 商品: ¥2,000 | |
| Opportunity | "商品販売率を10%上げると..." | Calculation |
| **Utilization Rate** | 稼働率 | |
| Overall | 全体: 72% | Gauge chart |
| By Day | 曜日別 | Mini bar chart |
| Low Periods | 低稼働時間帯 | Highlighted |
| Suggestion | "火曜14-16時にキャンペーンを" | |
| **Quick Actions** | | |
| Set Targets | 目標を設定 | Per KPI |
| Email Report | レポートを送信 | Weekly digest |

---

### Feature 15.7: Export & Integration
* **Feature Description & User Goal:** Export reports in multiple formats with API-ready structure.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Export Features:
- Multiple formats (PDF, Excel, CSV)
- Email delivery
- API endpoints for integration
- Consistent formatting

#### Component Specification (`Modal: Export Options` - Any Report):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Format Selection** | エクスポート形式 | |
| PDF | PDF形式 | Print-ready |
| Excel | Excel形式 | With formulas |
| CSV | CSV形式 | Raw data |
| **Options** | | |
| Include Charts | グラフを含める | For PDF/Excel |
| Date Format | 日付形式 | YYYY-MM-DD |
| Language | 言語 | Japanese only |
| **Delivery** | 配信方法 | |
| Download | 直接ダウンロード | Default |
| Email | メール送信 | Input address |
| **Schedule** | スケジュール | Future feature |
| One-time | 今回のみ | Default |
| **Export Button** | エクスポート実行 | Generates file |

#### API Structure for Future Integrations:
```typescript
// RESTful API endpoints
GET /api/v1/analytics/reports
GET /api/v1/analytics/kpis
GET /api/v1/analytics/forecast
POST /api/v1/analytics/custom-report

// Response format
{
  "metadata": {
    "reportType": "revenue",
    "period": "2025-06",
    "generated": "2025-06-19T10:00:00Z"
  },
  "data": {
    "summary": {},
    "details": [],
    "charts": {}
  }
}
```

---

## 3. Out of Scope for this Epic (MVP)
* Industry benchmarking (deferred)
* Automated report scheduling
* Complex accounting integrations
* Multi-location consolidated reports
* AI-powered insights
* Real-time collaboration on reports
* White-label report branding
* Commission calculations
* Inventory valuation methods
* Budget vs actual tracking

## 4. Technical Considerations & Dependencies

### Database Schema:
```sql
-- Fixed expenses storage
CREATE TABLE fixed_expenses (
  salon_id UUID,
  expense_type VARCHAR(50),
  amount DECIMAL(10,2),
  is_recurring BOOLEAN,
  effective_date DATE,
  PRIMARY KEY (salon_id, expense_type, effective_date)
);

-- KPI targets
CREATE TABLE kpi_targets (
  salon_id UUID,
  kpi_name VARCHAR(50),
  target_value DECIMAL(10,2),
  period VARCHAR(20),
  PRIMARY KEY (salon_id, kpi_name)
);

-- Custom report templates
CREATE TABLE report_templates (
  id UUID PRIMARY KEY,
  salon_id UUID,
  name VARCHAR(255),
  configuration JSONB,
  created_at TIMESTAMP
);

-- Forecast cache
CREATE TABLE forecast_cache (
  salon_id UUID,
  metric VARCHAR(50),
  forecast_date DATE,
  predicted_value DECIMAL(10,2),
  confidence DECIMAL(3,2),
  created_at TIMESTAMP,
  PRIMARY KEY (salon_id, metric, forecast_date)
);
```

### Performance Requirements:
* Dashboard load: <3 seconds
* Report generation: <5 seconds
* Forecast calculation: <10 seconds
* Export generation: <15 seconds
* Real-time updates: <2 second delay

### Data Processing:
```typescript
// Aggregation pipeline for performance
interface AnalyticsPipeline {
  // Pre-aggregate common metrics
  hourlyAggregation(): void;
  dailyAggregation(): void;
  
  // Cache frequently accessed data
  cacheStrategy: {
    ttl: 300, // 5 minutes
    invalidateOn: ['transaction', 'booking']
  };
}
```

### Chart Library Integration:
* Recharts for React components
* Chart.js for complex visualizations
* D3.js for custom graphics
* Responsive design required
* Export to image capability