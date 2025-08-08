// SalonX POS Hybrid Navigation Components
// Combines Fluent UI NavigationView with tablet optimization and Japanese cultural compliance

import 'package:flutter/material.dart';
import 'package:fluent_ui/fluent_ui.dart' as fluent;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_typography.dart';
import '../../../core/theme/hybrid_theme_manager.dart';
import '../../../infrastructure/performance/performance_monitor.dart';

/// Hybrid navigation drawer optimized for tablets
class HybridNavigationDrawer extends ConsumerStatefulWidget {
  final List<HybridNavItem> items;
  final String? currentRoute;
  final Function(HybridNavItem)? onItemTap;
  final Widget? header;
  final Widget? footer;
  final double width;
  final bool collapsible;
  final String? title;

  const HybridNavigationDrawer({
    Key? key,
    required this.items,
    this.currentRoute,
    this.onItemTap,
    this.header,
    this.footer,
    this.width = 320,
    this.collapsible = true,
    this.title,
  }) : super(key: key);

  @override
  ConsumerState<HybridNavigationDrawer> createState() => _HybridNavigationDrawerState();
}

class _HybridNavigationDrawerState extends ConsumerState<HybridNavigationDrawer>
    with TickerProviderStateMixin {
  late AnimationController _animationController;
  bool _isCollapsed = false;
  final Map<String, AnimationController> _itemAnimations = {};

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      duration: const Duration(milliseconds: 300),
      vsync: this,
    );
    
    // Initialize item animations for hover effects
    for (final item in widget.items) {
      _itemAnimations[item.route] = AnimationController(
        duration: const Duration(milliseconds: 200),
        vsync: this,
      );
    }
  }

  @override
  void dispose() {
    _animationController.dispose();
    for (final controller in _itemAnimations.values) {
      controller.dispose();
    }
    super.dispose();
  }

  void _toggleCollapse() {
    if (!widget.collapsible) return;

    setState(() {
      _isCollapsed = !_isCollapsed;
      if (_isCollapsed) {
        _animationController.forward();
      } else {
        _animationController.reverse();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final designSystem = ref.watch(currentDesignSystemProvider);
    final materialTheme = ref.watch(materialThemeProvider);
    final fluentTheme = ref.watch(fluentThemeProvider);

    switch (designSystem) {
      case DesignSystem.fluent:
        return _buildFluentNavigation(fluentTheme);
      case DesignSystem.material:
        return _buildMaterialNavigation(materialTheme);
      case DesignSystem.hybrid:
        return _buildHybridNavigation(materialTheme, fluentTheme);
    }
  }

  Widget _buildFluentNavigation(fluent.FluentThemeData theme) {
    return fluent.NavigationView(
      appBar: widget.title != null
          ? fluent.NavigationAppBar(
              title: Text(
                widget.title!,
                style: AppTextStyles.headlineSmall.copyWith(
                  color: AppColors.textPrimary,
                ),
              ),
              backgroundColor: AppColors.white,
            )
          : null,
      pane: fluent.NavigationPane(
        displayMode: _isCollapsed 
            ? fluent.PaneDisplayMode.compact 
            : fluent.PaneDisplayMode.open,
        header: widget.header,
        footerItems: widget.footer != null ? [widget.footer!] : null,
        items: widget.items.map((item) => _buildFluentNavItem(item)).toList(),
        selected: widget.items.indexWhere((item) => item.route == widget.currentRoute),
        onChanged: (index) {
          if (index >= 0 && index < widget.items.length) {
            _handleItemTap(widget.items[index]);
          }
        },
      ),
    );
  }

  fluent.NavigationPaneItem _buildFluentNavItem(HybridNavItem item) {
    return fluent.NavigationPaneItem(
      icon: Icon(item.icon),
      title: Text(item.label),
      body: Container(), // Will be handled by route management
    );
  }

  Widget _buildMaterialNavigation(ThemeData theme) {
    return _buildHybridNavigation(theme, null);
  }

  Widget _buildHybridNavigation(ThemeData materialTheme, fluent.FluentThemeData? fluentTheme) {
    return AnimatedContainer(
      duration: const Duration(milliseconds: 300),
      width: _isCollapsed ? 80 : widget.width,
      decoration: BoxDecoration(
        color: AppColors.white,
        boxShadow: [
          BoxShadow(
            color: AppColors.shadow,
            offset: const Offset(2, 0),
            blurRadius: 8,
          ),
        ],
        border: Border(
          right: BorderSide(color: AppColors.outline.withOpacity(0.2)),
        ),
      ),
      child: Column(
        children: [
          // Header section
          if (widget.header != null || widget.title != null)
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppColors.primary.withOpacity(0.05),
                border: Border(
                  bottom: BorderSide(color: AppColors.outline.withOpacity(0.2)),
                ),
              ),
              child: widget.header ?? 
                (_isCollapsed 
                  ? Icon(
                      Icons.store,
                      color: AppColors.primary,
                      size: 32,
                    )
                  : Text(
                      widget.title ?? 'SalonX POS',
                      style: AppTextStyles.titleLarge.copyWith(
                        color: AppColors.primary,
                        fontWeight: FontWeight.bold,
                      ),
                    )
                ),
            ),

          // Collapse toggle button
          if (widget.collapsible)
            Container(
              padding: const EdgeInsets.all(8),
              child: Align(
                alignment: _isCollapsed ? Alignment.center : Alignment.centerRight,
                child: IconButton(
                  onPressed: _toggleCollapse,
                  icon: Icon(
                    _isCollapsed ? Icons.menu : Icons.menu_open,
                    color: AppColors.textSecondary,
                  ),
                  style: IconButton.styleFrom(
                    backgroundColor: AppColors.surfaceVariant.withOpacity(0.5),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(8),
                    ),
                  ),
                ),
              ),
            ),
          
          // Navigation items
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
              itemCount: widget.items.length,
              itemBuilder: (context, index) {
                final item = widget.items[index];
                return _buildNavItem(item);
              },
            ),
          ),
          
          // Footer section
          if (widget.footer != null)
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                border: Border(
                  top: BorderSide(color: AppColors.outline.withOpacity(0.2)),
                ),
              ),
              child: widget.footer,
            ),
        ],
      ),
    );
  }

  Widget _buildNavItem(HybridNavItem item) {
    final isSelected = item.route == widget.currentRoute;
    final animation = _itemAnimations[item.route]!;

    return AnimatedBuilder(
      animation: animation,
      builder: (context, child) {
        return Padding(
          padding: const EdgeInsets.symmetric(vertical: 2),
          child: MouseRegion(
            onEnter: (_) => animation.forward(),
            onExit: (_) => animation.reverse(),
            child: Material(
              color: Colors.transparent,
              child: InkWell(
                borderRadius: BorderRadius.circular(12),
                onTap: () => _handleItemTap(item),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 200),
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 12,
                  ),
                  decoration: BoxDecoration(
                    color: isSelected 
                        ? AppColors.primary.withOpacity(0.15)
                        : animation.value > 0 
                            ? AppColors.surfaceVariant.withOpacity(0.5)
                            : Colors.transparent,
                    borderRadius: BorderRadius.circular(12),
                    border: isSelected
                        ? Border.all(color: AppColors.primary.withOpacity(0.3))
                        : null,
                  ),
                  child: Row(
                    children: [
                      // Icon with background
                      Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: isSelected 
                              ? AppColors.primary
                              : AppColors.primary.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Icon(
                          item.icon,
                          color: isSelected 
                              ? AppColors.white
                              : AppColors.primary,
                          size: 20,
                        ),
                      ),
                      
                      if (!_isCollapsed) ...[
                        const SizedBox(width: 12),
                        // Label and badge
                        Expanded(
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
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
                              
                              // Badge
                              if (item.badge != null)
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 8,
                                    vertical: 2,
                                  ),
                                  decoration: BoxDecoration(
                                    color: AppColors.error,
                                    borderRadius: BorderRadius.circular(10),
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
                      ],
                    ],
                  ),
                ),
              ),
            ),
          ),
        );
      },
    );
  }

  void _handleItemTap(HybridNavItem item) {
    final timer = PerformanceMonitor().startTimer(
      'ui_hybrid_navigation_tap',
      category: 'navigation',
      metadata: {
        'route': item.route,
        'label': item.label,
      },
    );

    try {
      widget.onItemTap?.call(item);
    } finally {
      timer.stop();
    }
  }
}

/// Hybrid command bar for quick actions
class HybridCommandBar extends ConsumerWidget {
  final List<HybridCommandItem> items;
  final Function(HybridCommandItem)? onItemTap;
  final EdgeInsets? padding;
  final Color? backgroundColor;

  const HybridCommandBar({
    Key? key,
    required this.items,
    this.onItemTap,
    this.padding,
    this.backgroundColor,
  }) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final designSystem = ref.watch(currentDesignSystemProvider);
    final fluentTheme = ref.watch(fluentThemeProvider);

    if (designSystem == DesignSystem.fluent) {
      return fluent.CommandBar(
        primaryItems: items.map((item) => _buildFluentCommand(item)).toList(),
      );
    }

    return Container(
      padding: padding ?? const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      decoration: BoxDecoration(
        color: backgroundColor ?? AppColors.white,
        boxShadow: [
          BoxShadow(
            color: AppColors.shadow,
            offset: const Offset(0, 2),
            blurRadius: 8,
          ),
        ],
      ),
      child: Row(
        children: items
            .map((item) => _buildCommandButton(item))
            .expand((widget) => [widget, const SizedBox(width: 8)])
            .toList()
          ..removeLast(), // Remove last spacer
      ),
    );
  }

  fluent.CommandBarItem _buildFluentCommand(HybridCommandItem item) {
    return fluent.CommandBarItem(
      icon: Icon(item.icon),
      title: Text(item.label),
      onPressed: item.onPressed,
    );
  }

  Widget _buildCommandButton(HybridCommandItem item) {
    return IconButton(
      onPressed: item.onPressed,
      icon: Icon(
        item.icon,
        color: AppColors.primary,
      ),
      style: IconButton.styleFrom(
        backgroundColor: AppColors.primary.withOpacity(0.1),
        foregroundColor: AppColors.primary,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(8),
        ),
      ),
      tooltip: item.label,
    );
  }
}

/// Japanese-compliant breadcrumb navigation
class JapaneseBreadcrumb extends StatelessWidget {
  final List<BreadcrumbItem> items;
  final Function(BreadcrumbItem)? onItemTap;
  final IconData separatorIcon;
  final EdgeInsets? padding;

  const JapaneseBreadcrumb({
    Key? key,
    required this.items,
    this.onItemTap,
    this.separatorIcon = Icons.chevron_right,
    this.padding,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: padding ?? const EdgeInsets.symmetric(
        horizontal: 16,
        vertical: 12,
      ),
      child: Row(
        children: _buildBreadcrumbItems(),
      ),
    );
  }

  List<Widget> _buildBreadcrumbItems() {
    final widgets = <Widget>[];

    for (int i = 0; i < items.length; i++) {
      final item = items[i];
      final isLast = i == items.length - 1;

      // Add breadcrumb item
      widgets.add(
        Material(
          color: Colors.transparent,
          child: InkWell(
            onTap: !isLast ? () => onItemTap?.call(item) : null,
            borderRadius: BorderRadius.circular(6),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              child: Text(
                item.label,
                style: AppTextStyles.bodyMedium.copyWith(
                  color: isLast 
                      ? AppColors.textPrimary
                      : AppColors.primary,
                  fontWeight: isLast 
                      ? FontWeight.w600
                      : FontWeight.w500,
                ),
              ),
            ),
          ),
        ),
      );

      // Add separator (except for last item)
      if (!isLast) {
        widgets.add(
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4),
            child: Icon(
              separatorIcon,
              color: AppColors.textSecondary,
              size: 16,
            ),
          ),
        );
      }
    }

    return widgets;
  }
}

/// Data classes for navigation components

class HybridNavItem {
  final String route;
  final String label;
  final IconData icon;
  final String? badge;
  final bool enabled;

  const HybridNavItem({
    required this.route,
    required this.label,
    required this.icon,
    this.badge,
    this.enabled = true,
  });
}

class HybridCommandItem {
  final String label;
  final IconData icon;
  final VoidCallback? onPressed;

  const HybridCommandItem({
    required this.label,
    required this.icon,
    this.onPressed,
  });
}

class BreadcrumbItem {
  final String route;
  final String label;
  final Map<String, dynamic>? data;

  const BreadcrumbItem({
    required this.route,
    required this.label,
    this.data,
  });
}

/// Predefined Japanese navigation items for SalonX POS

class JapaneseNavItems {
  static const dashboard = HybridNavItem(
    route: '/dashboard',
    label: 'ダッシュボード', // Dashboard
    icon: Icons.dashboard,
  );

  static const appointments = HybridNavItem(
    route: '/appointments',
    label: '予約管理', // Appointment Management
    icon: Icons.calendar_today,
  );

  static const clients = HybridNavItem(
    route: '/clients',
    label: 'お客様管理', // Customer Management (culturally compliant)
    icon: Icons.people,
  );

  static const pos = HybridNavItem(
    route: '/pos',
    label: 'POS', // POS
    icon: Icons.point_of_sale,
  );

  static const inventory = HybridNavItem(
    route: '/inventory',
    label: '在庫管理', // Inventory Management
    icon: Icons.inventory,
  );

  static const staff = HybridNavItem(
    route: '/staff',
    label: 'スタッフ管理', // Staff Management
    icon: Icons.group,
  );

  static const reports = HybridNavItem(
    route: '/reports',
    label: 'レポート', // Reports
    icon: Icons.analytics,
  );

  static const settings = HybridNavItem(
    route: '/settings',
    label: '設定', // Settings
    icon: Icons.settings,
  );

  static List<HybridNavItem> get allItems => [
    dashboard,
    appointments,
    clients,
    pos,
    inventory,
    staff,
    reports,
    settings,
  ];
}

/// Predefined command items for POS operations

class POSCommandItems {
  static const newTransaction = HybridCommandItem(
    label: '新規取引', // New Transaction
    icon: Icons.add_shopping_cart,
  );

  static const holdTransaction = HybridCommandItem(
    label: '保留', // Hold Transaction
    icon: Icons.pause_circle,
  );

  static const voidTransaction = HybridCommandItem(
    label: '取消', // Void Transaction
    icon: Icons.cancel,
  );

  static const printReceipt = HybridCommandItem(
    label: 'レシート印刷', // Print Receipt
    icon: Icons.print,
  );

  static const cashDrawer = HybridCommandItem(
    label: 'キャッシュドロワー', // Cash Drawer
    icon: Icons.inbox,
  );

  static List<HybridCommandItem> get allItems => [
    newTransaction,
    holdTransaction,
    voidTransaction,
    printReceipt,
    cashDrawer,
  ];
}