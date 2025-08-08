// SalonX POS - App Router
// Main router configuration using go_router

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../domain/auth/entities/secure_user.dart';
import '../../infrastructure/auth/secure_storage.dart';
import '../../presentation/auth/screens/tablet_login_screen.dart';
import '../../presentation/auth/screens/password_recovery_screen.dart';
import '../../presentation/dashboard/app_shell.dart';
import '../../presentation/dashboard/screens/dashboard_screen.dart';
import 'auth_guard.dart';
import 'secure_router.dart';

class AppRouter {
  static GoRouter create({
    required String initialLocation,
    required AsyncValue<SecureUser?> authState,
  }) {
    return SecureRouter.create(
      authState: authState,
      authGuard: AuthGuard(),
      auditLogger: AuditLogger(),
    );
  }
}