// SalonX POS - Main App Shell
// Tablet-optimized navigation shell with Japanese cultural compliance

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/constants/app_colors.dart';
import '../../core/constants/app_spacing.dart';
import '../../core/constants/app_text_styles.dart';
import '../auth/providers/auth_provider.dart';
import '../components/navigation/tablet_navigation.dart';
import '../../infrastructure/performance/performance_monitor.dart';

class AppShell extends ConsumerStatefulWidget {
  final Widget child;
  
  const AppShell({
    Key? key,
    required this.child,
  }) : super(key: key);

  @override
  ConsumerState<AppShell> createState() => _AppShellState();
}

class _AppShellState extends ConsumerState<AppShell>
    with TickerProviderStateMixin {
  bool _isNavigationCollapsed = false;
  late AnimationController _animationController;
  late Animation<double> _sidebarAnimation;

  static const double _expandedWidth = 280.0;
  static const double _collapsedWidth = 80.0;

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      duration: const Duration(milliseconds: 300),
      vsync: this,
    );
    
    _sidebarAnimation = Tween<double>(
      begin: _expandedWidth,
      end: _collapsedWidth,
    ).animate(CurvedAnimation(
      parent: _animationController,
      curve: Curves.easeInOut,
    ));
  }

  @override
  void dispose() {
    _animationController.dispose();
    super.dispose();
  }

  void _toggleNavigation() {
    final timer = PerformanceMonitor().startTimer(
      'ui_navigation_toggle',
      category: 'navigation',
    );

    setState(() {
      _isNavigationCollapsed = !_isNavigationCollapsed;
      if (_isNavigationCollapsed) {
        _animationController.forward();
      } else {
        _animationController.reverse();
      }
    });

    timer.stop();
  }

  @override
  Widget build(BuildContext context) {
    final currentUser = ref.watch(authStateProvider).value;
    final currentLocation = GoRouterState.of(context).location;

    return Scaffold(
      body: Row(
        children: [
          // Sidebar Navigation
          AnimatedBuilder(
            animation: _sidebarAnimation,
            builder: (context, child) {
              return Container(
                width: _sidebarAnimation.value,
                decoration: BoxDecoration(
                  color: AppColors.white,
                  boxShadow: [
                    BoxShadow(
                      color: AppColors.black.withOpacity(0.05),
                      offset: const Offset(2, 0),
                      blurRadius: 8,
                    ),
                  ],
                ),
                child: Column(
                  children: [
                    // Header with branding
                    _buildHeader(),
                    
                    // Navigation items
                    Expanded(
                      child: _buildNavigationItems(currentLocation),
                    ),
                    
                    // User profile section
                    _buildUserProfile(currentUser),
                  ],
                ),
              );
            },
          ),
          
          // Main content area
          Expanded(
            child: widget.child,
          ),
        ],
      ),
    );
  }

  Widget _buildHeader() {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.large),
      decoration: BoxDecoration(
        border: Border(
          bottom: BorderSide(
            color: AppColors.outline.withOpacity(0.2),
            width: 1,
          ),
        ),
      ),
      child: Row(
        children: [
          // BeautyHub branding with orange circle
          Container(
            width: 32,
            height: 32,
            decoration: const BoxDecoration(
              color: AppColors.primary,
              shape: BoxShape.circle,
            ),
            child: const Center(
              child: Text(
                'BH',
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 14,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
          ),
          
          if (!_isNavigationCollapsed) ...[
            const SizedBox(width: AppSpacing.medium),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'BeautyHub',
                    style: AppTextStyles.h3.copyWith(
                      color: AppColors.textPrimary,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  Text(
                    'ダッシュボード',
                    style: AppTextStyles.bodySmall.copyWith(
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),
          ],
          
          // Collapse/expand toggle
          IconButton(
            onPressed: _toggleNavigation,
            icon: Icon(
              _isNavigationCollapsed ? Icons.menu : Icons.menu_open,
              color: AppColors.textSecondary,
            ),
            tooltip: _isNavigationCollapsed ? 'メニューを展開' : 'メニューを折りたたむ',
          ),
        ],
      ),
    );
  }

  Widget _buildNavigationItems(String currentLocation) {
    final navigationItems = _getNavigationItems();
    
    return ListView.builder(
      padding: const EdgeInsets.symmetric(vertical: AppSpacing.medium),
      itemCount: navigationItems.length,
      itemBuilder: (context, index) {
        final item = navigationItems[index];
        final isSelected = currentLocation == item.route ||
                          currentLocation.startsWith('${item.route}/');
        
        return _buildNavigationItem(item, isSelected);
      },
    );
  }

  Widget _buildNavigationItem(TabletNavItem item, bool isSelected) {
    return Container(
      margin: const EdgeInsets.symmetric(
        horizontal: AppSpacing.small,
        vertical: 2,
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(12),
          onTap: () => _handleNavigationTap(item),
          child: Container(
            padding: EdgeInsets.all(_isNavigationCollapsed ? 16 : AppSpacing.medium),
            decoration: BoxDecoration(
              color: isSelected 
                  ? AppColors.primary.withOpacity(0.1)
                  : Colors.transparent,
              borderRadius: BorderRadius.circular(12),
              border: isSelected
                  ? Border.all(color: AppColors.primary.withOpacity(0.3))
                  : null,
            ),
            child: Row(
              children: [
                Icon(
                  item.icon,
                  color: isSelected 
                      ? AppColors.primary
                      : AppColors.textSecondary,
                  size: 24,
                ),
                
                if (!_isNavigationCollapsed) ...[
                  const SizedBox(width: AppSpacing.medium),
                  Expanded(
                    child: Text(
                      item.label,
                      style: AppTextStyles.bodyMedium.copyWith(
                        color: isSelected 
                            ? AppColors.primary
                            : AppColors.textPrimary,
                        fontWeight: isSelected 
                            ? FontWeight.w600
                            : FontWeight.w500,
                      ),
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                ],
                
                if (item.badge != null && !_isNavigationCollapsed)
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 8,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: AppColors.error,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      item.badge!,
                      style: AppTextStyles.bodySmall.copyWith(
                        color: AppColors.white,
                        fontWeight: FontWeight.w600,
                        fontSize: 10,
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildUserProfile(dynamic currentUser) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.large),
      decoration: BoxDecoration(
        border: Border(
          top: BorderSide(
            color: AppColors.outline.withOpacity(0.2),
            width: 1,
          ),
        ),
      ),
      child: Column(
        children: [
          if (!_isNavigationCollapsed) ...[
            // User info
            Row(
              children: [
                CircleAvatar(
                  radius: 20,
                  backgroundColor: AppColors.primary.withOpacity(0.2),
                  child: Text(
                    currentUser?.name?.substring(0, 2).toUpperCase() ?? 'TM',
                    style: AppTextStyles.bodyMedium.copyWith(
                      color: AppColors.primary,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                const SizedBox(width: AppSpacing.medium),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        currentUser?.name ?? '田中 美容',
                        style: AppTextStyles.bodyMedium.copyWith(
                          color: AppColors.textPrimary,
                          fontWeight: FontWeight.w600,
                        ),
                        overflow: TextOverflow.ellipsis,
                      ),
                      Text(
                        'オーナー',
                        style: AppTextStyles.bodySmall.copyWith(
                          color: AppColors.textSecondary,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: AppSpacing.medium),
          ],
          
          // Logout button
          SizedBox(
            width: double.infinity,
            child: OutlinedButton.icon(
              onPressed: _handleLogout,
              icon: Icon(
                Icons.logout,
                size: _isNavigationCollapsed ? 20 : 18,
              ),
              label: _isNavigationCollapsed 
                  ? const SizedBox.shrink()
                  : const Text('ログアウト'),
              style: OutlinedButton.styleFrom(
                foregroundColor: AppColors.textSecondary,
                side: BorderSide(color: AppColors.outline.withOpacity(0.5)),
                padding: EdgeInsets.all(_isNavigationCollapsed ? 12 : 16),
              ),
            ),
          ),
        ],
      ),
    );
  }

  List<TabletNavItem> _getNavigationItems() {
    return [
      const TabletNavItem(
        route: '/dashboard',
        label: 'ダッシュボード',
        icon: Icons.dashboard,
      ),
      const TabletNavItem(
        route: '/appointments',
        label: 'カレンダー',
        icon: Icons.calendar_month,
      ),
      const TabletNavItem(
        route: '/clients',
        label: '顧客管理',
        icon: Icons.people,
      ),
      const TabletNavItem(
        route: '/pos',
        label: 'レジ',
        icon: Icons.point_of_sale,
      ),
      const TabletNavItem(
        route: '/staff',
        label: 'スタッフ',
        icon: Icons.group,
      ),
      const TabletNavItem(
        route: '/settings',
        label: '設定',
        icon: Icons.settings,
      ),
    ];
  }

  void _handleNavigationTap(TabletNavItem item) {
    final timer = PerformanceMonitor().startTimer(
      'ui_navigation_tap',
      category: 'navigation',
      metadata: {
        'route': item.route,
        'label': item.label,
      },
    );

    try {
      context.go(item.route);
    } finally {
      timer.stop();
    }
  }

  void _handleLogout() async {
    final timer = PerformanceMonitor().startTimer(
      'ui_logout',
      category: 'auth',
    );

    try {
      // Show confirmation dialog
      final confirmed = await showDialog<bool>(
        context: context,
        builder: (context) => AlertDialog(
          title: const Text('ログアウト'),
          content: const Text('ログアウトしますか？'),
          actions: [
            TextButton(
              onPressed: () => Navigator.of(context).pop(false),
              child: const Text('キャンセル'),
            ),
            FilledButton(
              onPressed: () => Navigator.of(context).pop(true),
              child: const Text('ログアウト'),
            ),
          ],
        ),
      );

      if (confirmed == true) {
        await ref.read(authControllerProvider.notifier).signOut();
      }
    } finally {
      timer.stop();
    }
  }
}