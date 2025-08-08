# Flutter-Supabase Integration Guide (FSIG)
## Real-time Sync & Data Management

**Version**: 1.0
**Date**: January 2025
**Stack**: Flutter + Supabase + Drift
**Focus**: Real-time updates, multi-tablet sync

---

## 1. Supabase Configuration

### Initial Setup
```dart
// lib/main.dart
import 'package:supabase_flutter/supabase_flutter.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Initialize Supabase
  await Supabase.initialize(
    url: const String.fromEnvironment('SUPABASE_URL'),
    anonKey: const String.fromEnvironment('SUPABASE_ANON_KEY'),
    authOptions: const FlutterAuthClientOptions(
      authFlowType: AuthFlowType.pkce,
      autoRefreshToken: true,
    ),
    realtimeClientOptions: const RealtimeClientOptions(
      logLevel: RealtimeLogLevel.info,
      eventsPerSecond: 10,
    ),
    storageOptions: const StorageClientOptions(
      retryAttempts: 3,
    ),
  );
  
  runApp(
    ProviderScope(
      child: SalonXApp(),
    ),
  );
}

// Global Supabase client provider
@riverpod
SupabaseClient supabaseClient(SupabaseClientRef ref) {
  return Supabase.instance.client;
}
```

### Authentication Setup
```dart
// lib/features/auth/data/auth_repository.dart
@riverpod
class AuthRepository extends _$AuthRepository {
  late final SupabaseClient _supabase;
  
  @override
  FutureOr<AuthState> build() async {
    _supabase = ref.watch(supabaseClientProvider);
    
    // Listen to auth state changes
    _supabase.auth.onAuthStateChange.listen((data) {
      final session = data.session;
      if (session != null) {
        ref.invalidateSelf();
      }
    });
    
    // Check current session
    final session = _supabase.auth.currentSession;
    if (session != null) {
      final user = await _getUserDetails(session.user.id);
      return AuthState.authenticated(user);
    }
    
    return const AuthState.unauthenticated();
  }
  
  Future<void> signIn({
    required String email,
    required String password,
  }) async {
    state = const AsyncLoading();
    
    state = await AsyncValue.guard(() async {
      final response = await _supabase.auth.signInWithPassword(
        email: email,
        password: password,
      );
      
      if (response.session == null) {
        throw AuthException('ログインに失敗しました');
      }
      
      // Get user details including salon info
      final user = await _getUserDetails(response.user!.id);
      
      // Store session for persistent login
      await _storeSession(response.session!);
      
      return AuthState.authenticated(user);
    });
  }
  
  Future<User> _getUserDetails(String userId) async {
    final response = await _supabase
      .from('users')
      .select('''
        *,
        salon:salons!inner(*)
      ''')
      .eq('id', userId)
      .single();
    
    return User.fromJson(response);
  }
  
  Future<void> _storeSession(Session session) async {
    // Store in secure storage for persistent login
    const storage = FlutterSecureStorage();
    await storage.write(
      key: 'supabase_session',
      value: jsonEncode(session.toJson()),
    );
  }
}
```

---

## 2. Real-time Subscriptions

### Real-time Manager
```dart
// lib/infrastructure/supabase/realtime_manager.dart
@riverpod
class RealtimeManager extends _$RealtimeManager {
  final Map<String, RealtimeChannel> _channels = {};
  late final SupabaseClient _supabase;
  
  @override
  void build() {
    _supabase = ref.watch(supabaseClientProvider);
    
    // Cleanup on dispose
    ref.onDispose(() {
      for (final channel in _channels.values) {
        _supabase.removeChannel(channel);
      }
    });
  }
  
  // Subscribe to appointments table
  void subscribeToAppointments(String salonId) {
    final channelName = 'appointments:$salonId';
    
    if (_channels.containsKey(channelName)) return;
    
    final channel = _supabase
      .channel(channelName)
      .onPostgresChanges(
        event: PostgresChangeEvent.all,
        schema: 'public',
        table: 'appointments',
        filter: PostgresChangeFilter(
          type: PostgresChangeFilterType.eq,
          column: 'salon_id',
          value: salonId,
        ),
        callback: (payload) {
          _handleAppointmentChange(payload);
        },
      )
      .subscribe();
    
    _channels[channelName] = channel;
  }
  
  // Subscribe to inventory changes
  void subscribeToInventory(String salonId) {
    final channelName = 'inventory:$salonId';
    
    if (_channels.containsKey(channelName)) return;
    
    final channel = _supabase
      .channel(channelName)
      .onPostgresChanges(
        event: PostgresChangeEvent.all,
        schema: 'public',
        table: 'inventory',
        filter: PostgresChangeFilter(
          type: PostgresChangeFilterType.eq,
          column: 'salon_id',
          value: salonId,
        ),
        callback: (payload) {
          _handleInventoryChange(payload);
        },
      )
      .subscribe();
    
    _channels[channelName] = channel;
  }
  
  // Broadcast presence for staff status
  void broadcastStaffPresence({
    required String staffId,
    required String staffName,
    required StaffStatus status,
  }) {
    final channel = _supabase.channel('staff:presence')
      ..subscribe((status, error) {
        if (status == RealtimeSubscribeStatus.subscribed) {
          channel.track({
            'staff_id': staffId,
            'staff_name': staffName,
            'status': status.name,
            'updated_at': DateTime.now().toIso8601String(),
          });
        }
      })
      ..onPresenceSync(() {
        final state = channel.presenceState();
        _updateStaffPresence(state);
      })
      ..onPresenceJoin((payload) {
        _notifyStaffJoined(payload);
      })
      ..onPresenceLeave((payload) {
        _notifyStaffLeft(payload);
      });
    
    _channels['staff:presence'] = channel;
  }
  
  void _handleAppointmentChange(PostgresChangePayload payload) {
    switch (payload.eventType) {
      case PostgresChangeEvent.insert:
        ref.read(appointmentNotifierProvider.notifier)
          .addAppointment(Appointment.fromJson(payload.newRecord));
        _showNotification('新しい予約', '新しい予約が追加されました');
        break;
        
      case PostgresChangeEvent.update:
        ref.read(appointmentNotifierProvider.notifier)
          .updateAppointment(Appointment.fromJson(payload.newRecord));
        break;
        
      case PostgresChangeEvent.delete:
        ref.read(appointmentNotifierProvider.notifier)
          .removeAppointment(payload.oldRecord['id']);
        break;
    }
  }
  
  void _handleInventoryChange(PostgresChangePayload payload) {
    // Update local inventory state
    ref.read(inventoryNotifierProvider.notifier).refresh();
    
    // Check for low stock alerts
    if (payload.eventType == PostgresChangeEvent.update) {
      final quantity = payload.newRecord['quantity'] as int;
      final minStock = payload.newRecord['min_stock'] as int;
      
      if (quantity <= minStock) {
        _showNotification(
          '在庫アラート',
          '${payload.newRecord['name']}の在庫が少なくなっています',
        );
      }
    }
  }
  
  void _showNotification(String title, String body) {
    // Show in-app notification using overlay
    final context = navigatorKey.currentContext;
    if (context != null) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                title,
                style: const TextStyle(fontWeight: FontWeight.bold),
              ),
              Text(body),
            ],
          ),
          backgroundColor: AppColors.info,
          behavior: SnackBarBehavior.floating,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(8),
          ),
        ),
      );
    }
  }
}
```

---

## 3. Data Repositories with Real-time

### Appointment Repository
```dart
// lib/features/calendar/data/appointment_repository.dart
@riverpod
class AppointmentRepository extends _$AppointmentRepository {
  late final SupabaseClient _supabase;
  late final AppDatabase _localDb;
  
  @override
  FutureOr<List<Appointment>> build(DateTime date) async {
    _supabase = ref.watch(supabaseClientProvider);
    _localDb = ref.watch(driftDatabaseProvider);
    
    // Subscribe to real-time changes
    final user = await ref.watch(currentUserProvider.future);
    ref.read(realtimeManagerProvider.notifier)
      .subscribeToAppointments(user.salonId);
    
    // Fetch appointments for the date
    return _fetchAppointments(date);
  }
  
  Future<List<Appointment>> _fetchAppointments(DateTime date) async {
    try {
      final startOfDay = DateTime(date.year, date.month, date.day);
      final endOfDay = startOfDay.add(const Duration(days: 1));
      
      final response = await _supabase
        .from('appointments')
        .select('''
          *,
          client:clients(*),
          staff:users(*),
          services:appointment_services(
            service:services(*)
          )
        ''')
        .gte('start_time', startOfDay.toIso8601String())
        .lt('start_time', endOfDay.toIso8601String())
        .order('start_time');
      
      final appointments = (response as List)
        .map((json) => Appointment.fromJson(json))
        .toList();
      
      // Cache locally
      await _cacheAppointments(appointments);
      
      return appointments;
    } catch (e) {
      // Fallback to local cache
      return _getLocalAppointments(date);
    }
  }
  
  Future<void> createAppointment({
    required String clientId,
    required String staffId,
    required List<String> serviceIds,
    required DateTime startTime,
    required DateTime endTime,
  }) async {
    state = const AsyncLoading();
    
    state = await AsyncValue.guard(() async {
      // Create appointment
      final appointment = await _supabase
        .from('appointments')
        .insert({
          'client_id': clientId,
          'staff_id': staffId,
          'start_time': startTime.toIso8601String(),
          'end_time': endTime.toIso8601String(),
          'status': 'confirmed',
          'salon_id': ref.read(currentUserProvider).value!.salonId,
        })
        .select()
        .single();
      
      // Create appointment_services relations
      await _supabase.from('appointment_services').insert(
        serviceIds.map((serviceId) => {
          'appointment_id': appointment['id'],
          'service_id': serviceId,
        }).toList(),
      );
      
      // Real-time will automatically update other tablets
      return build(startTime);
    });
  }
  
  Future<void> updateAppointmentStatus({
    required String appointmentId,
    required AppointmentStatus status,
  }) async {
    await _supabase
      .from('appointments')
      .update({'status': status.name})
      .eq('id', appointmentId);
    
    // Real-time will propagate the change
  }
  
  Future<void> _cacheAppointments(List<Appointment> appointments) async {
    // Store in local database for offline access
    await _localDb.transaction(() async {
      for (final appointment in appointments) {
        await _localDb.appointmentDao.insertOrUpdate(
          appointment.toCompanion(),
        );
      }
    });
  }
  
  Future<List<Appointment>> _getLocalAppointments(DateTime date) async {
    return _localDb.appointmentDao.getAppointmentsByDate(date);
  }
}
```

---

## 4. Client Management with Photos

### Client Repository with Storage
```dart
// lib/features/clients/data/client_repository.dart
@riverpod
class ClientRepository extends _$ClientRepository {
  late final SupabaseClient _supabase;
  
  @override
  FutureOr<List<Client>> build() async {
    _supabase = ref.watch(supabaseClientProvider);
    return _fetchClients();
  }
  
  Future<List<Client>> _fetchClients() async {
    final user = await ref.watch(currentUserProvider.future);
    
    final response = await _supabase
      .from('clients')
      .select('''
        *,
        photos:client_photos(*),
        notes:client_notes(*)
      ''')
      .eq('salon_id', user.salonId)
      .order('created_at', ascending: false);
    
    return (response as List)
      .map((json) => Client.fromJson(json))
      .toList();
  }
  
  Future<Client> createClient({
    required String name,
    required String nameKana,
    required String? phone,
    required String? email,
    File? photo,
  }) async {
    final user = await ref.watch(currentUserProvider.future);
    
    // Create client record
    final client = await _supabase
      .from('clients')
      .insert({
        'name': name,
        'name_kana': nameKana,
        'phone': phone,
        'email': email,
        'salon_id': user.salonId,
      })
      .select()
      .single();
    
    // Upload photo if provided
    if (photo != null) {
      await uploadClientPhoto(
        clientId: client['id'],
        photo: photo,
      );
    }
    
    // Refresh list
    ref.invalidateSelf();
    
    return Client.fromJson(client);
  }
  
  Future<String> uploadClientPhoto({
    required String clientId,
    required File photo,
  }) async {
    // Generate unique filename
    final timestamp = DateTime.now().millisecondsSinceEpoch;
    final fileName = 'clients/$clientId/photo_$timestamp.jpg';
    
    // Compress image before upload
    final compressedPhoto = await _compressImage(photo);
    
    // Upload to Supabase Storage
    final response = await _supabase.storage
      .from('client-photos')
      .uploadBinary(
        fileName,
        compressedPhoto,
        fileOptions: const FileOptions(
          contentType: 'image/jpeg',
          upsert: false,
        ),
      );
    
    // Get public URL
    final publicUrl = _supabase.storage
      .from('client-photos')
      .getPublicUrl(fileName);
    
    // Save photo record
    await _supabase.from('client_photos').insert({
      'client_id': clientId,
      'url': publicUrl,
      'type': 'before_after',
      'created_at': DateTime.now().toIso8601String(),
    });
    
    return publicUrl;
  }
  
  Future<Uint8List> _compressImage(File photo) async {
    // Compress image to max 1MB
    final bytes = await photo.readAsBytes();
    final image = img.decodeImage(bytes);
    
    if (image == null) throw Exception('画像の処理に失敗しました');
    
    // Resize if too large
    const maxWidth = 1024;
    if (image.width > maxWidth) {
      final resized = img.copyResize(
        image,
        width: maxWidth,
      );
      return Uint8List.fromList(
        img.encodeJpg(resized, quality: 85),
      );
    }
    
    return Uint8List.fromList(
      img.encodeJpg(image, quality: 85),
    );
  }
  
  Future<void> addClientNote({
    required String clientId,
    required String note,
    required NoteType type,
  }) async {
    final user = await ref.watch(currentUserProvider.future);
    
    await _supabase.from('client_notes').insert({
      'client_id': clientId,
      'note': note,
      'type': type.name,
      'created_by': user.id,
      'created_at': DateTime.now().toIso8601String(),
    });
    
    // Refresh client details
    ref.invalidateSelf();
  }
}
```

---

## 5. Inventory with Real-time Stock Updates

### Inventory Repository
```dart
// lib/features/inventory/data/inventory_repository.dart
@riverpod
class InventoryRepository extends _$InventoryRepository {
  late final SupabaseClient _supabase;
  
  @override
  FutureOr<List<Product>> build() async {
    _supabase = ref.watch(supabaseClientProvider);
    
    // Subscribe to inventory changes
    final user = await ref.watch(currentUserProvider.future);
    ref.read(realtimeManagerProvider.notifier)
      .subscribeToInventory(user.salonId);
    
    return _fetchProducts();
  }
  
  Future<List<Product>> _fetchProducts() async {
    final user = await ref.watch(currentUserProvider.future);
    
    final response = await _supabase
      .from('products')
      .select('''
        *,
        inventory:inventories(*)
      ''')
      .eq('salon_id', user.salonId)
      .order('name');
    
    return (response as List)
      .map((json) => Product.fromJson(json))
      .toList();
  }
  
  Future<void> updateStock({
    required String productId,
    required int quantityChange,
    required StockMovementType type,
    required String? reason,
  }) async {
    // Use database function for atomic update
    await _supabase.rpc(
      'update_inventory_stock',
      params: {
        'p_product_id': productId,
        'p_quantity_change': quantityChange,
        'p_movement_type': type.name,
        'p_reason': reason,
      },
    );
    
    // Real-time will notify all tablets
  }
  
  Future<void> performStockTake({
    required Map<String, int> actualQuantities,
  }) async {
    final user = await ref.watch(currentUserProvider.future);
    
    // Start transaction
    await _supabase.rpc(
      'perform_stock_take',
      params: {
        'p_salon_id': user.salonId,
        'p_stock_data': jsonEncode(actualQuantities),
        'p_performed_by': user.id,
      },
    );
    
    // Refresh inventory
    ref.invalidateSelf();
  }
  
  Stream<List<Product>> watchLowStock() {
    final user = ref.read(currentUserProvider).value!;
    
    return _supabase
      .from('products')
      .stream(primaryKey: ['id'])
      .eq('salon_id', user.salonId)
      .map((data) {
        return data
          .where((p) => p['inventory']['quantity'] <= p['inventory']['min_stock'])
          .map((json) => Product.fromJson(json))
          .toList();
      });
  }
}
```

---

## 6. POS Integration with Real-time

### Transaction Repository
```dart
// lib/features/pos/data/transaction_repository.dart
@riverpod
class TransactionRepository extends _$TransactionRepository {
  late final SupabaseClient _supabase;
  
  @override
  FutureOr<void> build() async {
    _supabase = ref.watch(supabaseClientProvider);
  }
  
  Future<Transaction> createTransaction({
    required String? clientId,
    required List<TransactionItem> items,
    required PaymentMethod paymentMethod,
    required int totalAmount,
    required int receivedAmount,
  }) async {
    final user = await ref.watch(currentUserProvider.future);
    
    // Start database transaction
    final transactionId = const Uuid().v4();
    
    try {
      // Create transaction record
      await _supabase.from('transactions').insert({
        'id': transactionId,
        'salon_id': user.salonId,
        'client_id': clientId,
        'staff_id': user.id,
        'total_amount': totalAmount,
        'tax_amount': (totalAmount * 0.1).round(),
        'payment_method': paymentMethod.name,
        'received_amount': receivedAmount,
        'change_amount': receivedAmount - totalAmount,
        'status': 'completed',
      });
      
      // Create transaction items
      await _supabase.from('transaction_items').insert(
        items.map((item) => {
          'transaction_id': transactionId,
          'type': item.type.name, // 'service' or 'product'
          'item_id': item.itemId,
          'name': item.name,
          'quantity': item.quantity,
          'unit_price': item.unitPrice,
          'total_price': item.totalPrice,
        }).toList(),
      );
      
      // Update inventory for products
      for (final item in items.where((i) => i.type == ItemType.product)) {
        await _supabase.rpc(
          'decrease_inventory',
          params: {
            'p_product_id': item.itemId,
            'p_quantity': item.quantity,
          },
        );
      }
      
      // Get complete transaction
      final transaction = await _supabase
        .from('transactions')
        .select('*, items:transaction_items(*)')
        .eq('id', transactionId)
        .single();
      
      return Transaction.fromJson(transaction);
    } catch (e) {
      // Rollback on error
      await _supabase
        .from('transactions')
        .delete()
        .eq('id', transactionId);
      
      throw TransactionException('取引の処理に失敗しました: $e');
    }
  }
  
  Future<DailySummary> getDailySummary(DateTime date) async {
    final user = await ref.watch(currentUserProvider.future);
    final startOfDay = DateTime(date.year, date.month, date.day);
    final endOfDay = startOfDay.add(const Duration(days: 1));
    
    final response = await _supabase
      .from('transactions')
      .select('total_amount, payment_method')
      .eq('salon_id', user.salonId)
      .gte('created_at', startOfDay.toIso8601String())
      .lt('created_at', endOfDay.toIso8601String());
    
    int totalSales = 0;
    int cashSales = 0;
    int cardSales = 0;
    int transactionCount = (response as List).length;
    
    for (final transaction in response) {
      totalSales += transaction['total_amount'] as int;
      if (transaction['payment_method'] == 'cash') {
        cashSales += transaction['total_amount'] as int;
      } else {
        cardSales += transaction['total_amount'] as int;
      }
    }
    
    return DailySummary(
      date: date,
      totalSales: totalSales,
      cashSales: cashSales,
      cardSales: cardSales,
      transactionCount: transactionCount,
      averageTransaction: transactionCount > 0 
        ? (totalSales / transactionCount).round()
        : 0,
    );
  }
}
```

---

## 7. Database Schema (Supabase)

### SQL Schema Definition
```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Salons table
CREATE TABLE salons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  address TEXT,
  postal_code TEXT,
  business_hours JSONB,
  settings JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Users table (extends Supabase auth.users)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  salon_id UUID REFERENCES salons(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_kana TEXT,
  email TEXT UNIQUE NOT NULL,
  role TEXT CHECK (role IN ('owner', 'manager', 'staff')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Clients table
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID REFERENCES salons(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_kana TEXT,
  phone TEXT,
  email TEXT,
  birthday DATE,
  gender TEXT,
  notes TEXT,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Services table
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID REFERENCES salons(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  duration INTEGER NOT NULL, -- in minutes
  price INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Appointments table
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID REFERENCES salons(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id),
  staff_id UUID REFERENCES users(id),
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'confirmed',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Products table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID REFERENCES salons(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  barcode TEXT,
  category TEXT,
  price INTEGER NOT NULL,
  cost INTEGER,
  supplier TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inventory table
CREATE TABLE inventories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 0,
  min_stock INTEGER DEFAULT 0,
  max_stock INTEGER,
  last_restocked TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transactions table
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID REFERENCES salons(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id),
  staff_id UUID REFERENCES users(id),
  total_amount INTEGER NOT NULL,
  tax_amount INTEGER NOT NULL,
  discount_amount INTEGER DEFAULT 0,
  payment_method TEXT NOT NULL,
  received_amount INTEGER,
  change_amount INTEGER,
  status TEXT DEFAULT 'completed',
  receipt_number TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security Policies
ALTER TABLE salons ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventories ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies (multi-tenant isolation)
CREATE POLICY "Users can only see their salon's data" ON salons
  FOR ALL USING (id IN (
    SELECT salon_id FROM users WHERE id = auth.uid()
  ));

CREATE POLICY "Users can only see their salon's clients" ON clients
  FOR ALL USING (salon_id IN (
    SELECT salon_id FROM users WHERE id = auth.uid()
  ));

-- Similar policies for all tables...

-- Indexes for performance
CREATE INDEX idx_appointments_salon_date ON appointments(salon_id, start_time);
CREATE INDEX idx_clients_salon_name ON clients(salon_id, name);
CREATE INDEX idx_transactions_salon_date ON transactions(salon_id, created_at);
CREATE INDEX idx_products_barcode ON products(barcode);
```

---

## 8. Error Handling & Retry Logic

### Network Resilience
```dart
// lib/core/utils/network_retry.dart
class NetworkRetry {
  static Future<T> execute<T>({
    required Future<T> Function() operation,
    int maxAttempts = 3,
    Duration delay = const Duration(seconds: 1),
  }) async {
    int attempt = 0;
    
    while (attempt < maxAttempts) {
      try {
        return await operation();
      } catch (e) {
        attempt++;
        
        if (attempt >= maxAttempts) {
          throw NetworkException(
            'ネットワークエラー: $attempt回の試行後も接続できませんでした',
          );
        }
        
        // Exponential backoff
        await Future.delayed(delay * attempt);
      }
    }
    
    throw NetworkException('予期しないエラーが発生しました');
  }
}

// Usage in repository
Future<List<Appointment>> fetchAppointments() async {
  return NetworkRetry.execute(
    operation: () => _supabase.from('appointments').select(),
    maxAttempts: 3,
    delay: const Duration(seconds: 2),
  );
}
```

---

## Implementation Priority

1. **Week 1**: Auth & real-time setup
2. **Week 2**: Core CRUD with real-time sync
3. **Week 3**: Storage integration, complex queries
4. **Week 4**: Performance optimization, error handling