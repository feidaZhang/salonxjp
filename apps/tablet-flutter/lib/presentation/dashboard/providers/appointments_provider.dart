// SalonX POS - Appointments Provider
// State management for real-time appointment data

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../domain/auth/entities/secure_user.dart';
import '../../auth/providers/auth_provider.dart';
import '../widgets/appointment_list_item.dart';
import '../../../infrastructure/performance/performance_monitor.dart';

// Appointments repository interface
abstract class AppointmentsRepository {
  Future<List<AppointmentInfo>> getTodaysAppointments(String salonId);
  Future<List<AppointmentInfo>> getAppointmentsForDate(String salonId, DateTime date);
  Stream<List<AppointmentInfo>> watchTodaysAppointments(String salonId);
  Future<AppointmentInfo> getAppointmentById(String salonId, String appointmentId);
  Future<void> updateAppointmentStatus(String salonId, String appointmentId, String status);
}

// Mock implementation for development/demo
class MockAppointmentsRepository implements AppointmentsRepository {
  @override
  Future<List<AppointmentInfo>> getTodaysAppointments(String salonId) async {
    final timer = PerformanceMonitor().startTimer('appointments_fetch');
    
    try {
      // Simulate API delay
      await Future.delayed(const Duration(milliseconds: 300));
      
      final now = DateTime.now();
      final today = DateTime(now.year, now.month, now.day);
      
      // Mock appointment data matching the UI mockup
      return [
        AppointmentInfo(
          id: '1',
          clientName: '佐藤 花子',
          staffName: '田中 美容',
          scheduledTime: today.add(const Duration(hours: 10)),
          serviceName: 'カット&カラー',
          status: 'confirmed',
          duration: const Duration(minutes: 90),
          price: 8000.0,
        ),
        AppointmentInfo(
          id: '2',
          clientName: '山田 太郎',
          staffName: '鈴木 良子',
          scheduledTime: today.add(const Duration(hours: 11, minutes: 30)),
          serviceName: 'シャンプー&カット',
          status: 'confirmed',
          duration: const Duration(minutes: 60),
          price: 5000.0,
        ),
        AppointmentInfo(
          id: '3',
          clientName: '田中 恵美',
          staffName: '田中 美容',
          scheduledTime: today.add(const Duration(hours: 13)),
          serviceName: 'パーマ',
          status: 'in_progress',
          duration: const Duration(minutes: 120),
          price: 12000.0,
        ),
        AppointmentInfo(
          id: '4',
          clientName: '新規お客様',
          staffName: '田中 美容',
          scheduledTime: today.add(const Duration(hours: 14, minutes: 30)),
          serviceName: 'カウンセリング',
          status: 'new',
          duration: const Duration(minutes: 30),
          price: 0.0,
        ),
        AppointmentInfo(
          id: '5',
          clientName: '高橋 美紀',
          staffName: '佐藤 健一',
          scheduledTime: today.add(const Duration(hours: 15)),
          serviceName: 'カット&トリートメント',
          status: 'scheduled',
          duration: const Duration(minutes: 75),
          price: 7500.0,
        ),
        AppointmentInfo(
          id: '6',
          clientName: '伊藤 麻衣',
          staffName: '鈴木 良子',
          scheduledTime: today.add(const Duration(hours: 16)),
          serviceName: 'ヘアセット',
          status: 'scheduled',
          duration: const Duration(minutes: 45),
          price: 4000.0,
        ),
      ];
    } finally {
      timer.stop();
    }
  }

  @override
  Future<List<AppointmentInfo>> getAppointmentsForDate(String salonId, DateTime date) async {
    final timer = PerformanceMonitor().startTimer('appointments_date_fetch');
    
    try {
      await Future.delayed(const Duration(milliseconds: 200));
      
      // Mock historical appointment data
      return [
        AppointmentInfo(
          id: 'hist_1',
          clientName: '松本 由美',
          staffName: '田中 美容',
          scheduledTime: date.add(const Duration(hours: 9)),
          serviceName: 'カット&カラー',
          status: 'completed',
          duration: const Duration(minutes: 90),
          price: 8500.0,
        ),
        AppointmentInfo(
          id: 'hist_2',
          clientName: '中村 英子',
          staffName: '鈴木 良子',
          scheduledTime: date.add(const Duration(hours: 11)),
          serviceName: 'パーマ&カット',
          status: 'completed',
          duration: const Duration(minutes: 150),
          price: 15000.0,
        ),
      ];
    } finally {
      timer.stop();
    }
  }

  @override
  Stream<List<AppointmentInfo>> watchTodaysAppointments(String salonId) async* {
    while (true) {
      yield await getTodaysAppointments(salonId);
      await Future.delayed(const Duration(minutes: 2)); // Refresh every 2 minutes
    }
  }

  @override
  Future<AppointmentInfo> getAppointmentById(String salonId, String appointmentId) async {
    final appointments = await getTodaysAppointments(salonId);
    final appointment = appointments.firstWhere(
      (app) => app.id == appointmentId,
      orElse: () => throw Exception('Appointment not found'),
    );
    return appointment;
  }

  @override
  Future<void> updateAppointmentStatus(String salonId, String appointmentId, String status) async {
    final timer = PerformanceMonitor().startTimer('appointment_status_update');
    
    try {
      await Future.delayed(const Duration(milliseconds: 100));
      // Mock status update - would update Supabase in real implementation
      print('Updated appointment $appointmentId status to $status');
    } finally {
      timer.stop();
    }
  }
}

// Repository provider
final appointmentsRepositoryProvider = Provider<AppointmentsRepository>((ref) {
  return MockAppointmentsRepository();
});

// Today's appointments provider
final todayAppointmentsProvider = FutureProvider.autoDispose<List<AppointmentInfo>>((ref) async {
  final repository = ref.watch(appointmentsRepositoryProvider);
  final authState = ref.watch(authStateProvider);
  
  return authState.when(
    data: (user) async {
      if (user?.salonId == null) {
        throw Exception('No salon context available');
      }
      return await repository.getTodaysAppointments(user!.salonId);
    },
    loading: () => throw Exception('Authentication loading'),
    error: (error, stack) => throw Exception('Authentication error: $error'),
  );
});

// Real-time appointments stream provider
final appointmentsStreamProvider = StreamProvider.autoDispose<List<AppointmentInfo>>((ref) {
  final repository = ref.watch(appointmentsRepositoryProvider);
  final authState = ref.watch(authStateProvider);
  
  return authState.when(
    data: (user) {
      if (user?.salonId == null) {
        return Stream.error('No salon context available');
      }
      return repository.watchTodaysAppointments(user.salonId);
    },
    loading: () => Stream.error('Authentication loading'),
    error: (error, stack) => Stream.error('Authentication error: $error'),
  );
});

// Upcoming appointments (next 4 hours)
final upcomingAppointmentsProvider = Provider.autoDispose<AsyncValue<List<AppointmentInfo>>>((ref) {
  final appointmentsAsync = ref.watch(todayAppointmentsProvider);
  
  return appointmentsAsync.whenData((appointments) {
    final now = DateTime.now();
    final fourHoursFromNow = now.add(const Duration(hours: 4));
    
    return appointments.where((appointment) {
      final scheduledTime = appointment.scheduledTime;
      return scheduledTime.isAfter(now) && scheduledTime.isBefore(fourHoursFromNow);
    }).toList()
      ..sort((a, b) => a.scheduledTime.compareTo(b.scheduledTime));
  });
});

// Current appointments (in progress)
final currentAppointmentsProvider = Provider.autoDispose<AsyncValue<List<AppointmentInfo>>>((ref) {
  final appointmentsAsync = ref.watch(todayAppointmentsProvider);
  
  return appointmentsAsync.whenData((appointments) {
    return appointments.where((appointment) => 
      appointment.status == 'in_progress' || appointment.status == 'active'
    ).toList()
      ..sort((a, b) => a.scheduledTime.compareTo(b.scheduledTime));
  });
});

// Next appointment provider
final nextAppointmentProvider = Provider.autoDispose<AsyncValue<AppointmentInfo?>>((ref) {
  final appointmentsAsync = ref.watch(todayAppointmentsProvider);
  
  return appointmentsAsync.whenData((appointments) {
    final now = DateTime.now();
    
    final futureAppointments = appointments.where((appointment) => 
      appointment.scheduledTime.isAfter(now) &&
      (appointment.status == 'scheduled' || appointment.status == 'confirmed')
    ).toList()
      ..sort((a, b) => a.scheduledTime.compareTo(b.scheduledTime));
    
    return futureAppointments.isNotEmpty ? futureAppointments.first : null;
  });
});

// Appointments by status provider
final appointmentsByStatusProvider = Provider.autoDispose.family<AsyncValue<List<AppointmentInfo>>, String>((ref, status) {
  final appointmentsAsync = ref.watch(todayAppointmentsProvider);
  
  return appointmentsAsync.whenData((appointments) {
    return appointments.where((appointment) => appointment.status == status).toList()
      ..sort((a, b) => a.scheduledTime.compareTo(b.scheduledTime));
  });
});

// Appointment statistics provider
final appointmentStatsProvider = Provider.autoDispose<AsyncValue<AppointmentStats>>((ref) {
  final appointmentsAsync = ref.watch(todayAppointmentsProvider);
  
  return appointmentsAsync.whenData((appointments) {
    final total = appointments.length;
    final completed = appointments.where((a) => a.status == 'completed').length;
    final inProgress = appointments.where((a) => a.status == 'in_progress' || a.status == 'active').length;
    final upcoming = appointments.where((a) => 
      a.scheduledTime.isAfter(DateTime.now()) && 
      (a.status == 'scheduled' || a.status == 'confirmed')
    ).length;
    final cancelled = appointments.where((a) => a.status == 'cancelled').length;
    final newClients = appointments.where((a) => a.status == 'new').length;
    
    return AppointmentStats(
      total: total,
      completed: completed,
      inProgress: inProgress,
      upcoming: upcoming,
      cancelled: cancelled,
      newClients: newClients,
    );
  });
});

// Appointment statistics data model
class AppointmentStats {
  final int total;
  final int completed;
  final int inProgress;
  final int upcoming;
  final int cancelled;
  final int newClients;

  const AppointmentStats({
    required this.total,
    required this.completed,
    required this.inProgress,
    required this.upcoming,
    required this.cancelled,
    required this.newClients,
  });

  double get completionRate {
    if (total == 0) return 0.0;
    return completed / total;
  }

  double get cancellationRate {
    if (total == 0) return 0.0;
    return cancelled / total;
  }

  int get activeAppointments => inProgress + upcoming;
}

// Individual appointment provider
final appointmentProvider = FutureProvider.autoDispose.family<AppointmentInfo, String>((ref, appointmentId) async {
  final repository = ref.watch(appointmentsRepositoryProvider);
  final authState = ref.watch(authStateProvider);
  
  return authState.when(
    data: (user) async {
      if (user?.salonId == null) {
        throw Exception('No salon context available');
      }
      return await repository.getAppointmentById(user.salonId, appointmentId);
    },
    loading: () => throw Exception('Authentication loading'),
    error: (error, stack) => throw Exception('Authentication error: $error'),
  );
});

// Appointment controller for status updates
final appointmentControllerProvider = StateNotifierProvider<AppointmentController, Map<String, bool>>((ref) {
  return AppointmentController(ref);
});

class AppointmentController extends StateNotifier<Map<String, bool>> {
  final Ref _ref;
  
  AppointmentController(this._ref) : super({});

  Future<void> updateStatus(String appointmentId, String newStatus) async {
    // Mark as updating
    state = {...state, appointmentId: true};
    
    try {
      final repository = _ref.read(appointmentsRepositoryProvider);
      final authState = _ref.read(authStateProvider);
      
      await authState.when(
        data: (user) async {
          if (user?.salonId == null) {
            throw Exception('No salon context available');
          }
          await repository.updateAppointmentStatus(user.salonId, appointmentId, newStatus);
          
          // Refresh appointments after update
          _ref.invalidate(todayAppointmentsProvider);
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
      newState.remove(appointmentId);
      state = newState;
    }
  }

  bool isUpdating(String appointmentId) {
    return state[appointmentId] ?? false;
  }

  Future<void> checkInAppointment(String appointmentId) async {
    await updateStatus(appointmentId, 'in_progress');
  }

  Future<void> completeAppointment(String appointmentId) async {
    await updateStatus(appointmentId, 'completed');
  }

  Future<void> cancelAppointment(String appointmentId) async {
    await updateStatus(appointmentId, 'cancelled');
  }

  Future<void> confirmAppointment(String appointmentId) async {
    await updateStatus(appointmentId, 'confirmed');
  }
}

// Appointments cache provider for offline support
final appointmentsCacheProvider = StateNotifierProvider<AppointmentsCacheController, List<AppointmentInfo>?>((ref) {
  return AppointmentsCacheController();
});

class AppointmentsCacheController extends StateNotifier<List<AppointmentInfo>?> {
  AppointmentsCacheController() : super(null);

  void cacheAppointments(List<AppointmentInfo> appointments) {
    state = List.from(appointments);
  }

  List<AppointmentInfo>? getCachedAppointments() {
    return state;
  }

  void clearCache() {
    state = null;
  }

  bool get hasCachedData => state != null && state!.isNotEmpty;
}

// Appointments with cache fallback provider
final appointmentsWithCacheProvider = FutureProvider.autoDispose<List<AppointmentInfo>>((ref) async {
  final cacheController = ref.watch(appointmentsCacheProvider.notifier);
  
  try {
    // Try to get fresh data
    final appointments = await ref.watch(todayAppointmentsProvider.future);
    
    // Cache the fresh data
    cacheController.cacheAppointments(appointments);
    
    return appointments;
  } catch (e) {
    // If fresh data fails, try cached data
    final cachedAppointments = cacheController.getCachedAppointments();
    if (cachedAppointments != null && cachedAppointments.isNotEmpty) {
      return cachedAppointments;
    }
    
    // If no cached data available, rethrow the error
    rethrow;
  }
});

// Provider to check if appointments are loading
final isAppointmentsLoadingProvider = Provider.autoDispose<bool>((ref) {
  final appointmentsAsync = ref.watch(todayAppointmentsProvider);
  return appointmentsAsync.isLoading;
});

// Provider to get appointments error
final appointmentsErrorProvider = Provider.autoDispose<String?>((ref) {
  final appointmentsAsync = ref.watch(todayAppointmentsProvider);
  
  return appointmentsAsync.when(
    data: (_) => null,
    loading: () => null,
    error: (error, _) => error.toString(),
  );
});