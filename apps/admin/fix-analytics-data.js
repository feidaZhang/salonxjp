#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

console.log("🔧 Fixing analytics data structures...\n");

// Fix insights page mock data
const fixInsightsData = () => {
  const filePath = path.join(
    process.cwd(),
    "src/app/analytics/insights/page.tsx",
  );

  if (!fs.existsSync(filePath)) {
    console.log("⚠️  insights/page.tsx not found");
    return;
  }

  let content = fs.readFileSync(filePath, "utf8");

  // Replace the entire mock data section with properly structured data
  const mockDataSection = `
        const mockData: BusinessIntelligenceData = {
          patternRecognition: {
            customerBehavior: [
              {
                pattern: '午後の予約集中パターン',
                frequency: 78,
                impact: 23.5,
                trend: 'increasing',
                description: '平日14-16時に予約が集中し、他時間帯の稼働率が低下',
                recommendedAction: '午前中割引キャンペーンの実施'
              },
              {
                pattern: '新規お客様のリピート行動',
                frequency: 65,
                impact: 31.2,
                trend: 'stable',
                description: '初回来店から2週間以内の再来店率が高いお客様の特徴を特定',
                recommendedAction: '2週間後フォローアップキャンペーン'
              },
              {
                pattern: '季節別サービス選択傾向',
                frequency: 89,
                impact: 28.7,
                trend: 'increasing',
                description: '季節によるサービス選択に明確なパターンが存在',
                recommendedAction: '季節限定メニューの充実'
              }
            ],
            operationalPatterns: [
              {
                pattern: '優秀スタッフのパフォーマンス分析',
                category: 'staff',
                confidence: 87.3,
                description: '特定のスタッフの午後の作業効率が15%向上',
                opportunity: 'シフトスケジュールの最適化'
              },
              {
                pattern: '在庫消費の周期性',
                category: 'inventory',
                confidence: 92.1,
                description: '特定商品の消費パターンに3週間周期を発見',
                opportunity: '発注タイミングの自動化'
              }
            ],
            seasonalTrends: [
              {
                period: '春季(3-5月)',
                metric: 'カラーリング需要',
                variance: 34.5,
                predictability: 91.2,
                optimization: '3月開始の早期キャンペーン'
              },
              {
                period: '夏季(6-8月)',
                metric: 'ショートカット需要',
                variance: 28.3,
                predictability: 87.6,
                optimization: 'スタッフ配置の調整'
              }
            ]
          },
          predictiveAnalytics: {
            revenueForecast: [
              { month: '2月', predicted: 4723000, confidence: 89.5, factors: ['季節要因', '新規キャンペーン'] },
              { month: '3月', predicted: 5156000, confidence: 85.2, factors: ['春季需要増', '卒業シーズン'] },
              { month: '4月', predicted: 4892000, confidence: 87.8, factors: ['新学期効果', '転勤需要'] },
              { month: '5月', predicted: 4657000, confidence: 84.1, factors: ['GW影響', '母の日需要'] },
              { month: '6月', predicted: 4834000, confidence: 86.3, factors: ['梅雨対策需要', '結婚式需要'] }
            ],
            customerLifetime: {
              segmentation: [
                { segment: 'プレミアムお客様', size: 156, avgLifetimeValue: 284000, retentionRate: 94.2, growthPotential: 23.5 },
                { segment: 'レギュラーお客様', size: 342, avgLifetimeValue: 156000, retentionRate: 78.9, growthPotential: 31.8 },
                { segment: 'ライトお客様', size: 267, avgLifetimeValue: 89000, retentionRate: 62.4, growthPotential: 45.2 }
              ],
              churnPrediction: [
                { riskLevel: 'high', customerCount: 23, predictedChurn: 78.5, preventionStrategy: '個別フォローアップとスペシャルオファー' },
                { riskLevel: 'medium', customerCount: 45, predictedChurn: 45.2, preventionStrategy: 'リテンションキャンペーンの実施' },
                { riskLevel: 'low', customerCount: 697, predictedChurn: 12.1, preventionStrategy: '定期的なコミュニケーション維持' }
              ]
            },
            demandForecasting: [
              { service: 'カット', predictedDemand: 245, seasonality: 1.12, capacity: 280, recommendation: '現在の容量で十分対応可能' },
              { service: 'カラーリング', predictedDemand: 189, seasonality: 1.34, capacity: 160, recommendation: '春季に向けて容量拡張を検討' }
            ]
          },
          optimizationRecommendations: [
            {
              category: 'revenue',
              title: '動的価格設定の導入',
              description: '需要予測に基づいて時間帯・曜日別の価格を最適化し、収益を最大化',
              impact: { revenue: 18.7, efficiency: 12.3, satisfaction: -2.1 },
              implementation: { effort: 'medium', timeline: '2-3ヶ月', cost: 450000, roi: 234.7 },
              priority: 'high',
              dataPoints: ['予約パターン分析', '価格弾力性データ', '競合調査']
            }
          ],
          businessHealth: {
            kpiTrends: [
              { kpi: 'お客様満足度', current: 89.3, target: 92.0, trend: 2.8, status: 'good' },
              { kpi: 'スタッフ生産性', current: 76.8, target: 80.0, trend: 4.2, status: 'good' },
              { kpi: '新規お客様獲得率', current: 23.5, target: 25.0, trend: -1.2, status: 'warning' },
              { kpi: 'リピート率', current: 67.9, target: 70.0, trend: 1.8, status: 'good' }
            ],
            correlationMatrix: [
              { metric1: 'お客様満足度', metric2: 'リピート率', correlation: 0.847, insight: 'お客様満足度の1%向上でリピート率が0.85%向上' },
              { metric1: 'スタッフ研修時間', metric2: 'サービス品質', correlation: 0.723, insight: '研修投資とサービス品質に強い正の相関' }
            ],
            anomalies: [
              { metric: '金曜午後の予約数', anomalyType: 'drop', severity: 'medium', description: '通常より25%低い予約数を検出', possibleCauses: ['天候要因', '地域イベント', 'スタッフ不足'] }
            ]
          }
        }`;

  // Find and replace the mock data section
  content = content.replace(
    /const mockData:\s+BusinessIntelligenceData = \{[\s\S]*?\}/,
    mockDataSection.trim(),
  );

  // Fix the resolve callback
  content = content.replace(/resolve = > setTimeout/, "resolve => setTimeout");

  // Fix logger reference
  content = content.replace(/logger\.error\(_'/, "console.error('");
  content = content.replace(/setError\(_'/, "setError('");

  fs.writeFileSync(filePath, content, "utf8");
  console.log("✅ Fixed insights/page.tsx mock data structure");
};

// Fix financial page if needed
const fixFinancialData = () => {
  const filePath = path.join(
    process.cwd(),
    "src/app/analytics/financial/page.tsx",
  );

  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, "utf8");

    // Fix resolve callback
    content = content.replace(
      /resolve = > setTimeout/,
      "resolve => setTimeout",
    );

    // Fix logger reference
    content = content.replace(/logger\.error\(_'/, "console.error('");

    fs.writeFileSync(filePath, content, "utf8");
    console.log("✅ Fixed financial/page.tsx syntax");
  }
};

fixInsightsData();
fixFinancialData();

console.log("\n✨ Analytics data structures fixed!");
