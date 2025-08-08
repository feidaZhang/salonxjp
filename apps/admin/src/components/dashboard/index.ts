/**
 * Dashboard Components Index - SalonX Admin Portal
 * 
 * Exports all dashboard widgets and components for easy importing
 */

export { MetricsCards, default as MetricsCardsComponent } from './MetricsCards'
export { UpcomingAppointments, default as UpcomingAppointmentsComponent } from './UpcomingAppointments'
export { StaffCapacity, default as StaffCapacityComponent } from './StaffCapacity'
export { QuickActions, default as QuickActionsComponent } from './QuickActions'
export { RevenueChart, default as RevenueChartComponent } from './RevenueChart'
export { ChartFilters, default as ChartFiltersComponent } from './ChartFilters'
// Type exports
export type { AppointmentStatus, AppointmentData } from './UpcomingAppointments'
export type { StaffRole, StaffMember } from './StaffCapacity'
export type { RevenueDataPoint } from './RevenueChart'
export type { FilterState } from './ChartFilters'