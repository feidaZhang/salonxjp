# SalonX Component Implementation Guide

## Overview
This guide maps Lovable designs to actual React Native Elements (tablet) and Shadcn components (admin), with shared design tokens and patterns.

## 1. Design System Foundation

### 1.1 Design Tokens (From Lovable)

```typescript
// packages/ui-theme/tokens.ts
export const tokens = {
  colors: {
    // Primary (Orange from Lovable)
    primary: {
      50: '#FFF5E6',
      100: '#FFE6CC',
      200: '#FFCC99',
      300: '#FFB366',
      400: '#FF9933',
      500: '#E67E22', // Main orange
      600: '#CC6600',
      700: '#B35900',
      800: '#994D00',
      900: '#804000'
    },
    
    // Neutral
    neutral: {
      50: '#F8F9FA',
      100: '#F5F5F5', // Background
      200: '#E9ECEF',
      300: '#DEE2E6',
      400: '#CED4DA',
      500: '#ADB5BD',
      600: '#6C757D',
      700: '#495057',
      800: '#343A40',
      900: '#212529'
    },
    
    // Semantic
    success: '#27AE60',
    warning: '#F39C12',
    error: '#E74C3C',
    info: '#3498DB',
    
    // Status (from calendar)
    appointment: {
      confirmed: '#E8F5E9',
      pending: '#FFF3E0',
      cancelled: '#FFEBEE',
      completed: '#E3F2FD'
    }
  },
  
  typography: {
    fontFamily: {
      japanese: '"Noto Sans JP", "Hiragino Sans", sans-serif',
      numbers: '"Inter", "Helvetica Neue", sans-serif'
    },
    fontSize: {
      xs: 12,
      sm: 14,
      base: 16,
      lg: 18,
      xl: 20,
      '2xl': 24,
      '3xl': 30,
      '4xl': 36
    },
    fontWeight: {
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700'
    }
  },
  
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    '2xl': 48
  },
  
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999
  },
  
  shadows: {
    sm: '0 1px 2px rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px rgba(0, 0, 0, 0.07)',
    lg: '0 10px 15px rgba(0, 0, 0, 0.1)',
    xl: '0 20px 25px rgba(0, 0, 0, 0.15)'
  }
}
```

### 1.2 Shared Component Interface

```typescript
// packages/shared-types/components.ts
export interface BaseComponentProps {
  testID?: string
  className?: string
  style?: any
}

export interface MetricCardProps extends BaseComponentProps {
  title: string
  value: string | number
  change?: number
  icon?: string
  color?: 'primary' | 'success' | 'warning' | 'info'
}

export interface AppointmentCardProps extends BaseComponentProps {
  time: string
  clientName: string
  service: string
  staff: string
  status: 'confirmed' | 'pending' | 'cancelled'
}
```

## 2. React Native Components (Tablet)

### 2.1 Theme Configuration

```typescript
// apps/tablet/src/theme/index.ts
import { createTheme } from 'react-native-elements'
import { tokens } from '@salonx/ui-theme'

export const theme = createTheme({
  colors: {
    primary: tokens.colors.primary[500],
    secondary: tokens.colors.neutral[600],
    success: tokens.colors.success,
    warning: tokens.colors.warning,
    error: tokens.colors.error,
    grey0: tokens.colors.neutral[50],
    grey1: tokens.colors.neutral[100],
    grey2: tokens.colors.neutral[200],
    grey3: tokens.colors.neutral[300],
    grey4: tokens.colors.neutral[400],
    grey5: tokens.colors.neutral[500]
  },
  
  Button: {
    buttonStyle: {
      borderRadius: tokens.borderRadius.md,
      paddingVertical: tokens.spacing.md,
      paddingHorizontal: tokens.spacing.lg
    },
    titleStyle: {
      fontFamily: tokens.typography.fontFamily.japanese,
      fontWeight: tokens.typography.fontWeight.semibold,
      fontSize: tokens.typography.fontSize.base
    }
  },
  
  Input: {
    inputContainerStyle: {
      borderBottomWidth: 0,
      backgroundColor: tokens.colors.neutral[50],
      borderRadius: tokens.borderRadius.md,
      paddingHorizontal: tokens.spacing.md,
      marginTop: tokens.spacing.xs
    },
    inputStyle: {
      fontFamily: tokens.typography.fontFamily.japanese,
      fontSize: tokens.typography.fontSize.base
    },
    labelStyle: {
      fontFamily: tokens.typography.fontFamily.japanese,
      fontWeight: tokens.typography.fontWeight.medium,
      color: tokens.colors.neutral[700],
      fontSize: tokens.typography.fontSize.sm
    }
  },
  
  Card: {
    containerStyle: {
      borderRadius: tokens.borderRadius.lg,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
      borderWidth: 0,
      padding: tokens.spacing.md
    }
  }
})
```

### 2.2 Dashboard Components

```typescript
// apps/tablet/src/components/MetricCard.tsx
import React from 'react'
import { View, StyleSheet } from 'react-native'
import { Card, Text, Icon } from 'react-native-elements'
import { tokens } from '@salonx/ui-theme'
import { MetricCardProps } from '@salonx/shared-types'

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  icon,
  color = 'primary'
}) => {
  const colorValue = color === 'primary' ? tokens.colors.primary[500] : tokens.colors[color]
  
  return (
    <Card containerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {icon && <Icon name={icon} color={colorValue} size={20} />}
      </View>
      
      <Text style={[styles.value, { color: colorValue }]}>
        {typeof value === 'number' ? `¥${value.toLocaleString('ja-JP')}` : value}
      </Text>
      
      {change !== undefined && (
        <View style={styles.changeContainer}>
          <Icon 
            name={change >= 0 ? 'trending-up' : 'trending-down'} 
            color={change >= 0 ? tokens.colors.success : tokens.colors.error}
            size={16}
          />
          <Text style={[
            styles.change,
            { color: change >= 0 ? tokens.colors.success : tokens.colors.error }
          ]}>
            {change >= 0 ? '+' : ''}{change}%
          </Text>
        </View>
      )}
    </Card>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    margin: tokens.spacing.xs
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: tokens.spacing.sm
  },
  title: {
    fontFamily: tokens.typography.fontFamily.japanese,
    fontSize: tokens.typography.fontSize.sm,
    color: tokens.colors.neutral[600]
  },
  value: {
    fontFamily: tokens.typography.fontFamily.numbers,
    fontSize: tokens.typography.fontSize['2xl'],
    fontWeight: tokens.typography.fontWeight.bold,
    marginBottom: tokens.spacing.xs
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  change: {
    fontFamily: tokens.typography.fontFamily.numbers,
    fontSize: tokens.typography.fontSize.sm,
    marginLeft: tokens.spacing.xs
  }
})
```

### 2.3 Calendar Components

```typescript
// apps/tablet/src/components/CalendarView.tsx
import React from 'react'
import { View, ScrollView, StyleSheet } from 'react-native'
import { Text } from 'react-native-elements'
import { tokens } from '@salonx/ui-theme'

interface TimeSlot {
  time: string
  appointments: Record<string, Appointment | null>
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  date,
  staff,
  appointments
}) => {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        {/* Time column */}
        <View style={styles.timeColumn}>
          <Text style={styles.headerText}>時間</Text>
        </View>
        
        {/* Staff columns */}
        {staff.map(s => (
          <View key={s.id} style={styles.staffColumn}>
            <Text style={styles.staffName}>{s.name}</Text>
          </View>
        ))}
      </View>
      
      {/* Time slots */}
      {generateTimeSlots().map(slot => (
        <View key={slot} style={styles.timeRow}>
          <View style={styles.timeCell}>
            <Text style={styles.timeText}>{slot}</Text>
          </View>
          
          {staff.map(s => (
            <AppointmentCell
              key={`${slot}-${s.id}`}
              appointment={getAppointment(slot, s.id, appointments)}
            />
          ))}
        </View>
      ))}
    </ScrollView>
  )
}

const AppointmentCell: React.FC<{ appointment?: Appointment }> = ({ appointment }) => {
  if (!appointment) {
    return <View style={styles.emptyCell} />
  }
  
  const backgroundColor = tokens.colors.appointment[appointment.status]
  
  return (
    <View style={[styles.appointmentCell, { backgroundColor }]}>
      <Text style={styles.clientName}>{appointment.clientName}</Text>
      <Text style={styles.serviceName}>{appointment.service}</Text>
    </View>
  )
}
```

## 3. Shadcn Components (Web Admin)

### 3.1 Tailwind Configuration

```javascript
// apps/admin/tailwind.config.js
import { tokens } from '@salonx/ui-theme'

export default {
  theme: {
    extend: {
      colors: {
        primary: tokens.colors.primary,
        neutral: tokens.colors.neutral,
        success: tokens.colors.success,
        warning: tokens.colors.warning,
        error: tokens.colors.error
      },
      fontFamily: {
        sans: tokens.typography.fontFamily.japanese.split(','),
        mono: tokens.typography.fontFamily.numbers.split(',')
      },
      fontSize: {
        xs: `${tokens.typography.fontSize.xs}px`,
        sm: `${tokens.typography.fontSize.sm}px`,
        base: `${tokens.typography.fontSize.base}px`,
        lg: `${tokens.typography.fontSize.lg}px`,
        xl: `${tokens.typography.fontSize.xl}px`,
        '2xl': `${tokens.typography.fontSize['2xl']}px`,
        '3xl': `${tokens.typography.fontSize['3xl']}px`,
        '4xl': `${tokens.typography.fontSize['4xl']}px`
      }
    }
  }
}
```

### 3.2 Dashboard Components

```typescript
// apps/admin/src/components/dashboard/MetricCard.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface MetricCardProps {
  title: string
  value: string | number
  change?: number
  icon?: React.ReactNode
  className?: string
}

export function MetricCard({ 
  title, 
  value, 
  change, 
  icon,
  className 
}: MetricCardProps) {
  const formattedValue = typeof value === 'number' 
    ? `¥${value.toLocaleString('ja-JP')}` 
    : value
    
  return (
    <Card className={cn("hover:shadow-lg transition-shadow", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-neutral-600">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-primary-600 font-mono">
          {formattedValue}
        </div>
        {change !== undefined && (
          <p className={cn(
            "text-xs flex items-center gap-1 mt-1",
            change >= 0 ? "text-success" : "text-error"
          )}>
            {change >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            <span>{change >= 0 ? '+' : ''}{change}%</span>
          </p>
        )}
      </CardContent>
    </Card>
  )
}
```

### 3.3 Data Table Component

```typescript
// apps/admin/src/components/DataTable.tsx
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
} from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
}

export function DataTable<TData, TValue>({
  columns,
  data,
}: DataTableProps<TData, TValue>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  データがありません
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      
      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-neutral-600">
          {table.getFilteredRowModel().rows.length} 件中{' '}
          {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}-
          {Math.min(
            (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
            table.getFilteredRowModel().rows.length
          )} 件を表示
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft className="h-4 w-4" />
            前へ
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            次へ
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
```

## 4. Shared Components

### 4.1 Form Components

```typescript
// packages/ui-components/src/forms/FormField.tsx
export interface FormFieldProps {
  label: string
  error?: string
  required?: boolean
  children: React.ReactNode
}

// React Native version
export const FormFieldNative: React.FC<FormFieldProps> = ({
  label,
  error,
  required,
  children
}) => (
  <View style={styles.container}>
    <Text style={styles.label}>
      {label}{required && <Text style={styles.required}>*</Text>}
    </Text>
    {children}
    {error && <Text style={styles.error}>{error}</Text>}
  </View>
)

// Web version
export const FormFieldWeb: React.FC<FormFieldProps> = ({
  label,
  error,
  required,
  children
}) => (
  <div className="space-y-2">
    <label className="text-sm font-medium">
      {label}{required && <span className="text-error ml-1">*</span>}
    </label>
    {children}
    {error && <p className="text-sm text-error">{error}</p>}
  </div>
)
```

### 4.2 Status Indicators

```typescript
// packages/ui-components/src/StatusBadge.tsx
export interface StatusBadgeProps {
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed'
  size?: 'sm' | 'md' | 'lg'
}

const statusConfig = {
  confirmed: {
    label: '確認済み',
    color: 'success'
  },
  pending: {
    label: '保留中',
    color: 'warning'
  },
  cancelled: {
    label: 'キャンセル',
    color: 'error'
  },
  completed: {
    label: '完了',
    color: 'info'
  }
}

// React Native version
export const StatusBadgeNative: React.FC<StatusBadgeProps> = ({ 
  status, 
  size = 'md' 
}) => {
  const config = statusConfig[status]
  return (
    <Badge
      value={config.label}
      badgeStyle={{
        backgroundColor: tokens.colors[config.color],
        paddingHorizontal: tokens.spacing.sm,
        paddingVertical: tokens.spacing.xs
      }}
      textStyle={{
        fontSize: size === 'sm' ? 10 : size === 'lg' ? 14 : 12
      }}
    />
  )
}

// Web version
export const StatusBadgeWeb: React.FC<StatusBadgeProps> = ({ 
  status, 
  size = 'md' 
}) => {
  const config = statusConfig[status]
  return (
    <span className={cn(
      "inline-flex items-center rounded-full px-2 py-1 text-xs font-medium",
      {
        'bg-success/10 text-success': config.color === 'success',
        'bg-warning/10 text-warning': config.color === 'warning',
        'bg-error/10 text-error': config.color === 'error',
        'bg-info/10 text-info': config.color === 'info',
        'text-[10px] px-1.5 py-0.5': size === 'sm',
        'text-sm px-3 py-1.5': size === 'lg'
      }
    )}>
      {config.label}
    </span>
  )
}
```

## 5. Icon System

### 5.1 Icon Mapping

```typescript
// packages/ui-theme/icons.ts
export const iconMap = {
  // Navigation
  dashboard: { native: 'dashboard', web: 'layout-dashboard' },
  calendar: { native: 'event', web: 'calendar' },
  clients: { native: 'people', web: 'users' },
  inventory: { native: 'inventory', web: 'package' },
  pos: { native: 'point-of-sale', web: 'credit-card' },
  reports: { native: 'bar-chart', web: 'bar-chart-2' },
  settings: { native: 'settings', web: 'settings' },
  
  // Actions
  add: { native: 'add', web: 'plus' },
  edit: { native: 'edit', web: 'pencil' },
  delete: { native: 'delete', web: 'trash-2' },
  search: { native: 'search', web: 'search' },
  filter: { native: 'filter-list', web: 'filter' },
  
  // Status
  success: { native: 'check-circle', web: 'check-circle' },
  warning: { native: 'warning', web: 'alert-triangle' },
  error: { native: 'error', web: 'x-circle' },
  info: { native: 'info', web: 'info' }
}
```

## 6. Animation Patterns

### 6.1 React Native Animations

```typescript
// apps/tablet/src/utils/animations.ts
import { Animated } from 'react-native'

export const fadeIn = (value: Animated.Value, duration = 300) => {
  return Animated.timing(value, {
    toValue: 1,
    duration,
    useNativeDriver: true
  })
}

export const slideIn = (value: Animated.Value, duration = 300) => {
  return Animated.spring(value, {
    toValue: 0,
    friction: 8,
    tension: 40,
    useNativeDriver: true
  })
}
```

### 6.2 Web Animations (Framer Motion)

```typescript
// apps/admin/src/utils/animations.ts
export const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 }
}

export const slideIn = {
  initial: { x: -20, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: 20, opacity: 0 }
}

export const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
}
```

## 7. Component Usage Examples

### 7.1 Dashboard Implementation

```typescript
// apps/tablet/src/screens/Dashboard.tsx
import React from 'react'
import { View, ScrollView } from 'react-native'
import { MetricCard } from '../components/MetricCard'
import { AppointmentList } from '../components/AppointmentList'
import { QuickActions } from '../components/QuickActions'

export const DashboardScreen = () => {
  const metrics = useDashboardMetrics()
  
  return (
    <ScrollView style={styles.container}>
      {/* Metrics Grid */}
      <View style={styles.metricsGrid}>
        <MetricCard
          title="本日の売上"
          value={metrics.todaySales}
          change={12.5}
          icon="attach-money"
          color="success"
        />
        <MetricCard
          title="本日の予約"
          value={metrics.todayBookings}
          change={3}
          icon="event"
          color="primary"
        />
        <MetricCard
          title="新規顧客"
          value={metrics.newClients}
          icon="person-add"
          color="info"
        />
        <MetricCard
          title="平均単価"
          value={metrics.averageSpend}
          change={8.2}
          icon="trending-up"
        />
      </View>
      
      {/* Appointments */}
      <AppointmentList
        title="本日の予約"
        appointments={metrics.upcomingAppointments}
      />
      
      {/* Quick Actions */}
      <QuickActions />
    </ScrollView>
  )
}
```

This component guide provides the foundation for consistent UI implementation across both platforms while maintaining the design language from your Lovable mockups.