/**
 * POS Components - Barrel Export
 * Professional cash handling and receipt components for iPad salon POS
 * Includes 3-Section POS Layout components for the new architecture
 */

// Legacy/Modal Components
export { default as CashPaymentModal } from './CashPaymentModal'
export { default as CashDrawerManager } from './CashDrawerManager'
export { default as ClientSelectionModal } from './ClientSelectionModal'
export { default as CreateClientModal } from './CreateClientModal'
export { default as DiscountModal } from './DiscountModal'
export { ProfessionalReceiptTemplate, CompactReceiptTemplate } from './ReceiptTemplates'
export { ReceiptPreview, ReceiptPreviewModal } from './ReceiptPreview'
export { default as EmailConfirmation } from './EmailConfirmation'
export { default as ReceiptHistory } from './ReceiptHistory'

// 3-Section POS Layout Components (NEW)
export { POSLeftPanel, type POSItem } from './POSLeftPanel'
export { POSMiddlePanel, type CartItem } from './POSMiddlePanel'
export { POSRightPanel, type PaymentMethod } from './POSRightPanel'
export { default as POSCalculator } from './POSCalculator'
export { default as TransactionSuccessModal } from './TransactionSuccessModal'

// Staff and Appointment Integration Components
export { default as StaffSelectionModal } from './StaffSelectionModal'
export { default as AppointmentIntegrationPanel } from './AppointmentIntegrationPanel'

// End of Day (EOD) Components
export { default as EODReconciliationModal, type EODData } from './EODReconciliationModal'
export { default as POSLockScreen, type EODSummaryData } from './POSLockScreen'

// Type exports for reuse
export type { ClientSelectionModalProps } from './ClientSelectionModal'
export type { CreateClientModalProps } from './CreateClientModal'
export type { ReceiptPreviewMode } from './ReceiptPreview'