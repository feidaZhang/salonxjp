# SalonX Tablet POS Rebuild Guide: From Chaos to Production
*A comprehensive, sprint-based guide to rebuilding the SalonX tablet POS app correctly*

## Executive Summary

The current SalonX tablet POS app suffers from severe over-engineering, production-blocking issues, and architectural complexity that makes it unmaintainable. This guide provides a complete roadmap for rebuilding the app with simplicity, maintainability, and production-readiness as core principles.

**Key Principles for Rebuild:**
- **Simplicity over complexity** - Use standard patterns, avoid abstractions
- **Production-first mindset** - Build for real users, not demos
- **Test-driven development** - Write tests first, maintain 80%+ coverage
- **Japanese-first design** - Cultural compliance from day one
- **Performance by default** - Optimize for tablet hardware constraints

---

## Part 1: Critical Tablet-Specific Learnings and Anti-Patterns

### 🚫 CRITICAL MISTAKES TO AVOID

#### 1. Marvel-Themed Naming Disasters (SEVERITY: CRITICAL)
**What NOT to do:**
```typescript
// ❌ NEVER use these naming patterns
const HULK_SMASH_CALCULATION_ENGINE = {};
const quantumNavigationSystem = new QuantumNav();
// ANT-MAN QUANTUM OPTIMIZATION comments everywhere
class UltronOrchestrator extends BaseOrchestrator {}
```

**What to do instead:**
```typescript
// ✅ Professional, descriptive naming
const priceCalculator = {};
const navigationService = new NavigationService();
// Clear, business-focused comments
class AppointmentManager extends BaseManager {}
```

**Impact:** Marvel naming creates confusion, unprofessionalism, and maintenance nightmares. Zero tolerance in production code.

#### 2. Over-Engineered Architecture (SEVERITY: HIGH)
**What NOT to do:**
```typescript
// ❌ Complex abstractions for simple tasks
const transactionProcessor = new QuantumTransactionProcessor(
  new HulkCalculationEngine(
    new PerformanceMonitoringOverlay(
      new BaseCalculator()
    )
  )
);
```

**What to do instead:**
```typescript
// ✅ Simple, direct implementation
const calculateTotal = (items: CartItem[]): number => {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 1.1;
};
```

#### 3. Hardcoded Demo Mode (SEVERITY: CRITICAL)
**What NOT to do:**
```typescript
// ❌ Bypassing real systems
const DEMO_MODE = true; // Hardcoded bypass
if (DEMO_MODE) {
  console.log('Skipping Supabase initialization');
  return mockData;
}
```

**What to do instead:**
```typescript
// ✅ Environment-based configuration
const isDevelopment = __DEV__;
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing required environment variables');
}
```

#### 4. Missing Multi-Tenant Security (SEVERITY: HIGH)
**What NOT to do:**
```typescript
// ❌ No tenant isolation
const getClients = async () => {
  return supabase.from('clients').select('*'); // No salon_id filter!
};
```

**What to do instead:**
```typescript
// ✅ Proper tenant isolation
const getClients = async (salonId: string) => {
  return supabase
    .from('clients')
    .select('*')
    .eq('salon_id', salonId)
    .order('created_at', { ascending: false });
};
```

#### 5. iPad Rendering Issues (SEVERITY: MEDIUM)
**What NOT to do:**
```typescript
// ❌ Fixed dimensions and complex calculations
<View style={{
  width: 768, // Hardcoded iPad width
  paddingHorizontal: isTablet && isLandscape ? 40 : 24,
  maxWidth: isTablet && isLandscape ? screenWidth - 360 : '100%'
}}>
```

**What to do instead:**
```typescript
// ✅ Responsive design with React Native Paper
import { useTheme } from 'react-native-paper';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  content: {
    maxWidth: '100%',
    alignSelf: 'center',
  }
});
```

#### 6. State Management Chaos (SEVERITY: MEDIUM)
**What NOT to do:**
```typescript
// ❌ Multiple competing state systems
// Zustand store + React Query + custom hooks + "quantum navigation"
const useQuantumState = () => {
  const zustandStore = useStore();
  const queryClient = useQueryClient();
  const customHook = useCustomState();
  const quantumNav = useQuantumNavigation();
  // Chaos!
};
```

**What to do instead:**
```typescript
// ✅ Single, simple state management
import { create } from 'zustand';

interface AppState {
  currentSalon: Salon | null;
  currentStaff: Staff | null;
  setCurrentSalon: (salon: Salon) => void;
  setCurrentStaff: (staff: Staff) => void;
}

const useAppStore = create<AppState>((set) => ({
  currentSalon: null,
  currentStaff: null,
  setCurrentSalon: (salon) => set({ currentSalon: salon }),
  setCurrentStaff: (staff) => set({ currentStaff: staff }),
}));
```

#### 7. Poor Error Handling (SEVERITY: MEDIUM)
**What NOT to do:**
```typescript
// ❌ Inconsistent error handling
try {
  await someOperation();
} catch (e) {
  console.log('Error:', e); // Just logging
}
```

**What to do instead:**
```typescript
// ✅ Comprehensive error handling with Japanese messages
import { Alert } from 'react-native';

const handleError = (error: Error, context: string) => {
  console.error(`Error in ${context}:`, error);
  
  Alert.alert(
    'エラーが発生しました',
    '申し訳ございません。もう一度お試しください。',
    [{ text: 'OK', onPress: () => {} }]
  );
  
  // Send to error tracking
  ErrorTracking.captureException(error, { context });
};
```

#### 8. Testing Neglect (SEVERITY: HIGH)
**What NOT to do:**
```typescript
// ❌ Empty test files
describe('POSScreen', () => {
  it('should work', () => {
    expect(true).toBe(true);
  });
});
```

**What to do instead:**
```typescript
// ✅ Comprehensive testing from the start
describe('POSScreen', () => {
  it('should calculate total with tax correctly', () => {
    const items = [
      { id: '1', name: 'カット', price: 3000, quantity: 1 },
      { id: '2', name: 'カラー', price: 5000, quantity: 1 }
    ];
    
    const total = calculateTotal(items);
    expect(total).toBe(8800); // 8000 + 10% tax
  });
  
  it('should display customer name as お客様', () => {
    const { getByText } = render(<POSScreen customer={mockCustomer} />);
    expect(getByText('田中太郎お客様')).toBeTruthy();
  });
});
```

---

## Part 2: Sprint-Based Development Roadmap

### Sprint Overview Timeline
- **Sprint 0**: Foundation & Setup (1 week)
- **Sprint 1**: Authentication & Multi-tenancy (1 week)
- **Sprint 2**: Dashboard & Navigation (1 week)
- **Sprint 3**: POS Transaction Core (2 weeks)
- **Sprint 4**: Appointment Management (2 weeks)
- **Sprint 5**: Client Management (1 week)
- **Sprint 6**: Polish & Production Prep (1 week)

Total Duration: **9 weeks** for production-ready MVP

### Sprint 0: Foundation & Setup (Week 1)

#### Goals
- Set up development environment correctly
- Configure React Native with TypeScript
- Establish Supabase connection
- Implement React Native Paper theming
- Create basic project structure

#### Implementation Checklist
- [ ] Initialize React Native project (bare workflow recommended)
- [ ] Configure TypeScript with strict settings
- [ ] Set up ESLint and Prettier
- [ ] Install and configure React Native Paper
- [ ] Create Supabase client with proper types
- [ ] Set up environment variables
- [ ] Configure testing framework
- [ ] Create basic folder structure
- [ ] Set up Git hooks for quality checks

#### Key Technical Decisions
```typescript
// tsconfig.json - STRICT settings
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true
  }
}

// Project structure
/src
  /components     # Reusable UI components
  /screens       # Screen components
  /services      # API and business logic
  /hooks         # Custom React hooks
  /utils         # Utility functions
  /types         # TypeScript types
  /constants     # App constants
  /navigation    # Navigation configuration
```

#### Testing Requirements
```typescript
// From Day 1: Test setup
describe('App initialization', () => {
  it('should connect to Supabase successfully', async () => {
    const { data, error } = await supabase.from('salons').select('id').limit(1);
    expect(error).toBeNull();
    expect(data).toBeDefined();
  });
});
```

### Sprint 1: Authentication & Multi-tenancy (Week 2)

#### Goals
- Implement staff login system
- Set up multi-tenant isolation
- Configure shared device support
- Implement session management
- Add proper error handling

#### Step-by-Step Implementation

1. **Create Login Screen**
```typescript
// screens/LoginScreen.tsx
import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { TextInput, Button, Card, Text } from 'react-native-paper';
import { supabase } from '../services/supabase';

export const LoginScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      
      // Navigate to dashboard
    } catch (error) {
      Alert.alert(
        'ログインエラー',
        '申し訳ございません。メールアドレスとパスワードをご確認ください。'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Title title="スタッフログイン" />
        <Card.Content>
          <TextInput
            label="メールアドレス"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            label="パスワード"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <Button
            mode="contained"
            onPress={handleLogin}
            loading={loading}
            style={styles.button}
          >
            ログイン
          </Button>
        </Card.Content>
      </Card>
    </View>
  );
};
```

2. **Implement Tenant Context**
```typescript
// contexts/TenantContext.tsx
interface TenantContextType {
  currentSalon: Salon | null;
  currentStaff: Staff | null;
  switchStaff: (staffId: string) => Promise<void>;
}

export const TenantProvider: React.FC = ({ children }) => {
  const [currentSalon, setCurrentSalon] = useState<Salon | null>(null);
  const [currentStaff, setCurrentStaff] = useState<Staff | null>(null);

  // Implement tenant isolation logic
};
```

#### Testing Requirements
```typescript
describe('Authentication', () => {
  it('should enforce salon isolation after login', async () => {
    const { currentSalon } = await loginAsStaff(testStaff);
    
    const clients = await getClients(currentSalon.id);
    clients.forEach(client => {
      expect(client.salonId).toBe(currentSalon.id);
    });
  });
});
```

### Sprint 2: Dashboard & Navigation (Week 3)

#### Goals
- Create responsive dashboard layout
- Implement navigation structure
- Add real-time appointment display
- Configure iPad-optimized layouts
- Implement basic offline detection

#### Key Components

1. **Responsive Dashboard**
```typescript
// screens/DashboardScreen.tsx
import { useWindowDimensions } from 'react-native';
import { Surface, Text, Card } from 'react-native-paper';

export const DashboardScreen: React.FC = () => {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  
  return (
    <ScrollView style={styles.container}>
      <View style={[
        styles.content,
        isLandscape && styles.contentLandscape
      ]}>
        <TodaysSummaryCard />
        <UpcomingAppointmentsCard />
        <QuickActionsCard />
      </View>
    </ScrollView>
  );
};
```

2. **Navigation Setup**
```typescript
// navigation/AppNavigator.tsx
import { createDrawerNavigator } from '@react-navigation/drawer';

const Drawer = createDrawerNavigator();

export const AppNavigator = () => {
  return (
    <Drawer.Navigator
      screenOptions={{
        drawerType: 'permanent', // Always visible on tablet
        drawerStyle: {
          width: 280,
        },
      }}
    >
      <Drawer.Screen name="Dashboard" component={DashboardScreen} />
      <Drawer.Screen name="POS" component={POSScreen} />
      <Drawer.Screen name="Appointments" component={AppointmentsScreen} />
      <Drawer.Screen name="Clients" component={ClientsScreen} />
    </Drawer.Navigator>
  );
};
```

### Sprint 3: POS Transaction Core (Weeks 4-5)

#### Goals
- Build service/product selection UI
- Implement shopping cart functionality
- Add tax calculation (10% consumption tax)
- Create payment processing flow
- Generate receipts

#### Critical Implementation Points

1. **Simple Cart Management**
```typescript
// hooks/useCart.ts
interface CartItem {
  id: string;
  serviceId: string;
  name: string;
  price: number;
  quantity: number;
  staffId: string;
}

export const useCart = () => {
  const [items, setItems] = useState<CartItem[]>([]);
  
  const addItem = (service: Service, staffId: string) => {
    setItems(prev => {
      const existing = prev.find(
        item => item.serviceId === service.id && item.staffId === staffId
      );
      
      if (existing) {
        return prev.map(item =>
          item.id === existing.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      
      return [...prev, {
        id: generateId(),
        serviceId: service.id,
        name: service.name,
        price: service.price,
        quantity: 1,
        staffId,
      }];
    });
  };
  
  const getTotal = () => {
    const subtotal = items.reduce(
      (sum, item) => sum + (item.price * item.quantity),
      0
    );
    return Math.round(subtotal * 1.1); // 10% tax
  };
  
  return { items, addItem, removeItem, clearCart, getTotal };
};
```

2. **POS Screen Layout**
```typescript
// screens/POSScreen.tsx
export const POSScreen: React.FC = () => {
  const { items, addItem, getTotal } = useCart();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  return (
    <View style={styles.container}>
      <View style={styles.leftPanel}>
        <ServiceCategories 
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />
        <ServiceGrid 
          category={selectedCategory}
          onSelect={(service) => addItem(service, currentStaff.id)}
        />
      </View>
      
      <View style={styles.rightPanel}>
        <CartSummary items={items} />
        <Text style={styles.total}>
          合計: ¥{getTotal().toLocaleString()} (税込)
        </Text>
        <Button 
          mode="contained"
          onPress={handleCheckout}
          style={styles.checkoutButton}
        >
          会計する
        </Button>
      </View>
    </View>
  );
};
```

#### Testing Requirements
```typescript
describe('POS Transactions', () => {
  it('should calculate tax correctly', () => {
    const { addItem, getTotal } = renderHook(() => useCart()).result.current;
    
    act(() => {
      addItem({ id: '1', name: 'カット', price: 3000 }, 'staff1');
      addItem({ id: '2', name: 'カラー', price: 5000 }, 'staff1');
    });
    
    expect(getTotal()).toBe(8800); // 8000 + 10% tax
  });
  
  it('should display prices with tax included notation', () => {
    const { getByText } = render(<POSScreen />);
    expect(getByText(/税込/)).toBeTruthy();
  });
});
```

### Sprint 4: Appointment Management (Weeks 6-7)

#### Goals
- Create calendar view component
- Implement appointment CRUD operations
- Add staff assignment logic
- Enable real-time synchronization
- Handle appointment conflicts

#### Key Components

1. **Calendar Implementation**
```typescript
// components/AppointmentCalendar.tsx
import { Calendar, CalendarList } from 'react-native-calendars';

export const AppointmentCalendar: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  // Real-time subscription
  useEffect(() => {
    const subscription = supabase
      .from(`appointments:salon_id=eq.${currentSalon.id}`)
      .on('*', (payload) => {
        handleRealtimeUpdate(payload);
      })
      .subscribe();
      
    return () => {
      subscription.unsubscribe();
    };
  }, [currentSalon.id]);
  
  return (
    <View style={styles.container}>
      <Calendar
        current={selectedDate}
        onDayPress={handleDayPress}
        markedDates={getMarkedDates(appointments)}
        theme={{
          todayTextColor: '#2196F3',
          selectedDayBackgroundColor: '#2196F3',
        }}
      />
      <AppointmentList 
        date={selectedDate}
        appointments={getAppointmentsForDate(appointments, selectedDate)}
      />
    </View>
  );
};
```

2. **Appointment Creation Flow**
```typescript
// components/CreateAppointmentModal.tsx
export const CreateAppointmentModal: React.FC = ({ visible, onClose }) => {
  const [formData, setFormData] = useState<AppointmentFormData>({
    clientId: '',
    serviceId: '',
    staffId: '',
    startTime: new Date(),
    duration: 60,
    notes: '',
  });
  
  const handleSubmit = async () => {
    try {
      // Check for conflicts
      const hasConflict = await checkAppointmentConflict(
        formData.staffId,
        formData.startTime,
        formData.duration
      );
      
      if (hasConflict) {
        Alert.alert(
          '予約の重複',
          'この時間帯は既に予約が入っています。'
        );
        return;
      }
      
      // Create appointment
      const { error } = await supabase.from('appointments').insert({
        salon_id: currentSalon.id,
        client_id: formData.clientId,
        service_id: formData.serviceId,
        staff_id: formData.staffId,
        start_time: formData.startTime.toISOString(),
        end_time: calculateEndTime(formData.startTime, formData.duration),
        status: 'confirmed',
        notes: formData.notes,
      });
      
      if (error) throw error;
      
      onClose();
      showSuccessMessage('予約を作成しました');
    } catch (error) {
      handleError(error, 'appointment_creation');
    }
  };
  
  return (
    <Modal visible={visible} onDismiss={onClose}>
      {/* Form implementation */}
    </Modal>
  );
};
```

### Sprint 5: Client Management (Week 8)

#### Goals
- Implement client search functionality
- Create client registration flow
- Display visit history
- Add favorite services tracking
- Ensure お客様 terminology throughout

#### Implementation

1. **Client Search**
```typescript
// screens/ClientSearchScreen.tsx
export const ClientSearchScreen: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [clients, setClients] = useState<Client[]>([]);
  
  const searchClients = useMemo(() => 
    debounce(async (term: string) => {
      if (term.length < 2) {
        setClients([]);
        return;
      }
      
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('salon_id', currentSalon.id)
        .or(`family_name.ilike.%${term}%,given_name.ilike.%${term}%,phone.ilike.%${term}%`)
        .limit(20);
        
      if (!error && data) {
        setClients(data);
      }
    }, 300),
    [currentSalon.id]
  );
  
  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="お客様検索（名前・電話番号）"
        value={searchTerm}
        onChangeText={(text) => {
          setSearchTerm(text);
          searchClients(text);
        }}
      />
      <FlatList
        data={clients}
        renderItem={({ item }) => (
          <ClientListItem 
            client={item}
            displayName={`${item.familyName} ${item.givenName}お客様`}
          />
        )}
      />
    </View>
  );
};
```

### Sprint 6: Polish & Production Prep (Week 9)

#### Goals
- Performance optimization
- Comprehensive error handling
- Complete Japanese localization
- Security audit
- Production deployment preparation

#### Key Tasks

1. **Performance Optimization**
```typescript
// Memoization and optimization
const ServiceGrid = React.memo(({ services, onSelect }) => {
  return (
    <FlatList
      data={services}
      renderItem={({ item }) => <ServiceCard service={item} onPress={onSelect} />}
      keyExtractor={(item) => item.id}
      numColumns={3}
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      windowSize={10}
    />
  );
});
```

2. **Error Boundaries**
```typescript
// components/ErrorBoundary.tsx
export class ErrorBoundary extends React.Component {
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    ErrorTracking.captureException(error, {
      extra: errorInfo,
      tags: {
        component: 'tablet_pos'
      }
    });
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.errorContainer}>
          <Text>申し訳ございません。エラーが発生しました。</Text>
          <Button onPress={this.resetError}>再読み込み</Button>
        </View>
      );
    }
    
    return this.props.children;
  }
}
```

---

## Part 3: Technical Implementation Guides

### Database Integration Best Practices

#### 1. Always Use Typed Queries
```typescript
// types/database.types.ts
export interface Database {
  public: {
    Tables: {
      clients: {
        Row: {
          id: string;
          salon_id: string;
          family_name: string;
          given_name: string;
          family_name_kana: string;
          given_name_kana: string;
          phone: string;
          email: string | null;
          created_at: string;
        };
        Insert: Omit<Row, 'id' | 'created_at'>;
        Update: Partial<Insert>;
      };
    };
  };
}

// Use with Supabase client
const supabase = createClient<Database>(url, key);
```

#### 2. Implement Row Level Security
```sql
-- Enable RLS on all tables
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- Create policy for salon isolation
CREATE POLICY "Clients are isolated by salon" ON clients
  FOR ALL USING (salon_id = auth.jwt() ->> 'salon_id');
```

#### 3. Handle Real-time Updates
```typescript
const useRealtimeAppointments = (salonId: string) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  
  useEffect(() => {
    // Initial load
    loadAppointments();
    
    // Subscribe to changes
    const subscription = supabase
      .from(`appointments:salon_id=eq.${salonId}`)
      .on('INSERT', handleInsert)
      .on('UPDATE', handleUpdate)
      .on('DELETE', handleDelete)
      .subscribe();
      
    return () => {
      subscription.unsubscribe();
    };
  }, [salonId]);
  
  return appointments;
};
```

### State Management Architecture

#### Simple Zustand Store Structure
```typescript
// stores/appStore.ts
interface AppStore {
  // Auth state
  currentSalon: Salon | null;
  currentStaff: Staff | null;
  
  // UI state
  isLoading: boolean;
  error: string | null;
  
  // Cart state
  cartItems: CartItem[];
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  addToCart: (item: CartItem) => void;
  clearCart: () => void;
}

export const useAppStore = create<AppStore>((set, get) => ({
  // Implementation
}));
```

### Testing Strategy

#### 1. Component Testing
```typescript
// __tests__/components/POSScreen.test.tsx
import { render, fireEvent, waitFor } from '@testing-library/react-native';

describe('POSScreen', () => {
  it('should add items to cart', async () => {
    const { getByText, getByTestId } = render(<POSScreen />);
    
    // Select service
    fireEvent.press(getByText('カット'));
    
    // Verify cart updated
    await waitFor(() => {
      expect(getByTestId('cart-total')).toHaveTextContent('¥3,300');
    });
  });
});
```

#### 2. Integration Testing
```typescript
// __tests__/integration/appointment-booking.test.tsx
describe('Appointment Booking Flow', () => {
  it('should complete full booking process', async () => {
    // Login
    await loginAsStaff(testStaff);
    
    // Navigate to appointments
    await navigateToAppointments();
    
    // Create appointment
    const appointment = await createAppointment({
      clientId: testClient.id,
      serviceId: testService.id,
      staffId: testStaff.id,
      startTime: tomorrow10am,
    });
    
    // Verify in database
    const { data } = await supabase
      .from('appointments')
      .select('*')
      .eq('id', appointment.id)
      .single();
      
    expect(data).toBeDefined();
    expect(data.status).toBe('confirmed');
  });
});
```

---

## Part 4: Critical Decision Points and Architecture Choices

### 1. React Native Configuration

**Decision: Bare Workflow vs Expo**
- **Recommendation**: Bare workflow for production
- **Reason**: Better control over native modules, smaller bundle size
- **Trade-off**: More complex setup, but necessary for production features

### 2. State Management

**Decision: Context API vs Zustand vs Redux**
- **Recommendation**: Zustand
- **Reason**: Simple API, TypeScript support, minimal boilerplate
- **Implementation**:
```typescript
// Single store, clear actions
const useStore = create<Store>((set) => ({
  // State and actions
}));
```

### 3. Navigation Architecture

**Decision: Navigation Library**
- **Recommendation**: React Navigation v6 with drawer navigator
- **Reason**: Tablet-optimized, permanent drawer support
- **Configuration**: Always-visible drawer for tablets

### 4. Component Library

**Decision: UI Framework**
- **Recommendation**: React Native Paper
- **Reason**: Material Design, Japanese-friendly, good tablet support
- **Customization**: Custom theme for Japanese market

### 5. Offline Strategy

**Decision: Offline-First Architecture**
- **Recommendation**: React Query + AsyncStorage
- **Implementation**:
```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      cacheTime: 1000 * 60 * 60 * 24, // 24 hours
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 3,
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  },
});
```

### 6. Testing Strategy

**Decision: Testing Framework**
- **Recommendation**: Jest + React Native Testing Library
- **Coverage Target**: 80% minimum
- **Focus Areas**: Business logic, user flows, error cases

### 7. Build Configuration

**Decision: Build System**
- **Recommendation**: 
  - iOS: Xcode with proper provisioning
  - Android: Gradle with release configuration
- **Environment Management**: react-native-config

### 8. Performance Targets

**Decision: Performance Benchmarks**
- App launch: < 2 seconds
- Screen transitions: < 300ms
- Data loading: < 500ms
- Memory usage: < 200MB
- Battery drain: < 5% per hour

---

## Part 5: Quick Reference Checklists and Anti-Pattern Guide

### Pre-Sprint Checklist
- [ ] Environment variables configured
- [ ] Supabase connection verified
- [ ] TypeScript strict mode enabled
- [ ] ESLint rules configured
- [ ] Git hooks set up
- [ ] Test framework ready
- [ ] Device/simulator prepared

### Daily Development Checklist
- [ ] Write tests FIRST (TDD)
- [ ] Check for お客様 terminology
- [ ] Verify tenant isolation
- [ ] Use TypeScript strictly (no `any`)
- [ ] Handle errors properly
- [ ] Consider offline scenario
- [ ] Test on actual iPad

### Sprint Completion Checklist
- [ ] All tests passing (80%+ coverage)
- [ ] No TypeScript errors
- [ ] No ESLint warnings
- [ ] Japanese text reviewed
- [ ] Performance benchmarks met
- [ ] Security audit passed
- [ ] Documentation updated

### 🚫 Anti-Pattern Warning Signs

#### Code Smells to Avoid
1. **Marvel naming anywhere** → Use professional names
2. **Demo mode flags** → Use environment variables
3. **Hardcoded values** → Use constants/config
4. **Missing error handling** → Always handle errors
5. **No tests** → Write tests first
6. **Complex abstractions** → Keep it simple
7. **Ignored TypeScript errors** → Fix them properly
8. **English in UI** → Japanese only for customers

#### Architecture Red Flags
1. **Multiple state management systems** → Use one
2. **Circular dependencies** → Refactor immediately
3. **God components** → Break into smaller pieces
4. **Prop drilling** → Use context/store
5. **Inline styles everywhere** → Use StyleSheet
6. **No error boundaries** → Add them
7. **Missing loading states** → Always show feedback
8. **No offline handling** → Plan for offline

### Performance Optimization Checklist

#### Must-Have Optimizations
- [ ] FlatList with proper props
- [ ] Image optimization (lazy loading)
- [ ] Memoization for expensive calculations
- [ ] Debounced search inputs
- [ ] Virtual scrolling for long lists
- [ ] Proper key extractors
- [ ] Remove console.logs in production

#### Code Example: Optimized List
```typescript
<FlatList
  data={appointments}
  renderItem={renderAppointment}
  keyExtractor={(item) => item.id}
  removeClippedSubviews={true}
  maxToRenderPerBatch={10}
  updateCellsBatchingPeriod={50}
  initialNumToRender={10}
  windowSize={10}
  getItemLayout={(data, index) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
  })}
/>
```

### Security Checklist

#### Mandatory Security Measures
- [ ] RLS policies on all tables
- [ ] JWT validation
- [ ] Input sanitization
- [ ] Secure storage for tokens
- [ ] HTTPS only
- [ ] No sensitive data in logs
- [ ] Proper session timeout
- [ ] Multi-tenant isolation verified

### Japanese Localization Checklist

#### Cultural Compliance
- [ ] お客様 used for all customer references
- [ ] Proper keigo in error messages
- [ ] Date format: YYYY年MM月DD日
- [ ] Time format: 24-hour (15:00)
- [ ] Currency: ¥ with comma separators
- [ ] Phone format: XXX-XXXX-XXXX
- [ ] Name order: Family name first

### Final Production Checklist

#### Before Going Live
- [ ] All tests passing
- [ ] Security audit completed
- [ ] Performance benchmarks met
- [ ] Error tracking configured
- [ ] Analytics implemented
- [ ] Offline mode tested
- [ ] Multi-tenant isolation verified
- [ ] Japanese text reviewed by native speaker
- [ ] iPad Pro/Air/Mini tested
- [ ] Memory leaks checked
- [ ] Bundle size optimized
- [ ] Environment variables secured
- [ ] API rate limiting configured
- [ ] Backup strategy implemented
- [ ] Monitoring alerts set up

---

## Conclusion

Building a production-ready tablet POS app requires discipline, simplicity, and a focus on real-world usage. By following this guide and avoiding the anti-patterns identified in the current implementation, you can build a maintainable, performant, and user-friendly POS system in 9 weeks.

**Remember**: 
- Simple is better than complex
- Test everything
- Build for production from day one
- Respect Japanese cultural requirements
- Optimize for tablet constraints

Good luck with your rebuild! 🚀