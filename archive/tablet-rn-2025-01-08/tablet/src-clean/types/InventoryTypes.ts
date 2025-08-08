/**
 * Inventory Management Types - CLEAN REBUILD
 *
 * Cultural Compliance: Japanese business terminology and stock management
 * BSM Support: INV-001 through INV-006 scenarios
 * Type Safety: Zero 'any' types - strict enforcement
 */

/**
 * BSM INV-001: Stock checking and availability validation
 */
export interface Product {
  id: string;
  name: string;
  description?: string;
  category: ProductCategory;
  barcode?: string;
  currentStock: number;
  minimumStock: number;
  maximumStock: number;
  unitPrice: number;
  costPrice: number;
  supplier?: string;
  location?: string;
  isActive: boolean;
  salonId: string;
  createdAt: Date;
  updatedAt: Date;
}

export type ProductCategory =
  | "hair_care"
  | "skin_care"
  | "styling_tools"
  | "color_products"
  | "treatments"
  | "accessories"
  | "retail";

export interface StockCheckRequest {
  productId: string;
  salonId: string;
}

export interface StockCheckResult {
  product: Product;
  isAvailable: boolean;
  availableQuantity: number;
  isLowStock: boolean;
  lastUpdated: Date;
  location?: string;
}

/**
 * BSM INV-002: Stock deduction during POS transactions
 */
export interface StockDeductionRequest {
  productId: string;
  quantity: number;
  transactionId: string;
  staffId: string;
  reason: StockMovementReason;
  salonId: string;
}

export interface StockDeductionResult {
  productId: string;
  previousStock: number;
  newStock: number;
  quantity: number;
  movementId: string;
  timestamp: Date;
}

export type StockMovementReason =
  | "sale"
  | "usage"
  | "waste"
  | "adjustment"
  | "return"
  | "theft"
  | "expired";

export interface StockMovement {
  id: string;
  productId: string;
  type: StockMovementType;
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: StockMovementReason;
  transactionId?: string;
  staffId: string;
  notes?: string;
  salonId: string;
  timestamp: Date;
}

export type StockMovementType = "in" | "out" | "adjustment";

/**
 * BSM INV-003: Low stock alerts and threshold management
 */
export interface LowStockAlert {
  id: string;
  productId: string;
  productName: string;
  currentStock: number;
  minimumStock: number;
  alertLevel: AlertLevel;
  message: string;
  isActive: boolean;
  staffNotified: string[];
  createdAt: Date;
  resolvedAt?: Date;
  salonId: string;
}

export type AlertLevel = "low" | "critical" | "out_of_stock";

export interface AlertThreshold {
  productId: string;
  lowStockThreshold: number;
  criticalThreshold: number;
  autoReorderEnabled: boolean;
  reorderQuantity?: number;
  salonId: string;
}

/**
 * BSM INV-004: Manual stock adjustments with manager authorization
 */
export interface StockAdjustmentRequest {
  productId: string;
  adjustmentQuantity: number; // Positive for increase, negative for decrease
  reason: string;
  managerId: string;
  notes?: string;
  salonId: string;
}

export interface StockAdjustment {
  id: string;
  productId: string;
  productName: string;
  previousStock: number;
  adjustmentQuantity: number;
  newStock: number;
  reason: string;
  managerId: string;
  managerName: string;
  notes?: string;
  timestamp: Date;
  salonId: string;
}

/**
 * BSM INV-005: Product search and barcode scanning
 */
export interface ProductSearchParams {
  query?: string;
  category?: ProductCategory;
  barcode?: string;
  isActive?: boolean;
  inStock?: boolean;
  salonId: string;
  limit?: number;
  offset?: number;
}

export interface ProductSearchResult {
  products: Product[];
  totalCount: number;
  searchTime: number;
  facets: SearchFacets;
}

export interface SearchFacets {
  categories: Array<{ category: ProductCategory; count: number }>;
  stockLevels: Array<{
    level: "in_stock" | "low_stock" | "out_of_stock";
    count: number;
  }>;
  suppliers: Array<{ supplier: string; count: number }>;
}

/**
 * BSM INV-006: Concurrent sales protection (race condition handling)
 */
export interface ConcurrentStockRequest {
  productId: string;
  requestedQuantity: number;
  requestId: string;
  sessionId: string;
  staffId: string;
  salonId: string;
}

export interface StockReservation {
  id: string;
  productId: string;
  quantity: number;
  requestId: string;
  sessionId: string;
  staffId: string;
  expiresAt: Date;
  isActive: boolean;
  salonId: string;
  createdAt: Date;
}

export interface StockAvailabilityCheck {
  productId: string;
  isAvailable: boolean;
  availableQuantity: number;
  reservedQuantity: number;
  totalStock: number;
  conflicts: StockConflict[];
}

export interface StockConflict {
  type: "concurrent_sale" | "insufficient_stock" | "reservation_expired";
  message: string;
  conflictingRequestId?: string;
  suggestedAction: string;
}

/**
 * Inventory analytics and reporting
 */
export interface InventoryMetrics {
  period: {
    start: Date;
    end: Date;
  };
  totalProducts: number;
  totalValue: number;
  lowStockItems: number;
  outOfStockItems: number;
  turnoverRate: number;
  topSellingProducts: TopSellingProduct[];
  categoryPerformance: CategoryPerformance[];
  stockMovementSummary: StockMovementSummary;
}

export interface TopSellingProduct {
  productId: string;
  productName: string;
  quantitySold: number;
  revenue: number;
  profitMargin: number;
}

export interface CategoryPerformance {
  category: ProductCategory;
  totalProducts: number;
  totalSales: number;
  revenue: number;
  turnoverRate: number;
}

export interface StockMovementSummary {
  totalMovements: number;
  stockIn: number;
  stockOut: number;
  adjustments: number;
  reasons: Array<{ reason: StockMovementReason; count: number }>;
}

/**
 * Supplier and procurement management
 */
export interface Supplier {
  id: string;
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  paymentTerms?: string;
  isActive: boolean;
  salonId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  supplierName: string;
  orderDate: Date;
  expectedDeliveryDate?: Date;
  status: PurchaseOrderStatus;
  items: PurchaseOrderItem[];
  subtotal: number;
  taxAmount: number;
  total: number;
  staffId: string;
  notes?: string;
  salonId: string;
  createdAt: Date;
  updatedAt: Date;
}

export type PurchaseOrderStatus =
  | "draft"
  | "pending"
  | "ordered"
  | "partial_received"
  | "received"
  | "cancelled";

export interface PurchaseOrderItem {
  productId: string;
  productName: string;
  quantityOrdered: number;
  quantityReceived: number;
  unitCost: number;
  totalCost: number;
}

/**
 * Japanese inventory management specifics
 */
export interface JapaneseInventoryConfig {
  businessHours: {
    stockCheckTime: string; // "09:00" - Daily stock check time
    reorderCutoff: string; // "15:00" - Cutoff for same-day orders
  };
  culturalCompliance: {
    productTerminology: "商品" | "製品";
    stockTerminology: "在庫";
    alertMessages: {
      lowStock: "在庫が少なくなっています";
      outOfStock: "在庫切れです";
      reorderSuggestion: "発注をお勧めします";
    };
  };
  taxSettings: {
    consumptionTaxRate: 0.1;
    taxInclusivePricing: boolean;
  };
}
