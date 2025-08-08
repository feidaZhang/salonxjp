// SalonX POS - Secure Router
// Zero-trust navigation with continuous validation

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../domain/auth/entities/secure_user.dart';
import '../../infrastructure/auth/secure_storage.dart';
import '../../presentation/auth/screens/tablet_login_screen.dart';
import '../../presentation/auth/screens/password_recovery_screen.dart';
import 'auth_guard.dart';

class SecureRouter {
  static final _rootNavigatorKey = GlobalKey<NavigatorState>();
  static final _shellNavigatorKey = GlobalKey<NavigatorState>();

  static GoRouter create({
    required AsyncValue<SecureUser?> authState,
    required AuthGuard authGuard,
    required AuditLogger auditLogger,
  }) {
    return GoRouter(
      navigatorKey: _rootNavigatorKey,
      initialLocation: '/login',
      debugLogDiagnostics: true,
      
      // Global redirect for zero-trust validation
      redirect: (context, state) async {
        final location = state.location;
        
        // Log all navigation attempts for audit
        await auditLogger.logNavigation(
          from: state.extra?['from'] ?? 'unknown',
          to: location,
          timestamp: DateTime.now(),
        );

        // Validate authentication state
        final isAuthenticated = await authGuard.validateAuth();
        final hasValidSalon = await authGuard.validateSalonContext();
        final hasPermission = await authGuard.canAccessRoute(location);

        // Public routes that don't require auth
        final publicRoutes = ['/login', '/password-recovery', '/offline'];
        final isPublicRoute = publicRoutes.contains(location);

        // Redirect logic
        if (!isAuthenticated && !isPublicRoute) {
          return '/login?redirect=$location';
        }

        if (isAuthenticated && location == '/login') {
          return '/dashboard';
        }

        if (isAuthenticated && !hasValidSalon && location != '/salon-select') {
          return '/salon-select';
        }

        if (isAuthenticated && !hasPermission) {
          await auditLogger.logAccessDenied(location);
          return '/access-denied';
        }

        // Validate session freshness
        final isSessionValid = await authGuard.validateSessionFreshness();
        if (!isSessionValid && location != '/session-expired') {
          return '/session-expired';
        }

        return null; // No redirect needed
      },

      // Error handler
      errorPageBuilder: (context, state) {
        return MaterialPage(
          key: state.pageKey,
          child: _ErrorPage(error: state.error),
        );
      },

      // Routes
      routes: [
        // Auth Routes (Public)
        GoRoute(
          path: '/login',
          name: 'login',
          pageBuilder: (context, state) {
            final redirect = state.queryParameters['redirect'];
            return MaterialPage(
              key: state.pageKey,
              child: TabletLoginScreen(
                redirectPath: redirect,
              ),
            );
          },
        ),
        
        GoRoute(
          path: '/password-recovery',
          name: 'password-recovery',
          pageBuilder: (context, state) {
            return MaterialPage(
              key: state.pageKey,
              child: const PasswordRecoveryScreen(),
            );
          },
        ),

        // Salon Selection
        GoRoute(
          path: '/salon-select',
          name: 'salon-select',
          pageBuilder: (context, state) {
            return MaterialPage(
              key: state.pageKey,
              child: _SalonSelectScreen(),
            );
          },
        ),

        // Session Management
        GoRoute(
          path: '/session-expired',
          name: 'session-expired',
          pageBuilder: (context, state) {
            return MaterialPage(
              key: state.pageKey,
              child: _SessionExpiredScreen(),
            );
          },
        ),

        GoRoute(
          path: '/access-denied',
          name: 'access-denied',
          pageBuilder: (context, state) {
            return MaterialPage(
              key: state.pageKey,
              child: _AccessDeniedScreen(),
            );
          },
        ),

        // Main App Shell with protected routes
        ShellRoute(
          navigatorKey: _shellNavigatorKey,
          builder: (context, state, child) {
            return _AppShell(child: child);
          },
          routes: [
            // Dashboard
            GoRoute(
              path: '/dashboard',
              name: 'dashboard',
              pageBuilder: (context, state) {
                return NoTransitionPage(
                  key: state.pageKey,
                  child: _PlaceholderScreen(title: 'Dashboard'),
                );
              },
            ),

            // Appointments
            GoRoute(
              path: '/appointments',
              name: 'appointments',
              pageBuilder: (context, state) {
                return NoTransitionPage(
                  key: state.pageKey,
                  child: _PlaceholderScreen(title: 'Appointments'),
                );
              },
            ),

            // Clients
            GoRoute(
              path: '/clients',
              name: 'clients',
              pageBuilder: (context, state) {
                return NoTransitionPage(
                  key: state.pageKey,
                  child: _PlaceholderScreen(title: 'Clients'),
                );
              },
              routes: [
                GoRoute(
                  path: ':id',
                  name: 'client-detail',
                  pageBuilder: (context, state) {
                    final clientId = state.pathParameters['id']!;
                    return MaterialPage(
                      key: state.pageKey,
                      child: _PlaceholderScreen(
                        title: 'Client Detail: $clientId',
                      ),
                    );
                  },
                ),
              ],
            ),

            // POS
            GoRoute(
              path: '/pos',
              name: 'pos',
              pageBuilder: (context, state) {
                return NoTransitionPage(
                  key: state.pageKey,
                  child: _PlaceholderScreen(title: 'POS'),
                );
              },
            ),

            // Inventory
            GoRoute(
              path: '/inventory',
              name: 'inventory',
              pageBuilder: (context, state) {
                return NoTransitionPage(
                  key: state.pageKey,
                  child: _PlaceholderScreen(title: 'Inventory'),
                );
              },
            ),

            // Reports
            GoRoute(
              path: '/reports',
              name: 'reports',
              pageBuilder: (context, state) {
                return NoTransitionPage(
                  key: state.pageKey,
                  child: _PlaceholderScreen(title: 'Reports'),
                );
              },
            ),

            // Settings
            GoRoute(
              path: '/settings',
              name: 'settings',
              pageBuilder: (context, state) {
                return NoTransitionPage(
                  key: state.pageKey,
                  child: _PlaceholderScreen(title: 'Settings'),
                );
              },
            ),
          ],
        ),
      ],
    );
  }
}

// Placeholder screens for navigation structure
class _AppShell extends StatelessWidget {
  const _AppShell({required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Row(
        children: [
          // Navigation sidebar would go here
          Container(
            width: 200,
            color: Colors.grey[100],
            child: const Center(
              child: Text('Navigation'),
            ),
          ),
          // Main content
          Expanded(child: child),
        ],
      ),
    );
  }
}

class _PlaceholderScreen extends StatelessWidget {
  const _PlaceholderScreen({required this.title});
  final String title;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(title)),
      body: Center(
        child: Text('$title Screen'),
      ),
    );
  }
}

class _SalonSelectScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      body: Center(
        child: Text('Salon Selection'),
      ),
    );
  }
}

class _SessionExpiredScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.timer_off, size: 64),
            const SizedBox(height: 16),
            const Text('セッションの有効期限が切れました'),
            const SizedBox(height: 32),
            ElevatedButton(
              onPressed: () => context.go('/login'),
              child: const Text('ログイン画面へ'),
            ),
          ],
        ),
      ),
    );
  }
}

class _AccessDeniedScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.block, size: 64, color: Colors.red),
            const SizedBox(height: 16),
            const Text('アクセス権限がありません'),
            const SizedBox(height: 32),
            ElevatedButton(
              onPressed: () => context.go('/dashboard'),
              child: const Text('ダッシュボードへ'),
            ),
          ],
        ),
      ),
    );
  }
}

class _ErrorPage extends StatelessWidget {
  const _ErrorPage({required this.error});
  final Object? error;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.error_outline, size: 64, color: Colors.red),
            const SizedBox(height: 16),
            const Text('申し訳ございません、エラーが発生しました'),
            if (error != null) ...[
              const SizedBox(height: 8),
              Text(
                error.toString(),
                style: Theme.of(context).textTheme.bodySmall,
              ),
            ],
            const SizedBox(height: 32),
            ElevatedButton(
              onPressed: () => context.go('/dashboard'),
              child: const Text('ホームへ戻る'),
            ),
          ],
        ),
      ),
    );
  }
}

// Audit logger for navigation tracking
class AuditLogger {
  Future<void> logNavigation({
    required String from,
    required String to,
    required DateTime timestamp,
  }) async {
    // Log navigation event
    debugPrint('🚦 Navigation: $from → $to at $timestamp');
  }

  Future<void> logAccessDenied(String route) async {
    debugPrint('🚫 Access denied: $route');
  }
}