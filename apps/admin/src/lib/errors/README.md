# Error Recovery System - SalonX Admin Portal

## Overview

This comprehensive error recovery system provides bulletproof resilience for the SalonX Admin Portal with Japanese cultural compliance. The system includes circuit breaker patterns, intelligent retry logic, offline queue management, health monitoring, and graceful degradation.

## Core Components

### 1. API Error Handler (`api-error-handler.ts`)
- **Circuit Breaker Pattern**: Prevents cascading failures by temporarily blocking requests when error thresholds are reached
- **Intelligent Retry Logic**: Exponential backoff with jitter to avoid thundering herd problems
- **Error Classification**: Automatic categorization and routing based on error type and severity
- **Japanese Messaging**: All user-facing messages in culturally appropriate Japanese

### 2. Offline Manager (`offline-manager.ts`)
- **Network State Monitoring**: Real-time detection of online/offline status
- **Request Queue**: Automatic queuing of failed requests during offline periods
- **Optimistic Updates**: Immediate UI feedback with conflict resolution
- **Auto-Sync**: Automatic synchronization when network connection is restored

### 3. Health Monitor (`health-monitor.ts`)
- **System Health Checks**: Database, API, memory, performance, and network monitoring
- **Auto-Recovery**: Automatic recovery mechanisms for common issues
- **Predictive Alerts**: Early warning system for potential problems
- **Performance Tracking**: Real-time performance metrics and optimization

### 4. Error Boundary Hierarchy (`ErrorBoundaryHierarchy.tsx`)
- **Hierarchical Isolation**: Feature-level error boundaries to prevent cascade failures
- **Contextual Fallbacks**: Appropriate fallback UIs for different application contexts
- **Auto-Recovery**: Automatic retry mechanisms with exponential backoff
- **Graceful Degradation**: Maintain core functionality even when features fail

### 5. Error Notification System (`ErrorNotificationSystem.tsx`)
- **Rich Notifications**: Actionable error messages with recovery guidance
- **System Status Indicator**: Real-time system health visualization
- **User Guidance**: Step-by-step recovery instructions in Japanese
- **Priority Management**: Intelligent notification prioritization and throttling

## Usage Examples

### Basic API Request with Error Handling

```typescript
import { apiRequest } from '@/lib/errors/api-error-handler'
import { createClient } from '@/lib/supabase/client'

// Automatic error handling with circuit breaker and retry
const fetchClients = async () => {
  return await apiRequest(
    async () => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('clients')
        .select('*')
      
      if (error) throw error
      return data
    },
    {
      operation: 'fetch-clients',
      endpoint: '/api/clients'
    }
  )
}
```

### Offline-Resilient Mutations

```typescript
import { useOfflineManager } from '@/lib/errors/offline-manager'

const CreateClientForm = () => {
  const { executeRequest } = useOfflineManager()
  
  const handleSubmit = async (clientData) => {
    try {
      await executeRequest(
        // The actual API call
        async () => {
          const response = await fetch('/api/clients', {
            method: 'POST',
            body: JSON.stringify(clientData)
          })
          if (!response.ok) throw new Error('Create failed')
          return response.json()
        },
        // Offline fallback configuration
        {
          type: 'CREATE',
          entity: 'client',
          data: clientData,
          priority: 'high',
          optimisticData: { ...clientData, id: 'temp-id' }
        }
      )
    } catch (error) {
      // Error automatically handled by system
      console.error('Failed to create client:', error)
    }
  }
}
```

### Feature-Level Error Boundaries

```typescript
import { DashboardErrorBoundary } from '@/components/errors/ErrorBoundaryHierarchy'

const DashboardPage = () => {
  return (
    <DashboardErrorBoundary>
      <DashboardMetrics />
      <RecentAppointments />
      <StaffCapacity />
    </DashboardErrorBoundary>
  )
}
```

### Component-Level Error Isolation

```typescript
import { ComponentErrorBoundary } from '@/components/errors/ErrorBoundaryHierarchy'

const MetricsWidget = () => {
  return (
    <ComponentErrorBoundary 
      context="dashboard" 
      fallback={<MetricsErrorFallback />}
    >
      <ExpensiveMetricsComponent />
    </ComponentErrorBoundary>
  )
}
```

### Custom Error Notifications

```typescript
import { useErrorNotification } from '@/components/errors/ErrorNotificationSystem'

const InventoryManagement = () => {
  const { addWarningNotification, addSuccessNotification } = useErrorNotification()
  
  const handleLowStock = (item) => {
    addWarningNotification(
      `${item.name}の在庫が少なくなっています（残り${item.quantity}個）`,
      [
        {
          label: '発注する',
          action: () => createPurchaseOrder(item),
          type: 'primary',
          icon: <ShoppingCart className="h-4 w-4" />
        },
        {
          label: '後で対応',
          action: () => snoozeAlert(item),
          type: 'secondary'
        }
      ]
    )
  }
}
```

## Health Monitoring Integration

```typescript
import { useHealthMonitor } from '@/lib/errors/health-monitor'

const SystemStatusWidget = () => {
  const { status, forceCheck } = useHealthMonitor()
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>システム状態</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <HealthIndicator 
            label="データベース" 
            status={status.components.database} 
          />
          <HealthIndicator 
            label="API" 
            status={status.components.api} 
          />
          <HealthIndicator 
            label="ネットワーク" 
            status={status.components.network} 
          />
        </div>
        
        <Button onClick={forceCheck} className="mt-4">
          状態を更新
        </Button>
      </CardContent>
    </Card>
  )
}
```

## Integration with React Query

The system is fully integrated with React Query for seamless error handling:

```typescript
import { useQuery } from '@tanstack/react-query'

const useClients = () => {
  return useQuery({
    queryKey: ['clients'],
    queryFn: async () => {
      // Errors automatically handled by enhanced QueryProvider
      const supabase = createClient()
      const { data, error } = await supabase
        .from('clients')
        .select('*')
      
      if (error) throw error
      return data
    },
    // Enhanced configuration automatically applied:
    // - Circuit breaker integration
    // - Intelligent retry logic
    // - Offline support
    // - Health monitoring
  })
}
```

## Environment Configuration

Set these environment variables for optimal configuration:

```bash
# Enable performance monitoring
NEXT_PUBLIC_PERFORMANCE_MONITORING=true

# Enable cultural validation
NEXT_PUBLIC_CULTURAL_VALIDATION=strict

# Timezone and locale
NEXT_PUBLIC_TIMEZONE=Asia/Tokyo
NEXT_PUBLIC_JAPANESE_LOCALE=ja-JP

# App version for monitoring
NEXT_PUBLIC_APP_VERSION=1.0.0
```

## Error Recovery Patterns

### 1. Database Connection Issues
- **Detection**: Health monitor checks database latency and connectivity
- **Recovery**: Automatic connection reset and retry
- **Fallback**: Cached data display with sync notification

### 2. Network Connectivity Problems
- **Detection**: Offline manager monitors network state
- **Recovery**: Request queuing and automatic sync on reconnection
- **Fallback**: Optimistic updates with conflict resolution

### 3. API Service Unavailability
- **Detection**: Circuit breaker monitors error rates
- **Recovery**: Temporary service blocking with automatic retry
- **Fallback**: Graceful degradation to essential features only

### 4. Memory/Performance Issues
- **Detection**: Health monitor tracks memory usage and performance
- **Recovery**: Automatic garbage collection and cache clearing
- **Fallback**: Feature disabling to preserve core functionality

### 5. Component Render Errors
- **Detection**: Error boundaries catch React errors
- **Recovery**: Component-level retry with state reset
- **Fallback**: Context-appropriate error UI with recovery actions

## Japanese Cultural Compliance

All error messages follow Japanese cultural standards:

- **Polite Language**: Use of keigo (敬語) in all user-facing messages
- **Customer Terms**: Always use お客様 (not 顧客, customer, client)
- **Apology First**: Start error messages with 申し訳ございません
- **Clear Actions**: Provide specific, actionable recovery steps
- **Respectful Tone**: Maintain respectful, helpful communication

## Performance Considerations

- **Circuit Breaker**: Prevents system overload during failure scenarios
- **Intelligent Retry**: Exponential backoff prevents request storms
- **Offline Queue**: Limited to 100 requests to prevent memory issues
- **Health Monitoring**: 30-second intervals to minimize performance impact
- **Error Throttling**: Rate-limited error reporting to prevent spam

## Monitoring and Alerting

The system provides comprehensive monitoring:

- **Error Rates**: Track error frequency by type and severity
- **Recovery Success**: Monitor automatic recovery effectiveness
- **Performance Impact**: Measure error handling overhead
- **User Experience**: Track user-facing error resolution times
- **System Health**: Real-time component status monitoring

## Best Practices

1. **Always Use Error Boundaries**: Wrap features and components appropriately
2. **Implement Offline Support**: Use offline manager for critical operations
3. **Monitor Health Metrics**: Regular health checks for proactive issues
4. **Provide Clear Actions**: Include specific recovery steps in error messages
5. **Test Error Scenarios**: Regularly test error handling and recovery flows
6. **Cultural Compliance**: Ensure all messages follow Japanese standards
7. **Performance Monitoring**: Track error handling impact on system performance

This error recovery system makes the SalonX Admin Portal virtually unbreakable, providing users with a seamless experience even when things go wrong.