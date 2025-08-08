// SalonX POS Tablet Navigation Components
// Tablet-optimized navigation with Japanese cultural elements

import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_text_styles.dart';
import '../../../core/constants/app_spacing.dart';
import '../../../infrastructure/performance/performance_monitor.dart';

/// Main navigation drawer for tablet
class TabletNavigationDrawer extends StatefulWidget {
  final List<TabletNavItem> items;
  final String? currentRoute;
  final Function(TabletNavItem)? onItemTap;
  final Widget? header;
  final Widget? footer;
  final double width;
  final bool collapsible;

  const TabletNavigationDrawer({
    Key? key,
    required this.items,
    this.currentRoute,
    this.onItemTap,
    this.header,
    this.footer,
    this.width = 280,
    this.collapsible = false,
  }) : super(key: key);

  @override
  State<TabletNavigationDrawer> createState() => _TabletNavigationDrawerState();
}

class _TabletNavigationDrawerState extends State<TabletNavigationDrawer>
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
    return AnimatedContainer(
      duration: const Duration(milliseconds: 300),
      width: _isCollapsed ? 80 : widget.width,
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
          if (widget.header != null) widget.header!,
          
          if (widget.collapsible)
            Container(
              padding: const EdgeInsets.all(AppSpacing.medium),
              child: Align(
                alignment: _isCollapsed ? Alignment.center : Alignment.centerRight,
                child: IconButton(
                  onPressed: _toggleCollapse,
                  icon: Icon(
                    _isCollapsed ? Icons.menu : Icons.menu_open,
                    color: AppColors.textSecondary,
                  ),
                ),
              ),
            ),
          
          Expanded(
            child: ListView.builder(
              itemCount: widget.items.length,
              itemBuilder: (context, index) {
                final item = widget.items[index];
                return _buildNavItem(item);
              },
            ),
          ),
          
          if (widget.footer != null) widget.footer!,
        ],
      ),
    );
  }

  Widget _buildNavItem(TabletNavItem item) {
    final isSelected = item.route == widget.currentRoute;
    final animation = _itemAnimations[item.route]!;

    return AnimatedBuilder(
      animation: animation,
      builder: (context, child) {
        return MouseRegion(
          onEnter: (_) => animation.forward(),
          onExit: (_) => animation.reverse(),
          child: Container(
            margin: const EdgeInsets.symmetric(
              horizontal: AppSpacing.small,
              vertical: 2,
            ),
            child: Material(
              color: Colors.transparent,
              child: InkWell(
                borderRadius: BorderRadius.circular(12),
                onTap: () => _handleItemTap(item),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 200),
                  padding: const EdgeInsets.symmetric(
                    horizontal: AppSpacing.medium,
                    vertical: AppSpacing.medium,
                  ),
                  decoration: BoxDecoration(
                    color: isSelected 
                        ? AppColors.primary.withOpacity(0.1)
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
                      Icon(
                        item.icon,
                        color: isSelected 
                            ? AppColors.primary
                            : AppColors.textSecondary,
                        size: 24,
                      ),
                      
                      if (!_isCollapsed) ...[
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
                      
                      if (item.badge != null && !_isCollapsed)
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
                            ),
                          ),
                        ),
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

  void _handleItemTap(TabletNavItem item) {
    final timer = PerformanceMonitor().startTimer(
      'ui_navigation_tap',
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

/// Bottom tab bar for tablet
class TabletBottomNavigation extends StatelessWidget {
  final List<TabletNavItem> items;
  final String? currentRoute;
  final Function(TabletNavItem)? onItemTap;
  final Color? backgroundColor;
  final double height;

  const TabletBottomNavigation({
    Key? key,
    required this.items,
    this.currentRoute,
    this.onItemTap,
    this.backgroundColor,
    this.height = 80,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Container(
      height: height,
      decoration: BoxDecoration(
        color: backgroundColor ?? AppColors.white,
        boxShadow: [
          BoxShadow(
            color: AppColors.black.withOpacity(0.05),
            offset: const Offset(0, -2),
            blurRadius: 8,
          ),
        ],
      ),
      child: Row(
        children: items.map((item) => _buildBottomNavItem(item)).toList(),
      ),
    );
  }

  Widget _buildBottomNavItem(TabletNavItem item) {
    final isSelected = item.route == currentRoute;

    return Expanded(
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: () => onItemTap?.call(item),
          child: Container(
            padding: const EdgeInsets.symmetric(vertical: AppSpacing.medium),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Stack(
                  children: [
                    Icon(
                      item.icon,
                      color: isSelected 
                          ? AppColors.primary
                          : AppColors.textSecondary,
                      size: 28,
                    ),
                    
                    if (item.badge != null)
                      Positioned(
                        right: -6,
                        top: -6,
                        child: Container(
                          padding: const EdgeInsets.all(6),
                          decoration: BoxDecoration(
                            color: AppColors.error,
                            shape: BoxShape.circle,
                          ),
                          constraints: const BoxConstraints(
                            minWidth: 18,
                            minHeight: 18,
                          ),
                          child: Text(
                            item.badge!,
                            style: AppTextStyles.bodySmall.copyWith(
                              color: AppColors.white,
                              fontSize: 10,
                              fontWeight: FontWeight.w600,
                            ),
                            textAlign: TextAlign.center,
                          ),
                        ),
                      ),
                  ],
                ),
                
                const SizedBox(height: 4),
                
                Text(
                  item.label,
                  style: AppTextStyles.bodySmall.copyWith(
                    color: isSelected 
                        ? AppColors.primary
                        : AppColors.textSecondary,
                    fontWeight: isSelected 
                        ? FontWeight.w600
                        : FontWeight.w500,
                  ),
                  textAlign: TextAlign.center,
                  overflow: TextOverflow.ellipsis,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Breadcrumb navigation for nested screens
class TabletBreadcrumb extends StatelessWidget {
  final List<BreadcrumbItem> items;
  final Function(BreadcrumbItem)? onItemTap;
  final IconData separatorIcon;
  final Color? textColor;
  final EdgeInsets? padding;

  const TabletBreadcrumb({
    Key? key,
    required this.items,
    this.onItemTap,
    this.separatorIcon = Icons.chevron_right,
    this.textColor,
    this.padding,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: padding ?? const EdgeInsets.symmetric(
        horizontal: AppSpacing.large,
        vertical: AppSpacing.medium,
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
        InkWell(
          onTap: !isLast ? () => onItemTap?.call(item) : null,
          borderRadius: BorderRadius.circular(4),
          child: Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: 4,
              vertical: 2,
            ),
            child: Text(
              item.label,
              style: AppTextStyles.bodyMedium.copyWith(
                color: isLast 
                    ? textColor ?? AppColors.textPrimary
                    : AppColors.primary,
                fontWeight: isLast 
                    ? FontWeight.w600
                    : FontWeight.w500,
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

/// Tab bar for tablet screens
class TabletTabBar extends StatefulWidget {
  final List<TabletTab> tabs;
  final int initialIndex;
  final Function(int)? onTabChanged;
  final Color? backgroundColor;
  final Color? indicatorColor;
  final EdgeInsets? padding;

  const TabletTabBar({
    Key? key,
    required this.tabs,
    this.initialIndex = 0,
    this.onTabChanged,
    this.backgroundColor,
    this.indicatorColor,
    this.padding,
  }) : super(key: key);

  @override
  State<TabletTabBar> createState() => _TabletTabBarState();
}

class _TabletTabBarState extends State<TabletTabBar>
    with TickerProviderStateMixin {
  late int _currentIndex;
  late AnimationController _indicatorController;

  @override
  void initState() {
    super.initState();
    _currentIndex = widget.initialIndex;
    _indicatorController = AnimationController(
      duration: const Duration(milliseconds: 300),
      vsync: this,
    );
  }

  @override
  void dispose() {
    _indicatorController.dispose();
    super.dispose();
  }

  void _handleTabTap(int index) {
    if (index == _currentIndex) return;

    setState(() {
      _currentIndex = index;
    });

    _indicatorController.reset();
    _indicatorController.forward();
    
    widget.onTabChanged?.call(index);
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: widget.padding ?? const EdgeInsets.symmetric(
        horizontal: AppSpacing.large,
      ),
      decoration: BoxDecoration(
        color: widget.backgroundColor ?? AppColors.white,
        border: Border(
          bottom: BorderSide(
            color: AppColors.outline,
            width: 1,
          ),
        ),
      ),
      child: Row(
        children: widget.tabs.asMap().entries.map((entry) {
          final index = entry.key;
          final tab = entry.value;
          final isSelected = index == _currentIndex;

          return _buildTab(tab, index, isSelected);
        }).toList(),
      ),
    );
  }

  Widget _buildTab(TabletTab tab, int index, bool isSelected) {
    return Expanded(
      child: InkWell(
        onTap: () => _handleTabTap(index),
        child: Container(
          padding: const EdgeInsets.symmetric(
            vertical: AppSpacing.medium,
          ),
          decoration: BoxDecoration(
            border: isSelected
                ? Border(
                    bottom: BorderSide(
                      color: widget.indicatorColor ?? AppColors.primary,
                      width: 3,
                    ),
                  )
                : null,
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (tab.icon != null)
                Icon(
                  tab.icon,
                  color: isSelected 
                      ? AppColors.primary
                      : AppColors.textSecondary,
                  size: 24,
                ),
              
              if (tab.icon != null) const SizedBox(height: 4),
              
              Text(
                tab.label,
                style: AppTextStyles.bodyMedium.copyWith(
                  color: isSelected 
                      ? AppColors.primary
                      : AppColors.textSecondary,
                  fontWeight: isSelected 
                      ? FontWeight.w600
                      : FontWeight.w500,
                ),
                textAlign: TextAlign.center,
                overflow: TextOverflow.ellipsis,
              ),
              
              if (tab.badge != null)
                Container(
                  margin: const EdgeInsets.only(top: 4),
                  padding: const EdgeInsets.symmetric(
                    horizontal: 8,
                    vertical: 2,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.error,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Text(
                    tab.badge!,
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
    );
  }
}

/// Navigation item data class
class TabletNavItem {
  final String route;
  final String label;
  final IconData icon;
  final String? badge;
  final bool enabled;

  const TabletNavItem({
    required this.route,
    required this.label,
    required this.icon,
    this.badge,
    this.enabled = true,
  });
}

/// Breadcrumb item data class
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

/// Tab data class
class TabletTab {
  final String label;
  final IconData? icon;
  final String? badge;

  const TabletTab({
    required this.label,
    this.icon,
    this.badge,
  });
}