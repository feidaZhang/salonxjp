/**
 * SalonX UI Type Definitions - Layer 3 Architecture
 * ================================================
 *
 * Form data interfaces, view models, and UI state types optimized for
 * React Hook Form, Shadcn UI components, and Japanese salon workflows.
 *
 * Design Principles:
 * - React Hook Form compatibility with proper validation
 * - Shadcn UI component prop interfaces
 * - Japanese cultural compliance built-in
 * - Professional naming (no Marvel references)
 * - Optimized for admin portal workflows
 * - Calendar and scheduling view types
 * - Dashboard metric and chart types
 */
/**
 * Client form data - Japanese name structure with validation
 */
export interface ClientFormData {
    name: string;
    nameKana?: string;
    phone?: string;
    email?: string;
    birthday?: string;
    gender?: 'male' | 'female' | 'other';
    postalCode?: string;
    address?: string;
    notes?: string;
    tags?: string[];
    isWalkIn?: boolean;
}
/**
 * Service form data - Pricing and duration management
 */
export interface ServiceFormData {
    name: string;
    nameKana?: string;
    categoryId?: string;
    description?: string;
    price: number;
    durationMinutes: number;
    isActive: boolean;
    displayOrder?: number;
}
/**
 * Appointment form data - Scheduling with conflict detection
 */
export interface AppointmentFormData {
    clientId: string;
    staffId: string;
    serviceIds: string[];
    date: string;
    startTime: string;
    endTime: string;
    notes?: string;
    isWalkIn?: boolean;
    totalPrice?: number;
}
/**
 * User/Staff form data - Role-based permissions
 */
export interface UserFormData {
    email: string;
    name: string;
    nameKana?: string;
    role: 'owner' | 'manager' | 'staff';
    phone?: string;
    commissionRate?: number;
    isActive: boolean;
}
/**
 * Product form data - Inventory item creation
 */
export interface ProductFormData {
    name: string;
    nameKana?: string;
    brand?: string;
    category: 'hair_product' | 'styling_tool' | 'color' | 'chemical' | 'supply' | 'other';
    sku?: string;
    barcode?: string;
    unitPrice: number;
    unitCost?: number;
    unitType: 'ml' | 'g' | 'piece' | 'bottle' | 'tube' | 'other';
    sizeValue?: number;
    sizeUnit?: string;
    supplier?: string;
    lowStockThreshold: number;
    reorderQuantity?: number;
    isServiceProduct: boolean;
    isRetailProduct: boolean;
    isActive: boolean;
    notes?: string;
}
/**
 * Inventory adjustment form data - Stock management
 */
export interface InventoryAdjustmentFormData {
    productId: string;
    adjustmentType: 'purchase' | 'sale' | 'adjustment' | 'waste' | 'transfer' | 'count';
    quantityChange: number;
    unitCost?: number;
    notes?: string;
    batchNumber?: string;
    location?: string;
}
/**
 * Transaction form data - POS checkout process
 */
export interface TransactionFormData {
    clientId?: string;
    appointmentId?: string;
    items: TransactionItemFormData[];
    paymentMethod: 'cash' | 'card' | 'other';
    discountAmount?: number;
    amountReceived?: number;
    notes?: string;
}
export interface TransactionItemFormData {
    type: 'service' | 'product';
    itemId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    discountAmount?: number;
    staffId?: string;
}
/**
 * POS session form data - Cash drawer management
 */
export interface POSSessionFormData {
    startingCash: number;
    endingCash?: number;
    notes?: string;
}
/**
 * Cash reconciliation form data - End-of-day counting
 */
export interface CashReconciliationFormData {
    actualCash: number;
    denominationBreakdown: DenominationBreakdownFormData;
    notes?: string;
    discrepancyReason?: string;
}
export interface DenominationBreakdownFormData {
    yen1: number;
    yen5: number;
    yen10: number;
    yen50: number;
    yen100: number;
    yen500: number;
    yen1000: number;
    yen2000: number;
    yen5000: number;
    yen10000: number;
}
/**
 * Search form data - Universal search interface
 */
export interface SearchFormData {
    query: string;
    filters?: {
        dateRange?: {
            start: string;
            end: string;
        };
        status?: string[];
        categories?: string[];
        staffIds?: string[];
        clientIds?: string[];
    };
    sort?: {
        field: string;
        direction: 'asc' | 'desc';
    };
}
/**
 * Client list item - Optimized for data tables
 */
export interface ClientListItem {
    id: string;
    displayName: string;
    formalName: string;
    phone?: string;
    email?: string;
    lastVisit?: Date;
    totalVisits: number;
    totalSpent: number;
    averageVisitValue: number;
    tags?: string[];
    isWalkIn: boolean;
    createdAt: Date;
}
/**
 * Appointment calendar item - FullCalendar compatible
 */
export interface AppointmentCalendarItem {
    id: string;
    title: string;
    start: Date;
    end: Date;
    resourceId: string;
    backgroundColor?: string;
    borderColor?: string;
    textColor?: string;
    extendedProps: {
        clientName: string;
        serviceName: string;
        status: 'confirmed' | 'completed' | 'cancelled' | 'no_show';
        totalPrice?: number;
        notes?: string;
        isWalkIn: boolean;
    };
}
/**
 * Service list item - Service menu display
 */
export interface ServiceListItem {
    id: string;
    name: string;
    nameKana?: string;
    categoryName?: string;
    formattedPrice: string;
    formattedDuration: string;
    price: number;
    durationMinutes: number;
    isActive: boolean;
    isPopular: boolean;
    displayOrder: number;
}
/**
 * Staff list item - Team management view
 */
export interface StaffListItem {
    id: string;
    name: string;
    email: string;
    role: 'owner' | 'manager' | 'staff';
    isActive: boolean;
    phone?: string;
    avatarUrl?: string;
    canManageUsers: boolean;
    canViewReports: boolean;
    canProcessPayments: boolean;
    todayAppointments: number;
    thisMonthRevenue: number;
}
/**
 * Product list item - Inventory management
 */
export interface ProductListItem {
    id: string;
    name: string;
    brand?: string;
    category: string;
    formattedPrice: string;
    unitPrice: number;
    currentStock: number;
    lowStockThreshold: number;
    isLowStock: boolean;
    isOutOfStock: boolean;
    isActive: boolean;
    lastRestockDate?: Date;
}
/**
 * Transaction list item - POS history view
 */
export interface TransactionListItem {
    id: string;
    receiptNumber?: string;
    clientName?: string;
    staffName: string;
    formattedTotal: string;
    totalAmount: number;
    paymentMethod: 'cash' | 'card' | 'other';
    paymentStatus: 'pending' | 'completed' | 'voided';
    itemCount: number;
    transactionDate: Date;
    canBeVoided: boolean;
}
/**
 * Daily schedule item - Staff schedule view
 */
export interface DailyScheduleItem {
    staffId: string;
    staffName: string;
    appointments: AppointmentScheduleItem[];
    totalRevenue: number;
    totalDuration: number;
    availableSlots: TimeSlot[];
}
export interface AppointmentScheduleItem {
    id: string;
    clientName: string;
    serviceName: string;
    startTime: Date;
    endTime: Date;
    status: 'confirmed' | 'completed' | 'cancelled' | 'no_show';
    totalPrice?: number;
    canBeCancelled: boolean;
    canBeModified: boolean;
}
export interface TimeSlot {
    start: Date;
    end: Date;
    duration: number;
    isAvailable: boolean;
}
/**
 * Dashboard overview metrics
 */
export interface DashboardMetrics {
    today: DailyMetrics;
    thisWeek: WeeklyMetrics;
    thisMonth: MonthlyMetrics;
    overview: OverviewMetrics;
}
export interface DailyMetrics {
    appointments: {
        total: number;
        completed: number;
        confirmed: number;
        cancelled: number;
        noShow: number;
    };
    revenue: {
        total: number;
        cash: number;
        card: number;
        other: number;
        target?: number;
    };
    clients: {
        returning: number;
        new: number;
        walkIns: number;
    };
    staff: {
        active: number;
        totalHours: number;
        avgUtilization: number;
    };
}
export interface WeeklyMetrics {
    appointments: number;
    revenue: number;
    newClients: number;
    avgDailyRevenue: number;
    busiest: {
        day: string;
        appointments: number;
    };
    peakHours: Array<{
        hour: number;
        appointments: number;
    }>;
}
export interface MonthlyMetrics {
    appointments: number;
    revenue: number;
    newClients: number;
    avgDailyRevenue: number;
    topServices: Array<{
        id: string;
        name: string;
        bookings: number;
        revenue: number;
    }>;
    topClients: Array<{
        id: string;
        name: string;
        visits: number;
        spent: number;
    }>;
}
export interface OverviewMetrics {
    totalClients: number;
    totalServices: number;
    totalStaff: number;
    avgAppointmentValue: number;
    clientRetentionRate: number;
    staffUtilizationRate: number;
    inventoryValue: number;
    lowStockItems: number;
}
/**
 * Chart data types for dashboard visualizations
 */
export interface ChartDataPoint {
    label: string;
    value: number;
    color?: string;
    percentage?: number;
}
export interface TimeSeriesDataPoint {
    date: string;
    value: number;
    label?: string;
}
export interface RevenueChartData {
    daily: TimeSeriesDataPoint[];
    weekly: TimeSeriesDataPoint[];
    monthly: TimeSeriesDataPoint[];
    byService: ChartDataPoint[];
    byStaff: ChartDataPoint[];
    byPaymentMethod: ChartDataPoint[];
}
export interface AppointmentChartData {
    hourlyDistribution: ChartDataPoint[];
    dailyTrends: TimeSeriesDataPoint[];
    statusBreakdown: ChartDataPoint[];
    servicePopularity: ChartDataPoint[];
}
/**
 * Loading state for async operations
 */
export interface LoadingState {
    isLoading: boolean;
    error?: string | null;
    lastUpdated?: Date;
    retryCount?: number;
    retryable?: boolean;
}
/**
 * Pagination state for lists
 */
export interface PaginationState {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}
/**
 * Filter state for data tables
 */
export interface FilterState {
    search?: string;
    dateRange?: {
        start: Date;
        end: Date;
    };
    status?: string[];
    categories?: string[];
    staffIds?: string[];
    clientIds?: string[];
    priceRange?: {
        min: number;
        max: number;
    };
    tags?: string[];
}
/**
 * Sort state for data tables
 */
export interface SortState {
    field: string;
    direction: 'asc' | 'desc';
}
/**
 * Selection state for bulk operations
 */
export interface SelectionState<T> {
    selectedItems: Set<string>;
    selectedData: T[];
    selectAll: boolean;
    partialSelection: boolean;
}
/**
 * Modal/Dialog state management
 */
export interface ModalState {
    isOpen: boolean;
    mode: 'create' | 'edit' | 'view' | 'delete';
    itemId?: string;
    data?: any;
}
/**
 * Form state for complex forms
 */
export interface FormState<T> {
    data: T;
    errors: Record<string, string>;
    isDirty: boolean;
    isValid: boolean;
    isSubmitting: boolean;
    submitCount: number;
    touchedFields: Set<keyof T>;
}
/**
 * Calendar view state
 */
export interface CalendarViewState {
    currentDate: Date;
    view: 'month' | 'week' | 'day' | 'agenda';
    selectedStaff: string[];
    showCancelled: boolean;
    showCompleted: boolean;
    timeZone: string;
}
/**
 * Search state with facets
 */
export interface SearchState<T> {
    query: string;
    results: T[];
    totalResults: number;
    isSearching: boolean;
    searchError?: string;
    facets: Record<string, FacetValue[]>;
    appliedFilters: Record<string, string[]>;
    suggestions: string[];
    recentQueries: string[];
}
export interface FacetValue {
    value: string;
    label: string;
    count: number;
    selected: boolean;
}
/**
 * Data table props - Generic table component
 */
export interface DataTableProps<T> {
    data: T[];
    columns: DataTableColumn<T>[];
    loading?: boolean;
    pagination?: PaginationState;
    sorting?: SortState;
    selection?: SelectionState<T>;
    filters?: FilterState;
    onPageChange?: (page: number) => void;
    onSortChange?: (sort: SortState) => void;
    onSelectionChange?: (selection: SelectionState<T>) => void;
    onFilterChange?: (filters: FilterState) => void;
    emptyMessage?: string;
    className?: string;
}
export interface DataTableColumn<T> {
    key: keyof T | string;
    title: string;
    sortable?: boolean;
    filterable?: boolean;
    width?: string;
    align?: 'left' | 'center' | 'right';
    render?: (value: any, item: T, index: number) => React.ReactNode;
    headerRender?: (column: DataTableColumn<T>) => React.ReactNode;
}
/**
 * Calendar component props
 */
export interface CalendarProps {
    appointments: AppointmentCalendarItem[];
    staff: StaffListItem[];
    view: CalendarViewState;
    loading?: boolean;
    onViewChange: (view: CalendarViewState) => void;
    onAppointmentSelect: (appointment: AppointmentCalendarItem) => void;
    onTimeSlotSelect: (start: Date, end: Date, staffId: string) => void;
    onAppointmentMove: (appointmentId: string, start: Date, end: Date) => Promise<void>;
    onAppointmentResize: (appointmentId: string, start: Date, end: Date) => Promise<void>;
    businessHours?: {
        start: string;
        end: string;
        days: number[];
    };
    timeZone?: string;
    locale?: string;
}
/**
 * Metric card props for dashboard
 */
export interface MetricCardProps {
    title: string;
    value: string | number;
    change?: {
        value: number;
        period: string;
        trend: 'up' | 'down' | 'neutral';
    };
    icon?: React.ReactNode;
    loading?: boolean;
    error?: string;
    onClick?: () => void;
    className?: string;
}
/**
 * Chart component props
 */
export interface ChartProps {
    data: ChartDataPoint[] | TimeSeriesDataPoint[];
    type: 'bar' | 'line' | 'pie' | 'doughnut' | 'area';
    title?: string;
    loading?: boolean;
    error?: string;
    height?: number;
    showLegend?: boolean;
    showTooltip?: boolean;
    colors?: string[];
    formatValue?: (value: number) => string;
    onDataPointClick?: (dataPoint: any) => void;
}
/**
 * Form wrapper props with Japanese validation
 */
export interface FormWrapperProps<T> {
    data: T;
    validationSchema?: any;
    onSubmit: (data: T) => Promise<void>;
    onCancel?: () => void;
    loading?: boolean;
    error?: string;
    culturalValidation?: boolean;
    className?: string;
    children: React.ReactNode;
}
/**
 * Search input props with autocomplete
 */
export interface SearchInputProps {
    value: string;
    onChange: (value: string) => void;
    onSearch: (query: string) => void;
    placeholder?: string;
    suggestions?: string[];
    recentQueries?: string[];
    loading?: boolean;
    showFilters?: boolean;
    filters?: FilterState;
    onFiltersChange?: (filters: FilterState) => void;
    className?: string;
}
/**
 * Japanese address input component props
 */
export interface JapaneseAddressInputProps {
    value?: {
        postalCode?: string;
        prefecture?: string;
        city?: string;
        addressLine1?: string;
        addressLine2?: string;
    };
    onChange: (address: any) => void;
    required?: boolean;
    disabled?: boolean;
    className?: string;
}
/**
 * Japanese name input component props
 */
export interface JapaneseNameInputProps {
    value?: {
        name: string;
        nameKana?: string;
    };
    onChange: (name: any) => void;
    required?: boolean;
    disabled?: boolean;
    showKana?: boolean;
    className?: string;
}
/**
 * Japanese currency input props with tax calculation
 */
export interface JapaneseCurrencyInputProps {
    value: number;
    onChange: (value: number) => void;
    showTaxIncluded?: boolean;
    taxRate?: number;
    min?: number;
    max?: number;
    required?: boolean;
    disabled?: boolean;
    className?: string;
}
/**
 * Japanese phone input props with formatting
 */
export interface JapanesePhoneInputProps {
    value: string;
    onChange: (value: string) => void;
    required?: boolean;
    disabled?: boolean;
    autoFormat?: boolean;
    className?: string;
}
/**
 * Toast notification props
 */
export interface ToastNotification {
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message?: string;
    duration?: number;
    action?: {
        label: string;
        onClick: () => void;
    };
    dismissible?: boolean;
}
/**
 * Confirmation dialog props
 */
export interface ConfirmationDialogProps {
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'default' | 'destructive';
    onConfirm: () => void;
    onCancel: () => void;
    loading?: boolean;
}
//# sourceMappingURL=index.d.ts.map