/**
 * Inventory Components - SalonX Admin Portal
 * 
 * Export all inventory management components
 * 
 * Professional component architecture with Japanese cultural compliance
 */

// Main Components
export { InventoryCard, CompactInventoryCard } from './InventoryCard'
export { InventoryDashboard } from './InventoryDashboard'
export { InventoryMovementForm } from './InventoryMovementForm'
export { LowStockAlert, AlertSummary } from './LowStockAlert'
export { ProductSearchBar, QuickProductSearch } from './ProductSearchBar'
export { 
  StockLevelIndicator, 
  CompactStockLevelIndicator, 
  CircularStockIndicator 
} from './StockLevelIndicator'
// Type exports
export type { InventoryProduct } from './InventoryCard'
export type { MovementFormData } from './InventoryMovementForm'
export type { AlertPriority } from './LowStockAlert'
export type { StockStatus } from './StockLevelIndicator'
export type { ProductSearchResult, SearchFilters } from './ProductSearchBar'
// Default export for main page
export { default } from '../../../app/inventory/page'