/**
 * Performance Data Generators for Settings Testing
 * 
 * Utility functions to generate large datasets for performance testing
 * of settings components and functionality. Includes culturally compliant
 * Japanese test data generation.
 */

import { faker } from '@faker-js/faker'
// ============================================================================
// JAPANESE TEST DATA GENERATORS
// ============================================================================

const _JAPANESE_SALON_NAMES = [
  'ヘアサロン桜',
  'ビューティースタジオ花',
  'エレガンスサロン',
  'プレミアムヘアー',
  'サロンドゥ美',
  'ヘアーアンドメイク響',
  'ビューティーラウンジ',
  'スタイリッシュサロン',
  'ヘアデザインスタジオ',
  'ビューティーアトリエ'
]

const _JAPANESE_ADDRESSES = [
  '東京都渋谷区神宮前',
  '東京都新宿区歌舞伎町',
  '東京都港区表参道',
  '東京都品川区大井町',
  '大阪府大阪市梅田',
  '神奈川県横浜市みなとみらい',
  '愛知県名古屋市栄',
  '福岡県福岡市天神',
  '京都府京都市河原町',
  '兵庫県神戸市三宮'
]

const _JAPANESE_STAFF_NAMES = [
  { family: '田中', given: '太郎', kana: 'たなか たろう' },
  { family: '佐藤', given: '花子', kana: 'さとう はなこ' },
  { family: '鈴木', given: '一郎', kana: 'すずき いちろう' },
  { family: '高橋', given: '美咲', kana: 'たかはし みさき' },
  { family: '山田', given: '健太', kana: 'やまだ けんた' },
  { family: '渡辺', given: '由美', kana: 'わたなべ ゆみ' },
  { family: '伊藤', given: '正樹', kana: 'いとう まさき' },
  { family: '山本', given: '恵子', kana: 'やまもと けいこ' },
  { family: '中村', given: '秀人', kana: 'なかむら ひでと' },
  { family: '小林', given: '愛', kana: 'こばやし あい' }
]

const _JAPANESE_ROLES = [
  { id: 'owner', name: 'オーナー' },
  { id: 'manager', name: 'マネージャー' },
  { id: 'stylist', name: 'スタイリスト' },
  { id: 'assistant', name: 'アシスタント' },
  { id: 'receptionist', name: '受付' }
]

const _JAPANESE_ACTIONS = [
  { id: 'settings_updated', name: 'サロン基本情報を更新' },
  { id: 'business_hours_changed', name: '営業時間を変更' },
  { id: 'tax_settings_updated', name: '税設定を更新' },
  { id: 'permissions_modified', name: '権限設定を変更' },
  { id: 'security_settings_changed', name: 'セキュリティ設定を変更' },
  { id: 'notification_settings_updated', name: '通知設定を更新' },
  { id: 'staff_permissions_changed', name: 'スタッフ権限を変更' },
  { id: 'backup_created', name: 'バックアップを作成' },
  { id: 'settings_imported', name: '設定をインポート' },
  { id: 'audit_log_exported', name: '監査ログをエクスポート' }
]

const _JAPANESE_DAY_NAMES = [
  '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日', '日曜日'
]

// ============================================================================
// LARGE DATASET GENERATORS
// ============================================================================

/**
 * Generate large audit log dataset with Japanese compliance
 */
export function _generateLargeAuditLogDataset(count:  number) {
  const _auditLogs = []
  
  for (const _i = 0; i < count; i++) {
    const _staffName = faker.helpers.arrayElement(JAPANESE_STAFF_NAMES)
    const _action = faker.helpers.arrayElement(JAPANESE_ACTIONS)
    const _salonName = faker.helpers.arrayElement(JAPANESE_SALON_NAMES)
    
    // Generate timestamp within last 6 months
    const _timestamp = new Date(Date.now() - Math.random() * 6 * 30 * 24 * 60 * 60 * 1000)
    
    auditLogs.push({
      id, _salon_id:  `salon-${Math.floor(i / 100)}`, _// Group logs by salon
      user_id:  `user-${Math.floor(Math.random() * 20)}`, _user_name:  `${staffName.family} ${staffName.given}`, _user_name_kana:  staffName.kana, _action:  action.id, _action_name:  action.name, _table_name:  'salon_settings', _record_id:  `record-${i}`, _old_values:  generateOldValues(action.id), _new_values:  generateNewValues(action.id, _salonName), _description:  `${action.name}しました`, _ip_address:  `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`, _user_agent:  generateUserAgent(), _timestamp:  timestamp.toISOString(), _session_id:  `session-${Math.floor(Math.random() * 1000)}`, _success:  Math.random() > 0.05, _// 95% success rate
      error_message:  Math.random() > 0.95 ? '申し訳ございません、エラーが発生しました' , _b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}

/**
 * Generate large settings payload for performance testing
 */
// Type for settings payload  
interface _SettingsPayload {
  salon_name:  string
  phone_number, _BusinessHours>
  [key:  string], _phone_number:  `0${Math.floor(Math.random() * 9) + 1}-${String(Math.floor(Math.random() * 9000) + 1000)}-${String(Math.floor(Math.random() * 9000) + 1000)}`, _address:  `${faker.helpers.arrayElement(JAPANESE_ADDRESSES)}${Math.floor(Math.random() * 9) + 1}-${Math.floor(Math.random() * 20) + 1}-${Math.floor(Math.random() * 20) + 1}`, _email:  `info@${faker.internet.domainName()}`, _website:  `https, _}
  
  // Business hours
  settings.business_hours = {}
  JAPANESE_DAY_NAMES.forEach(day => {
    const _isOpen = Math.random() > 0.1 // 90% chance of being open
    settings.business_hours[day] = {
      is_open:  isOpen, _open_time:  isOpen ? generateBusinessTime(9, _11):  null, _close_time:  isOpen ? generateBusinessTime(20, _22):  null, _break_start:  isOpen && Math.random() > 0.5 ? '13, _break_end:  isOpen && Math.random() > 0.5 ? '14, 'number', 'boolean', 'japanese_text'])
    switch (fieldType) {
      case 'string': 
        settings[fieldName] = faker.lorem.sentence()
        break
      case 'number', _10]), _tax_included_display:  true, _reduced_tax_items:  generateReducedTaxItems(), _tax_calculation_method:  'round_down'
  }
  
  // Notification settings
  settings.notification_settings = {
    email_notifications, _sms_notifications:  Math.random() > 0.7, _appointment_reminders:  Math.random() > 0.2, _marketing_emails:  Math.random() > 0.6, _reminder_timing:  [24, _2, _0.5] // hours before appointment
  }
  
  // Permission settings
  settings.permission_settings = generatePermissionSettings()
  
  // Security settings
  settings.security_settings = {
    session_timeout_minutes:  faker.helpers.arrayElement([15, _30, _60, _120]), _require_password_change_days:  faker.helpers.arrayElement([30, _60, _90, _180]), _enable_two_factor:  Math.random() > 0.7, _audit_log_retention_days:  faker.helpers.arrayElement([90, _180, _365, _1095]), _ip_whitelist:  generateIpWhitelist(), _require_biometric_auth:  Math.random() > 0.8
  }
  
  return settings
}

/**
 * Generate large staff dataset
 */
export function _generateLargeStaffDataset(count, _salon_id:  `salon-${Math.floor(i / 50)}`, _// 50 staff per salon
      name:  `${staffName.family} ${staffName.given}`, _name_kana:  staffName.kana, _family_name:  staffName.family, _given_name:  staffName.given, _email:  `${staffName.family.toLowerCase()}${staffName.given.toLowerCase()}@salon.com`, _phone:  `090-${String(Math.floor(Math.random() * 9000) + 1000)}-${String(Math.floor(Math.random() * 9000) + 1000)}`, _role:  role.id, _role_name:  role.name, _status:  faker.helpers.arrayElement(['active', 'inactive', 'on_leave']), _hire_date:  faker.date.past({ years, _birth_date:  faker.date.birthdate({ min, _max:  60, _mode:  'age' }).toISOString(), _commission_rate:  Math.floor(Math.random() * 50) + 20, _// 20-70%
      base_salary:  Math.floor(Math.random() * 200000) + 200000, _// 200k-400k yen
      is_active:  Math.random() > 0.1, _avatar_url:  null, _bio:  generateJapaneseText(), _specialties:  generateSpecialties(), _work_schedule:  generateWorkSchedule(), _performance_metrics:  generatePerformanceMetrics(), _created_at:  faker.date.past({ years, _updated_at:  faker.date.recent({ days, _// 6 months ago
      to:  new Date(Date.now() + 3 * 30 * 24 * 60 * 60 * 1000)    // 3 months future
    })
    
    appointments.push({
      id, _salon_id:  `salon-${Math.floor(i / 1000)}`, _client_id:  `client-${Math.floor(Math.random() * 500)}`, _client_name:  `${clientName.family} ${clientName.given}`, _client_name_kana:  clientName.kana, _staff_id:  `staff-${Math.floor(Math.random() * 20)}`, _staff_name:  `${staffName.family} ${staffName.given}`, _appointment_date:  appointmentDate.toISOString().split('T')[0], _start_time:  generateBusinessTime(9, _20), _end_time:  generateBusinessTime(10, _21), _duration_minutes:  faker.helpers.arrayElement([30, _60, _90, _120, _180]), _service_ids:  generateServiceIds(), _service_names:  generateServiceNames(), _total_amount:  Math.floor(Math.random() * 20000) + 3000, _// 3k-23k yen
      tax_amount:  Math.floor(Math.random() * 2000) + 300, _status:  faker.helpers.arrayElement(['confirmed', 'completed', 'cancelled', 'no_show']), _notes:  Math.random() > 0.7 ? generateJapaneseText() , _created_at:  faker.date.past({ days, _updated_at:  faker.date.recent({ days, _b) => new Date(b.appointment_date).getTime() - new Date(a.appointment_date).getTime())
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function _generateOldValues(actionId: string) {
  switch (actionId) {
    case 'settings_updated':
      return { salon_name: '旧サロン名' }
    case 'business_hours_changed':
      return { 月曜日: { is_open: false } }
    case 'tax_settings_updated':
      return { consumption_tax_rate: 8 }
    case 'permissions_modified':
      return { staff_can_view_reports: false }
    default:
      return {}
  }
}

function _generateNewValues(actionId: string, salonName: string) {
  switch (actionId) {
    case 'settings_updated':
      return { salon_name: salonName }
    case 'business_hours_changed':
      return { 月曜日: { is_open: true, open_time: '10:00', close_time: '21:00' } }
    case 'tax_settings_updated':
      return { consumption_tax_rate: 10 }
    case 'permissions_modified':
      return { staff_can_view_reports: true }
    default:
      return {}
  }
}

function _generateUserAgent() {
  const _browsers = [
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.1 Safari/605.1.15',
    'Mozilla/5.0 (iPad; CPU OS 14_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0 Mobile/15E148 Safari/604.1'
  ]
  
  return faker.helpers.arrayElement(browsers)
}

function generateBusinessTime(minHour: number, maxHour: number): string {
  const _hour = Math.floor(Math.random() * (maxHour - minHour + 1)) + minHour
  const _minute = faker.helpers.arrayElement([0, 15, 30, 45])
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
}

function generateJapaneseText(): string {
  const _sentences = [
    'お客様に最高のサービスを提供いたします',
    '経験豊富なスタイリストが在籍しております',
    'カット、カラー、パーマなど幅広いメニューをご用意',
    'リラックスできる空間でお待ちしております',
    'ご予約はお電話またはオンラインで承ります',
    'プライベートな空間で特別な時間をお過ごしください',
    '最新の技術と高品質な製品を使用しています',
    'お客様のライフスタイルに合わせたスタイルをご提案'
  ]
  
  return faker.helpers.arrayElements(sentences, { min: 1, max: 3 }).join('。') + '。'
}

function _generateReducedTaxItems(): string[] {
  const _items = [
    'テイクアウト商品',
    'シャンプー',
    'トリートメント',
    'ヘアケア用品',
    'お弁当',
    '飲み物'
  ]
  
  return faker.helpers.arrayElements(items, { min: 0, max: 3 })
}

function _generatePermissionSettings() {
  return {
    staff_can_view_reports: Math.random() > 0.7,
    staff_can_manage_clients: Math.random() > 0.3,
    staff_can_edit_schedule: Math.random() > 0.2,
    staff_can_process_payments: Math.random() > 0.4,
    manager_can_view_financials: Math.random() > 0.2,
    manager_can_edit_settings: Math.random() > 0.8,
    manager_can_manage_staff: Math.random() > 0.3
  }
}

function _generateIpWhitelist(): string[] {
  const _ips = []
  for (const _i = 0; i < Math.floor(Math.random() * 5); i++) {
    ips.push(`192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`)
  }
  return ips
}

function _generateSpecialties(): string[] {
  const _specialties = [
    'カット',
    'カラー',
    'パーマ',
    'トリートメント',
    'ヘッドスパ',
    'メイク',
    'ネイル',
    'アップスタイル',
    'ブライダル',
    'メンズカット'
  ]
  
  return faker.helpers.arrayElements(specialties, { min: 1, max: 4 })
}

function _generateWorkSchedule(): Record<string, BusinessHours> {
  const schedule: Record<string, BusinessHours> = {}
  
  JAPANESE_DAY_NAMES.forEach(day => {
    const _isWorking = Math.random() > 0.2 // 80% chance of working
    schedule[day] = {
      is_working: isWorking,
      start_time: isWorking ? generateBusinessTime(9, 11) : null,
      end_time: isWorking ? generateBusinessTime(19, 21) : null,
      break_start: isWorking ? '13:00' : null,
      break_end: isWorking ? '14:00' : null
    }
  })
  
  return schedule
}

function generatePerformanceMetrics() {
  return {
    monthly_revenue: Math.floor(Math.random() * 500000) + 100000, // 100k-600k yen
    monthly_appointments: Math.floor(Math.random() * 80) + 20,    // 20-100 appointments
    client_retention_rate: Math.floor(Math.random() * 30) + 70,   // 70-100%
    average_ticket: Math.floor(Math.random() * 5000) + 3000,      // 3k-8k yen
    repeat_rate: Math.floor(Math.random() * 40) + 60,             // 60-100%
    customer_satisfaction: Math.floor(Math.random() * 20) + 80    // 80-100%
  }
}

function _generateServiceIds(): string[] {
  const _serviceCount = Math.floor(Math.random() * 3) + 1 // 1-3 services
  const _services = []
  
  for (const _i = 0; i < serviceCount; i++) {
    services.push(`service-${Math.floor(Math.random() * 20) + 1}`)
  }
  
  return services
}

function _generateServiceNames(): string[] {
  const _services = [
    'カット',
    'カラー',
    'パーマ',
    'トリートメント',
    'ヘッドスパ',
    'シャンプー・ブロー',
    'メイク',
    'アップスタイル',
    'ストレートパーマ',
    'ヘアセット'
  ]
  
  const _serviceCount = Math.floor(Math.random() * 3) + 1
  return faker.helpers.arrayElements(services, serviceCount)
}

// ============================================================================
// EXPORTS
// ============================================================================

export {
  JAPANESE_SALON_NAMES,
  JAPANESE_ADDRESSES,
  JAPANESE_STAFF_NAMES,
  JAPANESE_ROLES,
  JAPANESE_ACTIONS,
  JAPANESE_DAY_NAMES,
  generateLargeStaffDataset,
  generateLargeAppointmentDataset,
  generateJapaneseText,
  generateBusinessTime,
  generatePerformanceMetrics
}