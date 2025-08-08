/**
 * Service Management Types - SalonX Admin Portal
 * 
 * Service-specific TypeScript types for the admin portal
 * Professional naming conventions with Japanese cultural compliance
 */

import type { ServiceListItem, BusinessService, ServiceFormData } from '@salonx/shared-types
/**
 * Service management view modes
 */
export type _ServiceViewMode = 'grid' | 'list'
/**
 * Service sort options
 */
export type _ServiceSortOption = 
  | 'name_asc' 
  | 'name_desc' 
  | 'price_asc' 
  | 'price_desc' 
  | 'duration_asc' 
  | 'duration_desc' 
  | 'popular' 
  | 'order'
/**
 * Service bulk action types
 */
export type _ServiceBulkAction = 'activate' | 'deactivate' | 'delete' | 'price_update'
/**
 * Service management state
 */
export interface _ServiceManagementState {
  services: ServiceListItem[]
  categories: ServiceCategoryOption[]
  selectedCategory: string
  searchQuery: string
  sortOption: ServiceSortOption
  viewMode: ServiceViewMode
  selectedServices: string[]
  loading: boolean
  error: string | null
}

/**
 * Service category option for UI components
 */
export interface ServiceCategoryOption {
  id: string
  name: string
  nameKana?: string
  color?: string
  count: number
  isActive: boolean
}

/**
 * Service pricing update data
 */
export interface _ServicePricingUpdate {
  serviceId: string
  oldPrice: number
  newPrice: number
  priceWithTax: number
  updatedAt: Date
  updatedBy: string
}

/**
 * Bulk pricing update options
 */
export interface _BulkPricingOption {
  value: string
  label: string
  type: 'increase' | 'decrease' | 'round' | 'fixed'
  percentage?: number
  unit?: number
  fixedAmount?: number
}

/**
 * Service statistics for dashboard
 */
export interface _ServiceStatistics {
  totalServices: number
  activeServices: number
  inactiveServices: number
  averagePrice: number
  minPrice: number
  maxPrice: number
  totalCategories: number
  popularServices: ServiceListItem[]
}

/**
 * Service creation/edit modal state
 */
export interface _ServiceModalState {
  isOpen: boolean
  mode: 'create' | 'edit'
  service?: BusinessService
  loading: boolean
  errors: Record<string, string>
}

/**
 * Service search and filter state
 */
export interface _ServiceSearchState {
  query: string
  category: string
  priceRange: {
    min: number
    max: number
  }
  durationRange: {
    min: number
    max: number
  }
  activeOnly: boolean
  popularOnly: boolean
}

/**
 * Service assignment to staff
 */
export interface _ServiceStaffAssignment {
  serviceId: string
  staffId: string
  commissionRate: number
  canPerform: boolean
  skillLevel: 'beginner' | 'intermediate' | 'expert'
  assignedAt: Date
  assignedBy: string
}

/**
 * Japanese service category presets
 */
export const _JAPANESE_SERVICE_CATEGORIES = [
  {
    id: 'hair_cut',
    name: 'カット',
    nameKana: 'カット',
    color: '#3B82F6',
    description: 'ヘアカット全般'
  },
  {
    id: 'hair_color',
    name: 'カラー',
    nameKana: 'カラー',
    color: '#8B5CF6',
    description: 'ヘアカラー・白髪染め'
  },
  {
    id: 'perm',
    name: 'パーマ',
    nameKana: 'パーマ',
    color: '#EC4899',
    description: 'パーマ・デジタルパーマ'
  },
  {
    id: 'straight',
    name: 'ストレート',
    nameKana: 'ストレート',
    color: '#F59E0B',
    description: 'ストレートパーマ・縮毛矯正'
  },
  {
    id: 'treatment',
    name: 'トリートメント',
    nameKana: 'トリートメント',
    color: '#10B981',
    description: 'ヘアトリートメント・補修'
  },
  {
    id: 'head_spa',
    name: 'ヘッドスパ',
    nameKana: 'ヘッドスパ',
    color: '#84CC16',
    description: 'ヘッドスパ・頭皮ケア'
  },
  {
    id: 'styling',
    name: 'セット・スタイリング',
    nameKana: 'セット・スタイリング',
    color: '#F97316',
    description: 'ヘアセット・アップスタイル'
  },
  {
    id: 'facial',
    name: 'フェイシャル',
    nameKana: 'フェイシャル',
    color: '#06B6D4',
    description: 'フェイシャルエステ'
  },
  {
    id: 'other',
    name: 'その他',
    nameKana: 'ソノタ',
    color: '#6B7280',
    description: 'その他のサービス'
  }
] as const

/**
 * Standard service duration options (in minutes)
 */
export const _STANDARD_DURATIONS = [
  { value: 15, label: '15分' },
  { value: 30, label: '30分' },
  { value: 45, label: '45分' },
  { value: 60, label: '1時間' },
  { value: 75, label: '1時間15分' },
  { value: 90, label: '1時間30分' },
  { value: 105, label: '1時間45分' },
  { value: 120, label: '2時間' },
  { value: 150, label: '2時間30分' },
  { value: 180, label: '3時間' },
  { value: 240, label: '4時間' },
  { value: 300, label: '5時間' }
] as const

/**
 * Price range options for filtering
 */
export const _PRICE_RANGES = [
  { value: 'all', label: 'すべて', min: 0, max: Infinity },
  { value: 'under_3000', label: '3,000円未満', min: 0, max: 2999 },
  { value: '3000_5000', label: '3,000円 - 5,000円', min: 3000, max: 5000 },
  { value: '5000_10000', label: '5,000円 - 10,000円', min: 5000, max: 10000 },
  { value: '10000_20000', label: '10,000円 - 20,000円', min: 10000, max: 20000 },
  { value: 'over_20000', label: '20,000円以上', min: 20000, max: Infinity }
] as const

/**
 * Service validation rules
 */
export const _SERVICE_VALIDATION = {
  name: {
    minLength: 1,
    maxLength: 100,
    pattern: /^[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAFa-zA-Z0-9\s\-・]+$/
  },
  nameKana: {
    maxLength: 100,
    pattern: /^[\u3040-\u309F\u30A0-\u30FF\s・]*$/
  },
  description: {
    maxLength: 500
  },
  price: {
    min: 10,
    max: 100000,
    step: 10
  },
  duration: {
    min: 15,
    max: 480, // 8 hours
    step: 15
  },
  displayOrder: {
    min: 0,
    max: 999
  }
} as const

/**
 * Error message constants in Japanese
 */
export const _SERVICE_ERROR_MESSAGES = {
  REQUIRED_FIELD: '必須項目です',
  INVALID_NAME: 'サービス名に無効な文字が含まれています',
  INVALID_KANA: 'フリガナはひらがな・カタカナで入力してください',
  DUPLICATE_NAME: 'このサービス名は既に使用されています',
  INVALID_PRICE_RANGE: '料金は10円以上100,000円以下で入力してください',
  INVALID_PRICE_STEP: '料金は10円単位で入力してください',
  INVALID_DURATION_RANGE: '施術時間は15分以上8時間以下で入力してください',
  INVALID_DURATION_STEP: '施術時間は15分単位で入力してください',
  CATEGORY_REQUIRED: 'カテゴリの選択は必須です',
  DESCRIPTION_TOO_LONG: '説明は500文字以内で入力してください',
  SAVE_FAILED: 'サービス情報の保存に失敗しました',
  DELETE_FAILED: 'サービスの削除に失敗しました',
  BULK_UPDATE_FAILED: '一括更新に失敗しました'
} as const

/**
 * Type guards for service-related objects
 */
export const isServiceListItem = (obj: unknown): obj is ServiceListItem => {
  return (
    obj !== null &&
    typeof obj === 'object' &&
    'id' in obj &&
    'name' in obj &&
    'price' in obj &&
    'durationMinutes' in obj &&
    'isActive' in obj &&
    typeof (obj as ServiceListItem).id === 'string' &&
    typeof (obj as ServiceListItem).name === 'string' &&
    typeof (obj as ServiceListItem).price === 'number' &&
    typeof (obj as ServiceListItem).durationMinutes === 'number' &&
    typeof (obj as ServiceListItem).isActive === 'boolean'
  )
}

export const isServiceCategory = (obj: unknown): obj is ServiceCategoryOption => {
  return (
    obj !== null &&
    typeof obj === 'object' &&
    'id' in obj &&
    'name' in obj &&
    'count' in obj &&
    'isActive' in obj &&
    typeof (obj as ServiceCategoryOption).id === 'string' &&
    typeof (obj as ServiceCategoryOption).name === 'string' &&
    typeof (obj as ServiceCategoryOption).count === 'number' &&
    typeof (obj as ServiceCategoryOption).isActive === 'boolean'
  )
}