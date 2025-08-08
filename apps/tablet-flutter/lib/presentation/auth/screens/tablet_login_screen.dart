// SalonX POS - Tablet Login Screen
// Split-screen design with 40% orange branding, 60% login form

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_spacing.dart';
import '../../../core/constants/app_text_styles.dart';
import '../widgets/auth_login_form.dart';
import '../widgets/branding_panel.dart';

class TabletLoginScreen extends ConsumerStatefulWidget {
  const TabletLoginScreen({super.key});

  @override
  ConsumerState<TabletLoginScreen> createState() => _TabletLoginScreenState();
}

class _TabletLoginScreenState extends ConsumerState<TabletLoginScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: LayoutBuilder(
        builder: (context, constraints) {
          // Responsive breakpoints for different tablet sizes
          final isCompactTablet = constraints.maxWidth < 800;
          final brandingFlex = isCompactTablet ? 3 : 4; // 30% or 40%
          final formFlex = isCompactTablet ? 7 : 6; // 70% or 60%

          return Row(
            children: [
              // Left Panel - Orange Branding (40%)
              Expanded(
                flex: brandingFlex,
                child: const BrandingPanel(),
              ),

              // Right Panel - Login Form (60%)
              Expanded(
                flex: formFlex,
                child: Container(
                  color: AppColors.background,
                  child: SafeArea(
                    child: Center(
                      child: SingleChildScrollView(
                        padding: EdgeInsets.all(
                          isCompactTablet
                              ? AppSpacing.lg
                              : AppSpacing.xxxl,
                        ),
                        child: ConstrainedBox(
                          constraints: const BoxConstraints(
                            maxWidth: 500,
                          ),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              // Language Toggle
                              Align(
                                alignment: Alignment.topRight,
                                child: _LanguageToggle(),
                              ),
                              const SizedBox(height: AppSpacing.xl),

                              // BeautyHub Login Header
                              Text(
                                'BeautyHubへログイン',
                                style: AppTextStyles.h1.copyWith(
                                  color: AppColors.textPrimary,
                                  fontWeight: FontWeight.bold,
                                ),
                                textAlign: TextAlign.center,
                              ),
                              const SizedBox(height: AppSpacing.sm),
                              Text(
                                'プロ仕様のサロン管理システムで効率的な運営を実現',
                                style: AppTextStyles.bodyMedium.copyWith(
                                  color: AppColors.textSecondary,
                                ),
                                textAlign: TextAlign.center,
                              ),
                              const SizedBox(height: AppSpacing.xxxl),

                              // Login Form
                              const AuthLoginForm(),
                              const SizedBox(height: AppSpacing.xxl),

                              // Demo Account Info
                              _DemoAccountInfo(),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}

class _LanguageToggle extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Container(
      decoration: BoxDecoration(
        border: Border.all(color: AppColors.outline),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          InkWell(
            onTap: () {
              // Switch to Japanese
            },
            borderRadius: const BorderRadius.only(
              topLeft: Radius.circular(7),
              bottomLeft: Radius.circular(7),
            ),
            child: Container(
              padding: const EdgeInsets.symmetric(
                horizontal: AppSpacing.md,
                vertical: AppSpacing.sm,
              ),
              decoration: const BoxDecoration(
                color: AppColors.primary,
                borderRadius: BorderRadius.only(
                  topLeft: Radius.circular(7),
                  bottomLeft: Radius.circular(7),
                ),
              ),
              child: const Icon(
                Icons.language,
                size: 20,
                color: Colors.white,
              ),
            ),
          ),
          InkWell(
            onTap: () {
              // Switch to English
            },
            borderRadius: const BorderRadius.only(
              topRight: Radius.circular(7),
              bottomRight: Radius.circular(7),
            ),
            child: Container(
              padding: const EdgeInsets.symmetric(
                horizontal: AppSpacing.md,
                vertical: AppSpacing.sm,
              ),
              child: Text(
                'EN',
                style: AppTextStyles.bodySmall.copyWith(
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _DemoAccountInfo extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.md),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(8),
        border: Border.all(
          color: AppColors.outline.withOpacity(0.5),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'デモアカウント:',
            style: AppTextStyles.caption.copyWith(
              fontWeight: FontWeight.w600,
              color: AppColors.textSecondary,
            ),
          ),
          const SizedBox(height: AppSpacing.xs),
          Row(
            children: [
              Expanded(
                child: Text(
                  'Email: admin@beautyhub.jp',
                  style: AppTextStyles.caption.copyWith(
                    color: AppColors.textSecondary,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.xxs),
          Row(
            children: [
              Expanded(
                child: Text(
                  'Password: demo123',
                  style: AppTextStyles.caption.copyWith(
                    color: AppColors.textSecondary,
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}