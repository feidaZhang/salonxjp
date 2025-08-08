// SalonX POS - Branding Panel Widget
// Orange branding panel for split-screen login

import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_spacing.dart';
import '../../../core/constants/app_text_styles.dart';

class BrandingPanel extends StatelessWidget {
  const BrandingPanel({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      color: AppColors.primary,
      child: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.xxxl),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              // Logo Circle
              Container(
                width: 120,
                height: 120,
                decoration: BoxDecoration(
                  color: AppColors.primaryLight.withOpacity(0.3),
                  shape: BoxShape.circle,
                ),
                child: const Icon(
                  Icons.spa_rounded,
                  size: 60,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: AppSpacing.xl),

              // BeautyHub Title
              Text(
                'BeautyHub',
                style: AppTextStyles.h1.copyWith(
                  color: Colors.white,
                  fontSize: 42,
                  fontWeight: FontWeight.bold,
                  letterSpacing: -0.5,
                ),
              ),
              const SizedBox(height: AppSpacing.md),

              // Tagline
              Text(
                'サロン運営を革新する\nクラウドプラットフォーム',
                style: AppTextStyles.bodyLarge.copyWith(
                  color: Colors.white.withOpacity(0.95),
                  height: 1.5,
                ),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: AppSpacing.xxxl),

              // Feature List
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _FeatureItem(
                    icon: Icons.dashboard_customize_rounded,
                    text: 'インテリジェント予約管理システム',
                  ),
                  const SizedBox(height: AppSpacing.lg),
                  _FeatureItem(
                    icon: Icons.analytics_rounded,
                    text: 'リアルタイム売上分析ダッシュボード',
                  ),
                  const SizedBox(height: AppSpacing.lg),
                  _FeatureItem(
                    icon: Icons.group_rounded,
                    text: 'デジタル顧客カルテ & CRM',
                  ),
                ],
              ),
              const Spacer(),

              // Bottom branding
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(
                    Icons.security_rounded,
                    size: 16,
                    color: Colors.white.withOpacity(0.7),
                  ),
                  const SizedBox(width: AppSpacing.sm),
                  Text(
                    '安全な暗号化通信',
                    style: AppTextStyles.caption.copyWith(
                      color: Colors.white.withOpacity(0.7),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _FeatureItem extends StatelessWidget {
  const _FeatureItem({
    required this.icon,
    required this.text,
  });

  final IconData icon;
  final String text;

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(
            color: Colors.white.withOpacity(0.2),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Icon(
            icon,
            size: 20,
            color: Colors.white,
          ),
        ),
        const SizedBox(width: AppSpacing.md),
        Expanded(
          child: Padding(
            padding: const EdgeInsets.only(top: 4),
            child: Text(
              text,
              style: AppTextStyles.bodyMedium.copyWith(
                color: Colors.white.withOpacity(0.95),
                height: 1.4,
              ),
            ),
          ),
        ),
      ],
    );
  }
}