// ==============================================================================
// SalonX Reports Types - Phase 5 Implementation
// ==============================================================================
//
// Comprehensive TypeScript definitions for the reports and analytics system
// Provides type safety for Japanese salon management reporting
//
// Architecture: Clean 3-layer type system (not over-engineered)
// - Database layer types (snake_case)
// - Business logic types (camelCase) 
// - UI component types (formatted)
//
// ==============================================================================
// ==============================================================================
// TYPE GUARDS AND VALIDATION
// ==============================================================================
export function isDailySalesSummaryRow(obj) {
    return obj && typeof obj.salon_id === 'string' && typeof obj.total_revenue_with_tax === 'number';
}
export function isCustomerLifecycleCohortRow(obj) {
    return obj && typeof obj.salon_id === 'string' && typeof obj.client_id === 'string';
}
export function isServiceAnalyticsRow(obj) {
    return obj && typeof obj.salon_id === 'string' && typeof obj.service_id === 'string';
}
export function isInventoryMovementsRow(obj) {
    return obj && typeof obj.salon_id === 'string' && typeof obj.product_id === 'string';
}
export function isMonthlyRevenueSummaryRow(obj) {
    return obj && typeof obj.salon_id === 'string' && typeof obj.revenue_month === 'string';
}
// ==============================================================================
// CONSTANTS
// ==============================================================================
export const REPORT_TYPES = {
    SALES: 'sales',
    CUSTOMERS: 'customers',
    SERVICES: 'services',
    INVENTORY: 'inventory',
    DASHBOARD: 'dashboard'
};
export const JAPANESE_TERMS = {
    REPORTS: {
        SALES: '売上レポート',
        CUSTOMERS: 'お客様分析',
        SERVICES: 'サービス分析',
        INVENTORY: '在庫管理',
        DASHBOARD: 'ダッシュボード'
    },
    METRICS: {
        REVENUE: '売上',
        TRANSACTIONS: '取引',
        CUSTOMERS: 'お客様',
        AVERAGE_SPEND: '平均単価',
        GROWTH: '成長率'
    },
    STATUSES: {
        LOADING: '読み込み中...',
        ERROR: 'エラーが発生しました',
        NO_DATA: 'データがありません',
        SUCCESS: '完了'
    }
};
export const DATE_RANGES = {
    TODAY: 'today',
    YESTERDAY: 'yesterday',
    LAST_7_DAYS: 'last_7_days',
    LAST_30_DAYS: 'last_30_days',
    THIS_MONTH: 'this_month',
    LAST_MONTH: 'last_month',
    CUSTOM: 'custom'
};
// ==============================================================================
// END OF REPORTS TYPES
// ==============================================================================
