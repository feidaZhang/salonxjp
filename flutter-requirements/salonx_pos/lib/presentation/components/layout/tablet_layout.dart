// SalonX POS Tablet Layout Components
// Responsive layout components optimized for tablet screens

import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_spacing.dart';
import '../../../infrastructure/performance/performance_monitor.dart';

/// Main tablet layout wrapper with responsive breakpoints
class TabletLayout extends StatelessWidget {
  final Widget child;
  final Color? backgroundColor;
  final EdgeInsets? padding;
  final bool safeArea;

  const TabletLayout({
    Key? key,
    required this.child,
    this.backgroundColor,
    this.padding,
    this.safeArea = true,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    Widget layout = Container(
      color: backgroundColor ?? AppColors.background,
      padding: padding,
      child: child,
    );

    if (safeArea) {
      layout = SafeArea(child: layout);
    }

    return layout;
  }
}

/// Two-panel layout for tablet screens (master-detail pattern)
class TabletSplitLayout extends StatefulWidget {
  final Widget leftPanel;
  final Widget rightPanel;
  final double leftPanelWidth;
  final bool leftPanelCollapsible;
  final bool showDivider;
  final Color? dividerColor;
  final Color? backgroundColor;
  final EdgeInsets? padding;

  const TabletSplitLayout({
    Key? key,
    required this.leftPanel,
    required this.rightPanel,
    this.leftPanelWidth = 400,
    this.leftPanelCollapsible = false,
    this.showDivider = true,
    this.dividerColor,
    this.backgroundColor,
    this.padding,
  }) : super(key: key);

  @override
  State<TabletSplitLayout> createState() => _TabletSplitLayoutState();
}

class _TabletSplitLayoutState extends State<TabletSplitLayout>
    with TickerProviderStateMixin {
  late AnimationController _animationController;
  late Animation<double> _leftPanelAnimation;
  bool _isLeftPanelVisible = true;

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      duration: const Duration(milliseconds: 300),
      vsync: this,
    );
    _leftPanelAnimation = CurvedAnimation(
      parent: _animationController,
      curve: Curves.easeInOut,
    );
    
    if (_isLeftPanelVisible) {
      _animationController.value = 1.0;
    }
  }

  @override
  void dispose() {
    _animationController.dispose();
    super.dispose();
  }

  void toggleLeftPanel() {
    if (!widget.leftPanelCollapsible) return;

    final timer = PerformanceMonitor().startTimer(
      'ui_panel_toggle',
      category: 'ui',
    );

    setState(() {
      _isLeftPanelVisible = !_isLeftPanelVisible;
      if (_isLeftPanelVisible) {
        _animationController.forward();
      } else {
        _animationController.reverse();
      }
    });

    timer.stop();
  }

  @override
  Widget build(BuildContext context) {
    return TabletLayout(
      backgroundColor: widget.backgroundColor,
      padding: widget.padding,
      child: Row(
        children: [
          if (widget.leftPanelCollapsible)
            AnimatedBuilder(
              animation: _leftPanelAnimation,
              builder: (context, child) {
                return SizedBox(
                  width: widget.leftPanelWidth * _leftPanelAnimation.value,
                  child: ClipRect(
                    child: Opacity(
                      opacity: _leftPanelAnimation.value,
                      child: widget.leftPanel,
                    ),
                  ),
                );
              },
            )
          else
            SizedBox(
              width: widget.leftPanelWidth,
              child: widget.leftPanel,
            ),
          
          if (widget.showDivider)
            Container(
              width: 1,
              color: widget.dividerColor ?? AppColors.borderColor,
            ),
          
          Expanded(
            child: Stack(
              children: [
                widget.rightPanel,
                if (widget.leftPanelCollapsible)
                  Positioned(
                    top: 16,
                    left: 16,
                    child: FloatingActionButton.small(
                      onPressed: toggleLeftPanel,
                      backgroundColor: AppColors.white,
                      foregroundColor: AppColors.primary,
                      elevation: 2,
                      child: Icon(
                        _isLeftPanelVisible 
                            ? Icons.chevron_left 
                            : Icons.chevron_right,
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Grid layout optimized for tablet screens
class TabletGrid extends StatelessWidget {
  final List<Widget> children;
  final int crossAxisCount;
  final double crossAxisSpacing;
  final double mainAxisSpacing;
  final double childAspectRatio;
  final EdgeInsets? padding;
  final ScrollPhysics? physics;

  const TabletGrid({
    Key? key,
    required this.children,
    this.crossAxisCount = 3,
    this.crossAxisSpacing = AppSpacing.medium,
    this.mainAxisSpacing = AppSpacing.medium,
    this.childAspectRatio = 1.0,
    this.padding,
    this.physics,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return GridView.builder(
      padding: padding ?? const EdgeInsets.all(AppSpacing.medium),
      physics: physics,
      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: crossAxisCount,
        crossAxisSpacing: crossAxisSpacing,
        mainAxisSpacing: mainAxisSpacing,
        childAspectRatio: childAspectRatio,
      ),
      itemCount: children.length,
      itemBuilder: (context, index) => children[index],
    );
  }
}

/// Responsive grid that adapts to screen size
class ResponsiveGrid extends StatelessWidget {
  final List<Widget> children;
  final double minItemWidth;
  final double maxItemWidth;
  final double itemHeight;
  final double spacing;
  final EdgeInsets? padding;
  final ScrollPhysics? physics;

  const ResponsiveGrid({
    Key? key,
    required this.children,
    this.minItemWidth = 300,
    this.maxItemWidth = 400,
    required this.itemHeight,
    this.spacing = AppSpacing.medium,
    this.padding,
    this.physics,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final availableWidth = constraints.maxWidth - (padding?.horizontal ?? 0);
        final crossAxisCount = _calculateCrossAxisCount(availableWidth);
        final itemWidth = (availableWidth - (spacing * (crossAxisCount - 1))) / crossAxisCount;
        
        return GridView.builder(
          padding: padding ?? const EdgeInsets.all(AppSpacing.medium),
          physics: physics,
          gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: crossAxisCount,
            crossAxisSpacing: spacing,
            mainAxisSpacing: spacing,
            childAspectRatio: itemWidth / itemHeight,
          ),
          itemCount: children.length,
          itemBuilder: (context, index) => children[index],
        );
      },
    );
  }

  int _calculateCrossAxisCount(double availableWidth) {
    if (availableWidth < minItemWidth) return 1;
    
    int count = (availableWidth / maxItemWidth).floor();
    while (count > 0) {
      final itemWidth = (availableWidth - (spacing * (count - 1))) / count;
      if (itemWidth >= minItemWidth) {
        return count;
      }
      count--;
    }
    
    return 1;
  }
}

/// Dashboard layout with header, sidebar, and content area
class TabletDashboardLayout extends StatelessWidget {
  final Widget? header;
  final Widget? sidebar;
  final Widget content;
  final double sidebarWidth;
  final double headerHeight;
  final bool showSidebar;
  final EdgeInsets? contentPadding;

  const TabletDashboardLayout({
    Key? key,
    this.header,
    this.sidebar,
    required this.content,
    this.sidebarWidth = 280,
    this.headerHeight = 80,
    this.showSidebar = true,
    this.contentPadding,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return TabletLayout(
      child: Column(
        children: [
          if (header != null)
            Container(
              height: headerHeight,
              decoration: BoxDecoration(
                color: AppColors.white,
                boxShadow: [
                  BoxShadow(
                    color: AppColors.black.withOpacity(0.05),
                    offset: const Offset(0, 2),
                    blurRadius: 8,
                  ),
                ],
              ),
              child: header,
            ),
          
          Expanded(
            child: Row(
              children: [
                if (showSidebar && sidebar != null)
                  Container(
                    width: sidebarWidth,
                    decoration: BoxDecoration(
                      color: AppColors.white,
                      border: Border(
                        right: BorderSide(color: AppColors.borderColor),
                      ),
                    ),
                    child: sidebar,
                  ),
                
                Expanded(
                  child: Container(
                    color: AppColors.background,
                    padding: contentPadding ?? const EdgeInsets.all(AppSpacing.large),
                    child: content,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Floating panel for modal content
class TabletFloatingPanel extends StatefulWidget {
  final Widget child;
  final String? title;
  final VoidCallback? onClose;
  final double width;
  final double? height;
  final EdgeInsets? padding;
  final bool showCloseButton;
  final bool draggable;

  const TabletFloatingPanel({
    Key? key,
    required this.child,
    this.title,
    this.onClose,
    this.width = 500,
    this.height,
    this.padding,
    this.showCloseButton = true,
    this.draggable = false,
  }) : super(key: key);

  @override
  State<TabletFloatingPanel> createState() => _TabletFloatingPanelState();
}

class _TabletFloatingPanelState extends State<TabletFloatingPanel>
    with SingleTickerProviderStateMixin {
  late AnimationController _animationController;
  late Animation<double> _scaleAnimation;
  late Animation<double> _opacityAnimation;

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      duration: const Duration(milliseconds: 300),
      vsync: this,
    );

    _scaleAnimation = CurvedAnimation(
      parent: _animationController,
      curve: Curves.easeOutBack,
    );

    _opacityAnimation = CurvedAnimation(
      parent: _animationController,
      curve: Curves.easeOut,
    );

    _animationController.forward();
  }

  @override
  void dispose() {
    _animationController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _animationController,
      builder: (context, child) {
        return Opacity(
          opacity: _opacityAnimation.value,
          child: Transform.scale(
            scale: _scaleAnimation.value,
            child: Container(
              width: widget.width,
              height: widget.height,
              decoration: BoxDecoration(
                color: AppColors.white,
                borderRadius: BorderRadius.circular(16),
                boxShadow: [
                  BoxShadow(
                    color: AppColors.black.withOpacity(0.2),
                    offset: const Offset(0, 8),
                    blurRadius: 24,
                    spreadRadius: 0,
                  ),
                ],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  if (widget.title != null || widget.showCloseButton)
                    _buildHeader(),
                  
                  Flexible(
                    child: Container(
                      padding: widget.padding ?? const EdgeInsets.all(AppSpacing.large),
                      child: widget.child,
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildHeader() {
    return Container(
      padding: const EdgeInsets.fromLTRB(AppSpacing.large, AppSpacing.medium, AppSpacing.medium, 0),
      child: Row(
        children: [
          if (widget.title != null)
            Expanded(
              child: Text(
                widget.title!,
                style: const TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w600,
                  color: AppColors.textPrimary,
                ),
              ),
            ),
          
          if (widget.showCloseButton)
            IconButton(
              onPressed: widget.onClose,
              icon: const Icon(Icons.close),
              iconSize: 24,
              color: AppColors.textSecondary,
            ),
        ],
      ),
    );
  }
}

/// Staggered grid layout for varied content sizes
class TabletStaggeredGrid extends StatelessWidget {
  final List<Widget> children;
  final int crossAxisCount;
  final double crossAxisSpacing;
  final double mainAxisSpacing;
  final EdgeInsets? padding;

  const TabletStaggeredGrid({
    Key? key,
    required this.children,
    this.crossAxisCount = 2,
    this.crossAxisSpacing = AppSpacing.medium,
    this.mainAxisSpacing = AppSpacing.medium,
    this.padding,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: padding ?? const EdgeInsets.all(AppSpacing.medium),
      child: LayoutBuilder(
        builder: (context, constraints) {
          final columnWidth = (constraints.maxWidth - 
              (crossAxisSpacing * (crossAxisCount - 1))) / crossAxisCount;
          
          final columns = List.generate(
            crossAxisCount, 
            (index) => <Widget>[],
          );

          // Distribute children across columns
          for (int i = 0; i < children.length; i++) {
            final columnIndex = i % crossAxisCount;
            columns[columnIndex].add(children[i]);
          }

          return Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: columns.asMap().entries.map((entry) {
              final index = entry.key;
              final columnChildren = entry.value;
              
              return SizedBox(
                width: columnWidth,
                child: Column(
                  children: columnChildren
                      .expand((widget) => [
                            widget,
                            if (columnChildren.last != widget)
                              SizedBox(height: mainAxisSpacing),
                          ])
                      .toList(),
                ),
              );
            }).expand((column) => [
              column,
              if (columns.last != columns[columns.indexOf(column)])
                SizedBox(width: crossAxisSpacing),
            ]).toList(),
          );
        },
      ),
    );
  }
}