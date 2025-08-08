// SalonX POS - Staff Capacity Provider
// State management for staff utilization and availability

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../domain/auth/entities/secure_user.dart';
import '../../auth/providers/auth_provider.dart';
import '../widgets/staff_capacity_widget.dart';
import '../../../infrastructure/performance/performance_monitor.dart';

// Staff capacity repository interface
abstract class StaffCapacityRepository {
  Future<List<StaffCapacityInfo>> getStaffCapacity(String salonId);
  Future<List<StaffCapacityInfo>> getStaffCapacityForDate(String salonId, DateTime date);
  Stream<List<StaffCapacityInfo>> watchStaffCapacity(String salonId);
  Future<StaffCapacityInfo> getStaffById(String salonId, String staffId);
  Future<void> updateStaffAvailability(String salonId, String staffId, bool isAvailable);
}

// Mock implementation for development/demo
class MockStaffCapacityRepository implements StaffCapacityRepository {
  @override
  Future<List<StaffCapacityInfo>> getStaffCapacity(String salonId) async {
    final timer = PerformanceMonitor().startTimer('staff_capacity_fetch');
    
    try {
      // Simulate API delay
      await Future.delayed(const Duration(milliseconds: 400));
      
      final now = DateTime.now();
      
      // Mock staff capacity data matching the UI mockup
      return [
        StaffCapacityInfo(
          id: 'staff_1',
          name: '田中 美容',
          usedSlots: 7,
          totalSlots: 8,
          currentServices: ['カット&カラー', 'カウンセリング'],
          isAvailable: false,
          nextAvailable: now.add(const Duration(hours: 1, minutes: 30)),
        ),
        StaffCapacityInfo(
          id: 'staff_2',
          name: '鈴木 良子',
          usedSlots: 6,
          totalSlots: 8,
          currentServices: ['ヘアセット'],
          isAvailable: false,
          nextAvailable: now.add(const Duration(minutes: 45)),
        ),
        StaffCapacityInfo(
          id: 'staff_3',
          name: '佐藤 健一',
          usedSlots: 4,
          totalSlots: 8,
          currentServices: [],
          isAvailable: true,
          nextAvailable: null,
        ),
        StaffCapacityInfo(
          id: 'staff_4',
          name: '山田 麻衣',
          usedSlots: 3,
          totalSlots: 6,
          currentServices: ['トリートメント'],
          isAvailable: false,
          nextAvailable: now.add(const Duration(minutes: 20)),
        ),
        StaffCapacityInfo(
          id: 'staff_5',
          name: '高橋 由紀',
          usedSlots: 5,
          totalSlots: 8,
          currentServices: ['パーマ'],
          isAvailable: false,
          nextAvailable: now.add(const Duration(hours: 2)),
        ),
      ];
    } finally {
      timer.stop();
    }
  }

  @override
  Future<List<StaffCapacityInfo>> getStaffCapacityForDate(String salonId, DateTime date) async {
    final timer = PerformanceMonitor().startTimer('staff_capacity_date_fetch');
    
    try {
      await Future.delayed(const Duration(milliseconds: 200));
      
      // Mock historical staff capacity data
      return [
        StaffCapacityInfo(
          id: 'staff_1',
          name: '田中 美容',
          usedSlots: 8,
          totalSlots: 8,
          currentServices: [],
          isAvailable: false,
          nextAvailable: null,
        ),
        StaffCapacityInfo(
          id: 'staff_2',
          name: '鈴木 良子',
          usedSlots: 7,
          totalSlots: 8,
          currentServices: [],
          isAvailable: false,
          nextAvailable: null,
        ),
      ];
    } finally {
      timer.stop();
    }
  }

  @override
  Stream<List<StaffCapacityInfo>> watchStaffCapacity(String salonId) async* {
    while (true) {
      yield await getStaffCapacity(salonId);
      await Future.delayed(const Duration(minutes: 3)); // Refresh every 3 minutes
    }
  }

  @override
  Future<StaffCapacityInfo> getStaffById(String salonId, String staffId) async {
    final staffList = await getStaffCapacity(salonId);
    final staff = staffList.firstWhere(
      (staff) => staff.id == staffId,
      orElse: () => throw Exception('Staff member not found'),
    );
    return staff;
  }

  @override
  Future<void> updateStaffAvailability(String salonId, String staffId, bool isAvailable) async {
    final timer = PerformanceMonitor().startTimer('staff_availability_update');
    
    try {
      await Future.delayed(const Duration(milliseconds: 100));
      // Mock availability update - would update Supabase in real implementation
      print('Updated staff $staffId availability to $isAvailable');
    } finally {
      timer.stop();
    }
  }
}

// Repository provider
final staffCapacityRepositoryProvider = Provider<StaffCapacityRepository>((ref) {
  return MockStaffCapacityRepository();
});

// Staff capacity provider
final staffCapacityProvider = FutureProvider.autoDispose<List<StaffCapacityInfo>>((ref) async {
  final repository = ref.watch(staffCapacityRepositoryProvider);
  final authState = ref.watch(authStateProvider);
  
  return authState.when(
    data: (user) async {
      if (user?.salonId == null) {
        throw Exception('No salon context available');
      }
      return await repository.getStaffCapacity(user!.salonId);
    },
    loading: () => throw Exception('Authentication loading'),
    error: (error, stack) => throw Exception('Authentication error: $error'),
  );
});

// Real-time staff capacity stream provider
final staffCapacityStreamProvider = StreamProvider.autoDispose<List<StaffCapacityInfo>>((ref) {
  final repository = ref.watch(staffCapacityRepositoryProvider);
  final authState = ref.watch(authStateProvider);
  
  return authState.when(
    data: (user) {
      if (user?.salonId == null) {
        return Stream.error('No salon context available');
      }
      return repository.watchStaffCapacity(user.salonId);
    },
    loading: () => Stream.error('Authentication loading'),
    error: (error, stack) => Stream.error('Authentication error: $error'),
  );
});

// Available staff provider
final availableStaffProvider = Provider.autoDispose<AsyncValue<List<StaffCapacityInfo>>>((ref) {
  final staffCapacityAsync = ref.watch(staffCapacityProvider);
  
  return staffCapacityAsync.whenData((staffList) {
    return staffList.where((staff) => staff.isAvailable).toList()
      ..sort((a, b) => a.name.compareTo(b.name));
  });
});

// Busy staff provider
final busyStaffProvider = Provider.autoDispose<AsyncValue<List<StaffCapacityInfo>>>((ref) {
  final staffCapacityAsync = ref.watch(staffCapacityProvider);
  
  return staffCapacityAsync.whenData((staffList) {
    return staffList.where((staff) => !staff.isAvailable).toList()
      ..sort((a, b) => (a.nextAvailable?.compareTo(b.nextAvailable ?? DateTime.now()) ?? 0));
  });
});

// High utilization staff provider (>= 80%)
final highUtilizationStaffProvider = Provider.autoDispose<AsyncValue<List<StaffCapacityInfo>>>((ref) {
  final staffCapacityAsync = ref.watch(staffCapacityProvider);
  
  return staffCapacityAsync.whenData((staffList) {
    return staffList.where((staff) => staff.utilizationPercentage >= 0.8).toList()
      ..sort((a, b) => b.utilizationPercentage.compareTo(a.utilizationPercentage));
  });
});

// Staff capacity statistics provider
final staffCapacityStatsProvider = Provider.autoDispose<AsyncValue<StaffCapacityStats>>((ref) {
  final staffCapacityAsync = ref.watch(staffCapacityProvider);
  
  return staffCapacityAsync.whenData((staffList) {
    final totalStaff = staffList.length;
    final availableStaff = staffList.where((s) => s.isAvailable).length;
    final busyStaff = totalStaff - availableStaff;
    
    final totalSlots = staffList.fold<int>(0, (sum, staff) => sum + staff.totalSlots);
    final usedSlots = staffList.fold<int>(0, (sum, staff) => sum + staff.usedSlots);
    
    final averageUtilization = staffList.isEmpty 
        ? 0.0 
        : staffList.map((s) => s.utilizationPercentage).reduce((a, b) => a + b) / totalStaff;
    
    final highUtilizationStaff = staffList.where((s) => s.utilizationPercentage >= 0.8).length;
    
    return StaffCapacityStats(
      totalStaff: totalStaff,
      availableStaff: availableStaff,
      busyStaff: busyStaff,
      totalSlots: totalSlots,
      usedSlots: usedSlots,
      averageUtilization: averageUtilization,
      highUtilizationStaff: highUtilizationStaff,
    );
  });
});

// Staff capacity statistics data model
class StaffCapacityStats {
  final int totalStaff;
  final int availableStaff;
  final int busyStaff;
  final int totalSlots;
  final int usedSlots;
  final double averageUtilization;
  final int highUtilizationStaff;

  const StaffCapacityStats({
    required this.totalStaff,
    required this.availableStaff,
    required this.busyStaff,
    required this.totalSlots,
    required this.usedSlots,
    required this.averageUtilization,
    required this.highUtilizationStaff,
  });

  double get utilizationRate {
    if (totalSlots == 0) return 0.0;
    return usedSlots / totalSlots;
  }

  double get availabilityRate {
    if (totalStaff == 0) return 0.0;
    return availableStaff / totalStaff;
  }

  bool get isOverCapacity => averageUtilization > 0.9;
  bool get hasHighUtilization => highUtilizationStaff > 0;
  
  int get availableSlots => totalSlots - usedSlots;
  
  String get utilizationText => '${(averageUtilization * 100).round()}%';
  String get availabilityText => '$availableStaff/$totalStaff';
  String get slotsText => '$usedSlots/$totalSlots';
}

// Individual staff provider
final staffProvider = FutureProvider.autoDispose.family<StaffCapacityInfo, String>((ref, staffId) async {
  final repository = ref.watch(staffCapacityRepositoryProvider);
  final authState = ref.watch(authStateProvider);
  
  return authState.when(
    data: (user) async {
      if (user?.salonId == null) {
        throw Exception('No salon context available');
      }
      return await repository.getStaffById(user.salonId, staffId);
    },
    loading: () => throw Exception('Authentication loading'),
    error: (error, stack) => throw Exception('Authentication error: $error'),
  );
});

// Staff controller for availability updates
final staffControllerProvider = StateNotifierProvider<StaffController, Map<String, bool>>((ref) {
  return StaffController(ref);
});

class StaffController extends StateNotifier<Map<String, bool>> {
  final Ref _ref;
  
  StaffController(this._ref) : super({});

  Future<void> updateAvailability(String staffId, bool isAvailable) async {
    // Mark as updating
    state = {...state, staffId: true};
    
    try {
      final repository = _ref.read(staffCapacityRepositoryProvider);
      final authState = _ref.read(authStateProvider);
      
      await authState.when(
        data: (user) async {
          if (user?.salonId == null) {
            throw Exception('No salon context available');
          }
          await repository.updateStaffAvailability(user.salonId, staffId, isAvailable);
          
          // Refresh staff capacity after update
          _ref.invalidate(staffCapacityProvider);
        },
        loading: () => throw Exception('Authentication loading'),
        error: (error, stack) => throw Exception('Authentication error: $error'),
      );
    } catch (e) {
      // Handle error
      rethrow;
    } finally {
      // Remove updating state
      final newState = Map<String, bool>.from(state);
      newState.remove(staffId);
      state = newState;
    }
  }

  bool isUpdating(String staffId) {
    return state[staffId] ?? false;
  }

  Future<void> markAvailable(String staffId) async {
    await updateAvailability(staffId, true);
  }

  Future<void> markBusy(String staffId) async {
    await updateAvailability(staffId, false);
  }
}

// Staff capacity cache provider for offline support
final staffCapacityCacheProvider = StateNotifierProvider<StaffCapacityCacheController, List<StaffCapacityInfo>?>((ref) {
  return StaffCapacityCacheController();
});

class StaffCapacityCacheController extends StateNotifier<List<StaffCapacityInfo>?> {
  StaffCapacityCacheController() : super(null);

  void cacheStaffCapacity(List<StaffCapacityInfo> staffList) {
    state = List.from(staffList);
  }

  List<StaffCapacityInfo>? getCachedStaffCapacity() {
    return state;
  }

  void clearCache() {
    state = null;
  }

  bool get hasCachedData => state != null && state!.isNotEmpty;
}

// Staff capacity with cache fallback provider
final staffCapacityWithCacheProvider = FutureProvider.autoDispose<List<StaffCapacityInfo>>((ref) async {
  final cacheController = ref.watch(staffCapacityCacheProvider.notifier);
  
  try {
    // Try to get fresh data
    final staffCapacity = await ref.watch(staffCapacityProvider.future);
    
    // Cache the fresh data
    cacheController.cacheStaffCapacity(staffCapacity);
    
    return staffCapacity;
  } catch (e) {
    // If fresh data fails, try cached data
    final cachedStaffCapacity = cacheController.getCachedStaffCapacity();
    if (cachedStaffCapacity != null && cachedStaffCapacity.isNotEmpty) {
      return cachedStaffCapacity;
    }
    
    // If no cached data available, rethrow the error
    rethrow;
  }
});

// Staff capacity alerts provider
final staffCapacityAlertsProvider = Provider.autoDispose<AsyncValue<List<StaffCapacityAlert>>>((ref) {
  final staffCapacityAsync = ref.watch(staffCapacityProvider);
  
  return staffCapacityAsync.whenData((staffList) {
    final alerts = <StaffCapacityAlert>[];
    final now = DateTime.now();
    
    for (final staff in staffList) {
      // High utilization alert (>= 90%)
      if (staff.utilizationPercentage >= 0.9) {
        alerts.add(StaffCapacityAlert(
          type: StaffCapacityAlertType.highUtilization,
          staffId: staff.id,
          staffName: staff.name,
          message: '${staff.name}の稼働率が${staff.utilizationText}に達しています',
          severity: AlertSeverity.warning,
        ));
      }
      
      // Overbooked alert (> 100%)
      if (staff.utilizationPercentage > 1.0) {
        alerts.add(StaffCapacityAlert(
          type: StaffCapacityAlertType.overbooked,
          staffId: staff.id,
          staffName: staff.name,
          message: '${staff.name}が過剰予約状態です',
          severity: AlertSeverity.error,
        ));
      }
      
      // Long unavailable alert (> 4 hours)
      if (!staff.isAvailable && staff.nextAvailable != null) {
        final timeUntilAvailable = staff.nextAvailable!.difference(now);
        if (timeUntilAvailable.inHours >= 4) {
          alerts.add(StaffCapacityAlert(
            type: StaffCapacityAlertType.longUnavailable,
            staffId: staff.id,
            staffName: staff.name,
            message: '${staff.name}の次回空きまで${timeUntilAvailable.inHours}時間以上あります',
            severity: AlertSeverity.info,
          ));
        }
      }
    }
    
    return alerts..sort((a, b) => b.severity.index.compareTo(a.severity.index));
  });
});

// Staff capacity alert data model
class StaffCapacityAlert {
  final StaffCapacityAlertType type;
  final String staffId;
  final String staffName;
  final String message;
  final AlertSeverity severity;

  const StaffCapacityAlert({
    required this.type,
    required this.staffId,
    required this.staffName,
    required this.message,
    required this.severity,
  });
}

enum StaffCapacityAlertType {
  highUtilization,
  overbooked,
  longUnavailable,
  noAvailableStaff,
}

enum AlertSeverity {
  info,
  warning,
  error,
}

// Provider to check if staff capacity is loading
final isStaffCapacityLoadingProvider = Provider.autoDispose<bool>((ref) {
  final staffCapacityAsync = ref.watch(staffCapacityProvider);
  return staffCapacityAsync.isLoading;
});

// Provider to get staff capacity error
final staffCapacityErrorProvider = Provider.autoDispose<String?>((ref) {
  final staffCapacityAsync = ref.watch(staffCapacityProvider);
  
  return staffCapacityAsync.when(
    data: (_) => null,
    loading: () => null,
    error: (error, _) => error.toString(),
  );
});