/**
 * ServiceHistoryTab Test Fixtures
 * 
 * Mock data for testing ServiceHistoryTab component with realistic Japanese salon data.
 * Includes various service combinations, pricing, and edge cases.
 * 
 * Data represents typical Japanese salon service patterns:
 * - Cut + Color combinations (most common)
 * - Treatment services for hair health
 * - Seasonal perming services
 * - Various price points and durations
 */

import type { ServiceHistoryItem } from '../../../../services/ClientService'

/**
 * Comprehensive service history for a regular customer
 * Represents 6 months of service history with realistic progression
 */
export const regularCustomerHistory: ServiceHistoryItem[] = [
  // Most recent visit - Full service
  {
    id: 'history-001',
    appointmentId: 'appt-2024-001',
    date: new Date('2024-01-15T10:00:00Z'),
    services: [
      {
        id: 'service-cut-001',
        name: 'カット',
        category: 'cut',
        price: 3000,
        duration: 60
      },
      {
        id: 'service-color-001',
        name: 'カラー',
        category: 'color',
        price: 8000,
        duration: 120
      },
      {
        id: 'service-treatment-001',
        name: 'トリートメント',
        category: 'treatment',
        price: 3000,
        duration: 30
      }
    ],
    staffName: '田中 美容師',
    totalAmount: 14000,
    notes: '前回と同じブラウン系カラーで、根元のリタッチ中心に施術。トリートメントで艶感をプラス。',
    rating: 5,
    feedback: '仕上がりがとても綺麗で満足です'
  },

  // Previous visit - Cut and treatment only
  {
    id: 'history-002',
    appointmentId: 'appt-2023-012',
    date: new Date('2023-12-10T14:00:00Z'),
    services: [
      {
        id: 'service-cut-002',
        name: 'カット',
        category: 'cut',
        price: 3000,
        duration: 45
      },
      {
        id: 'service-treatment-002',
        name: 'ディープトリートメント',
        category: 'treatment',
        price: 5000,
        duration: 45
      }
    ],
    staffName: '佐藤 スタイリスト',
    totalAmount: 8000,
    notes: '冬の乾燥対策として、保湿効果の高いディープトリートメントを実施。毛先の調整カット。',
    rating: 4
  },

  // Earlier visit - Perm service
  {
    id: 'history-003',
    appointmentId: 'appt-2023-011',
    date: new Date('2023-11-05T16:00:00Z'),
    services: [
      {
        id: 'service-perm-001',
        name: 'デジタルパーマ',
        category: 'perm',
        price: 12000,
        duration: 180
      }
    ],
    staffName: '山田 スタイリスト',
    totalAmount: 12000,
    notes: 'デジタルパーマでゆるふわカールを作成。持ちが良く、スタイリングが楽になるよう調整。',
    rating: 5,
    feedback: 'パーマの仕上がりが理想通りでした'
  },

  // Summer visit - Color maintenance
  {
    id: 'history-004',
    appointmentId: 'appt-2023-008',
    date: new Date('2023-08-20T13:30:00Z'),
    services: [
      {
        id: 'service-cut-003',
        name: 'カット',
        category: 'cut',
        price: 3000,
        duration: 50
      },
      {
        id: 'service-color-002',
        name: 'リタッチカラー',
        category: 'color',
        price: 6000,
        duration: 90
      }
    ],
    staffName: '田中 美容師',
    totalAmount: 9000,
    notes: '夏の紫外線ダメージケアを含む根元のリタッチカラー。軽やかなレイヤーカット。',
    rating: 4
  },

  // Spring visit - Full color change
  {
    id: 'history-005',
    appointmentId: 'appt-2023-005',
    date: new Date('2023-05-15T11:00:00Z'),
    services: [
      {
        id: 'service-cut-004',
        name: 'カット',
        category: 'cut',
        price: 3000,
        duration: 60
      },
      {
        id: 'service-color-003',
        name: 'フルカラー',
        category: 'color',
        price: 10000,
        duration: 150
      },
      {
        id: 'service-treatment-003',
        name: 'カラーケアトリートメント',
        category: 'treatment',
        price: 4000,
        duration: 30
      }
    ],
    staffName: '田中 美容師',
    totalAmount: 17000,
    notes: '春に向けて明るめのブラウンにフルカラーチェンジ。カラーダメージを抑えるトリートメント併用。',
    rating: 5,
    feedback: '色の出方が綺麗で、思った通りの仕上がりになりました'
  },

  // Initial visit - Cut only
  {
    id: 'history-006',
    appointmentId: 'appt-2023-003',
    date: new Date('2023-03-10T15:00:00Z'),
    services: [
      {
        id: 'service-cut-005',
        name: 'カット',
        category: 'cut',
        price: 3000,
        duration: 45
      }
    ],
    staffName: '田中 美容師',
    totalAmount: 3000,
    notes: '初回ご来店。髪質とご希望をヒアリングして、お似合いになるショートボブスタイルを提案。',
    rating: 4,
    feedback: '初めてでしたが、丁寧に説明していただき安心できました'
  }
]

/**
 * VIP customer with extensive service history
 * Monthly visits with premium services
 */
export const vipCustomerHistory: ServiceHistoryItem[] = [
  {
    id: 'vip-history-001',
    appointmentId: 'vip-appt-001',
    date: new Date('2024-01-20T10:00:00Z'),
    services: [
      {
        id: 'vip-service-001',
        name: 'プレミアムカット',
        category: 'cut',
        price: 5000,
        duration: 90
      },
      {
        id: 'vip-service-002',
        name: 'イルミナカラー',
        category: 'color',
        price: 15000,
        duration: 180
      },
      {
        id: 'vip-service-003',
        name: 'プラチナトリートメント',
        category: 'treatment',
        price: 8000,
        duration: 60
      }
    ],
    staffName: '店長 鈴木',
    totalAmount: 28000,
    notes: '月1回の定期メンテナンス。最新のイルミナカラーで透明感のある仕上がりに。プラチナトリートメントで質感向上。',
    rating: 5,
    feedback: '毎回期待を超える仕上がりで大満足です'
  }
]

/**
 * New customer with limited history
 */
export const newCustomerHistory: ServiceHistoryItem[] = [
  {
    id: 'new-history-001',
    appointmentId: 'new-appt-001',
    date: new Date('2024-01-10T14:00:00Z'),
    services: [
      {
        id: 'new-service-001',
        name: 'カット',
        category: 'cut',
        price: 3000,
        duration: 60
      }
    ],
    staffName: '新人 松田',
    totalAmount: 3000,
    notes: '初回ご来店。丁寧なカウンセリングでご希望をお聞きし、お似合いのスタイルを提案させていただきました。',
    rating: 4
  }
]

/**
 * Empty service history for testing empty state
 */
export const emptyServiceHistory: ServiceHistoryItem[] = []

/**
 * Service history with various edge cases
 */
export const edgeCaseHistory: ServiceHistoryItem[] = [
  // Very long service names
  {
    id: 'edge-001',
    appointmentId: 'edge-appt-001',
    date: new Date('2024-01-01T10:00:00Z'),
    services: [
      {
        id: 'edge-service-001',
        name: 'オーガニックハーブトリートメント with アロマセラピー',
        category: 'treatment',
        price: 12000,
        duration: 120
      }
    ],
    staffName: 'シニアスタイリスト 田中 花子',
    totalAmount: 12000,
    notes: '非常に長いサービスノートのテスト。' + 'あ'.repeat(200), // Very long notes
    rating: 3
  },

  // Very short service with minimal data
  {
    id: 'edge-002',
    appointmentId: 'edge-appt-002',
    date: new Date('2023-12-31T16:00:00Z'),
    services: [
      {
        id: 'edge-service-002',
        name: 'シャンプー',
        category: 'other',
        price: 500,
        duration: 15
      }
    ],
    staffName: 'アシスタント A',
    totalAmount: 500
    // No notes, rating, or feedback
  },

  // Multiple same-category services
  {
    id: 'edge-003',
    appointmentId: 'edge-appt-003',
    date: new Date('2023-12-15T12:00:00Z'),
    services: [
      {
        id: 'edge-service-003a',
        name: 'ベーストリートメント',
        category: 'treatment',
        price: 3000,
        duration: 30
      },
      {
        id: 'edge-service-003b',
        name: 'ディープトリートメント',
        category: 'treatment',
        price: 5000,
        duration: 30
      },
      {
        id: 'edge-service-003c',
        name: 'スペシャルケア',
        category: 'treatment',
        price: 8000,
        duration: 45
      }
    ],
    staffName: 'トリートメント専門 佐藤',
    totalAmount: 16000,
    notes: '髪質改善コースの集中ケア',
    rating: 5
  }
]

/**
 * Get mock history by customer type
 */
export const getServiceHistoryByType = (type: 'regular' | 'vip' | 'new' | 'empty' | 'edge'): ServiceHistoryItem[] => {
  switch (type) {
    case 'regular': return regularCustomerHistory
    case 'vip': return vipCustomerHistory
    case 'new': return newCustomerHistory
    case 'empty': return emptyServiceHistory
    case 'edge': return edgeCaseHistory
    default: return regularCustomerHistory
  }
}