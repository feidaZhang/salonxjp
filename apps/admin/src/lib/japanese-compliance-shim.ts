/**
 * Japanese Compliance Shim
 * 
 * Comprehensive compliance validation for Japanese cultural requirements
 */

export const _JAPANESE_TERMS = {
  customer: 'お客様',
  forbiddenCustomerTerms: [
    'customer', 'client', 'user', 'patron', '顧客'
  ],
  taxIncluded: '税込',
  loading: '読み込み中...',
  error: '申し訳ございません、エラーが発生しました'
}

const _FORBIDDEN_TERMS = [
  // Customer terms
  'customer', 'client', 'user', 'guest', '顧客',
  // English business terms
  'commission', 'salary', 'wage', 'payment', 'staff member', 'employee', 'worker',
  // Column headers
  'Staff Name', 'Role', 'Commission Rate', 'Revenue', 'Appointments', 'Performance',
  // Marvel character references
  'stark', 'banner', 'rogers', 'parker', 'widow', 'thor', 'loki', 'ultron', 
  'vision', 'strange', 'fury', 'jarvis', 'pepper', 'rhodey', 'antman', 'hawkeye',
  'rocket', 'groot', 'gamora', 'drax', 'mantis', 'nebula', 'starlord', 'ironman',
  'captain', 'hulk', 'spiderman', 'blackwidow', 'scarletwitch', 'falcon',
  'wintersoldier', 'daredevil', 'punisher'
]

export function _validateJapaneseCompliance(content: string): boolean {
  const lowerContent = content.toLowerCase()
  
  return !FORBIDDEN_TERMS.some(
    term => lowerContent.includes(term.toLowerCase())
  )
}