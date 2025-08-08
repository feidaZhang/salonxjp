// SalonX POS Responsive Tablet Layouts
// Adaptive layouts for different tablet sizes and orientations with Japanese UI optimization

import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_spacing.dart';
import '../../infrastructure/performance/performance_monitor.dart';

/// Tablet screen size categories
enum TabletScreenSize {
  small,      // 10" tablets (1024x768, 1280x800)
  medium,     // 11" tablets (1668x2224, 1620x2160) 
  large,      // 12.9" tablets (2048x2732)
  extraLarge, // 13"+ tablets and desktop
}

/// Screen orientation with tablet-specific considerations
enum ScreenOrientation {
  portrait,   // Taller than wide
  landscape,  // Wider than tall
  square,     // Nearly square aspect ratio
}

/// Layout density for different use cases
enum LayoutDensity {
  compact,    // Maximum content, minimal spacing
  comfortable, // Balanced content and spacing
  spacious,   // Maximum comfort, generous spacing
}

/// Responsive layout configuration
class ResponsiveConfig {
  final TabletScreenSize screenSize;
  final ScreenOrientation orientation;
  final LayoutDensity density;
  final double screenWidth;
  final double screenHeight;
  final double devicePixelRatio;

  const ResponsiveConfig({
    required this.screenSize,
    required this.orientation,
    required this.density,
    required this.screenWidth,
    required this.screenHeight,
    required this.devicePixelRatio,
  });

  /// Calculate responsive breakpoints
  static ResponsiveConfig fromMediaQuery(MediaQueryData mediaQuery) {
    final size = mediaQuery.size;
    final width = size.width;
    final height = size.height;
    final devicePixelRatio = mediaQuery.devicePixelRatio;
    
    // Determine screen size based on diagonal inches (approximated)
    final diagonal = _calculateDiagonal(width, height, devicePixelRatio);
    final screenSize = _getScreenSizeFromDiagonal(diagonal);
    
    // Determine orientation
    final orientation = width > height * 1.2 
        ? ScreenOrientation.landscape 
        : width < height * 0.8
            ? ScreenOrientation.portrait
            : ScreenOrientation.square;
    
    // Default to comfortable density (can be overridden by user preference)
    const density = LayoutDensity.comfortable;
    
    return ResponsiveConfig(
      screenSize: screenSize,
      orientation: orientation,
      density: density,
      screenWidth: width,
      screenHeight: height,
      devicePixelRatio: devicePixelRatio,
    );
  }

  static double _calculateDiagonal(double width, double height, double devicePixelRatio) {
    // Rough approximation of diagonal inches based on screen resolution
    final physicalWidth = width / devicePixelRatio;
    final physicalHeight = height / devicePixelRatio;
    final diagonal = math.sqrt(physicalWidth * physicalWidth + physicalHeight * physicalHeight);
    return diagonal / 160 * 2.54; // Convert to approximate inches
  }

  static TabletScreenSize _getScreenSizeFromDiagonal(double diagonal) {
    if (diagonal < 10.5) return TabletScreenSize.small;
    if (diagonal < 12.0) return TabletScreenSize.medium;
    if (diagonal < 13.5) return TabletScreenSize.large;
    return TabletScreenSize.extraLarge;
  }

  /// Get navigation panel width based on configuration
  double get navigationPanelWidth {
    switch (screenSize) {
      case TabletScreenSize.small:
        return orientation == ScreenOrientation.landscape ? 280 : 240;
      case TabletScreenSize.medium:
        return orientation == ScreenOrientation.landscape ? 320 : 280;
      case TabletScreenSize.large:
        return orientation == ScreenOrientation.landscape ? 360 : 320;
      case TabletScreenSize.extraLarge:
        return orientation == ScreenOrientation.landscape ? 400 : 360;
    }
  }

  /// Get content padding based on density
  EdgeInsets get contentPadding {
    switch (density) {
      case LayoutDensity.compact:
        return const EdgeInsets.all(AppSpacing.small);
      case LayoutDensity.comfortable:
        return const EdgeInsets.all(AppSpacing.medium);
      case LayoutDensity.spacious:
        return const EdgeInsets.all(AppSpacing.large);
    }
  }

  /// Get grid column count for master-detail layouts
  int get masterDetailColumns {
    switch (orientation) {
      case ScreenOrientation.portrait:
        return screenSize == TabletScreenSize.small ? 1 : 2;
      case ScreenOrientation.landscape:
        return screenSize == TabletScreenSize.small ? 2 : 3;
      case ScreenOrientation.square:
        return 2;
    }
  }

  /// Check if screen supports split view
  bool get supportsSplitView {
    return screenWidth >= 768; // Minimum width for comfortable split view
  }

  /// Get breakpoints for responsive design
  Map<String, double> get breakpoints => {
    'xs': 0,    // All tablets
    'sm': 768,  // Medium tablets and up
    'md': 1024, // Large tablets and up
    'lg': 1366, // Extra large tablets and up
    'xl': 1920, // Desktop and up
  };
}

/// Master responsive layout wrapper
class ResponsiveTabletLayout extends ConsumerWidget {
  final Widget child;
  final bool enablePerformanceMonitoring;

  const ResponsiveTabletLayout({
    Key? key,
    required this.child,
    this.enablePerformanceMonitoring = true,
  }) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final mediaQuery = MediaQuery.of(context);
        final config = ResponsiveConfig.fromMediaQuery(mediaQuery);
        
        // Provide configuration to child widgets
        return ResponsiveConfigProvider(
          config: config,
          child: _buildOptimizedLayout(config),
        );
      },
    );
  }

  Widget _buildOptimizedLayout(ResponsiveConfig config) {
    if (enablePerformanceMonitoring) {
      return PerformanceOptimizedLayout(
        config: config,
        child: child,
      );
    }
    return child;
  }
}

/// Performance-optimized layout wrapper
class PerformanceOptimizedLayout extends StatefulWidget {
  final ResponsiveConfig config;
  final Widget child;

  const PerformanceOptimizedLayout({
    Key? key,
    required this.config,
    required this.child,
  }) : super(key: key);

  @override
  State<PerformanceOptimizedLayout> createState() => _PerformanceOptimizedLayoutState();
}

class _PerformanceOptimizedLayoutState extends State<PerformanceOptimizedLayout> {
  late final PerformanceTimer _layoutTimer;

  @override
  void initState() {
    super.initState();
    _layoutTimer = PerformanceMonitor().startTimer(
      'layout_render',
      category: 'ui',
      metadata: {
        'screen_size': widget.config.screenSize.name,
        'orientation': widget.config.orientation.name,
        'density': widget.config.density.name,
      },
    );
  }

  @override
  void dispose() {
    _layoutTimer.stop();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return widget.child;
  }
}

/// Provider for responsive configuration
class ResponsiveConfigProvider extends InheritedWidget {
  final ResponsiveConfig config;

  const ResponsiveConfigProvider({
    Key? key,
    required this.config,
    required Widget child,
  }) : super(key: key, child: child);

  static ResponsiveConfig? of(BuildContext context) {
    return context.dependOnInheritedWidgetOfExactType<ResponsiveConfigProvider>()?.config;
  }

  @override
  bool updateShouldNotify(ResponsiveConfigProvider oldWidget) {
    return config != oldWidget.config;
  }
}

/// Adaptive dashboard layout for tablets
class AdaptiveDashboardLayout extends StatelessWidget {
  final Widget? navigationPanel;
  final Widget? headerPanel;
  final Widget contentPanel;
  final Widget? bottomPanel;
  final bool collapsibleNavigation;
  final bool persistentNavigation;

  const AdaptiveDashboardLayout({
    Key? key,
    this.navigationPanel,
    this.headerPanel,
    required this.contentPanel,
    this.bottomPanel,
    this.collapsibleNavigation = true,
    this.persistentNavigation = true,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final config = ResponsiveConfigProvider.of(context);
    if (config == null) {
      return contentPanel; // Fallback if no config
    }

    return _buildAdaptiveLayout(config);
  }

  Widget _buildAdaptiveLayout(ResponsiveConfig config) {
    switch (config.orientation) {
      case ScreenOrientation.landscape:
        return _buildLandscapeLayout(config);
      case ScreenOrientation.portrait:
        return _buildPortraitLayout(config);
      case ScreenOrientation.square:
        return _buildSquareLayout(config);
    }
  }

  Widget _buildLandscapeLayout(ResponsiveConfig config) {
    return Row(
      children: [
        // Navigation panel (left side in landscape)
        if (navigationPanel != null && config.supportsSplitView)
          Container(
            width: config.navigationPanelWidth,
            child: navigationPanel!,
          ),
        
        // Main content area
        Expanded(
          child: Column(
            children: [
              // Header panel
              if (headerPanel != null)
                headerPanel!,
              
              // Content panel
              Expanded(
                child: Container(
                  padding: config.contentPadding,
                  child: contentPanel,
                ),
              ),
              
              // Bottom panel
              if (bottomPanel != null)
                bottomPanel!,
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildPortraitLayout(ResponsiveConfig config) {
    return Column(
      children: [
        // Header panel with navigation toggle
        if (headerPanel != null || navigationPanel != null)
          _buildPortraitHeader(config),
        
        // Main content
        Expanded(
          child: Container(
            padding: config.contentPadding,
            child: contentPanel,
          ),
        ),
        
        // Bottom navigation (for portrait mode)
        if (bottomPanel != null || navigationPanel != null)
          bottomPanel ?? _buildBottomNavigation(),
      ],
    );
  }

  Widget _buildSquareLayout(ResponsiveConfig config) {
    // For square layouts, use a flexible approach
    if (config.screenWidth >= 1024) {
      return _buildLandscapeLayout(config); // Use landscape for larger squares
    } else {
      return _buildPortraitLayout(config); // Use portrait for smaller squares
    }
  }

  Widget _buildPortraitHeader(ResponsiveConfig config) {
    return Container(
      height: 80,
      decoration: BoxDecoration(
        color: AppColors.white,
        boxShadow: [
          BoxShadow(
            color: AppColors.shadow,
            offset: const Offset(0, 2),
            blurRadius: 8,
          ),
        ],
      ),
      child: Row(
        children: [
          // Navigation menu button
          if (navigationPanel != null)
            IconButton(
              icon: const Icon(Icons.menu),
              onPressed: () => _showNavigationDrawer(context),
              color: AppColors.primary,
            ),
          
          // Header content
          if (headerPanel != null)
            Expanded(child: headerPanel!),
        ],
      ),
    );
  }

  Widget _buildBottomNavigation() {
    return Container(
      height: 70,
      decoration: BoxDecoration(
        color: AppColors.white,
        boxShadow: [
          BoxShadow(
            color: AppColors.shadow,
            offset: const Offset(0, -2),
            blurRadius: 8,
          ),
        ],
      ),
      child: const Center(
        child: Text(
          'Navigation',
          style: TextStyle(color: AppColors.textSecondary),
        ),
      ),
    );
  }

  void _showNavigationDrawer(BuildContext context) {
    if (navigationPanel == null) return;
    
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => Container(
        height: MediaQuery.of(context).size.height * 0.8,
        decoration: const BoxDecoration(
          color: AppColors.white,
          borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
        ),
        child: navigationPanel!,
      ),
    );
  }
}

/// Master-detail layout optimized for tablets
class AdaptiveMasterDetailLayout extends StatelessWidget {
  final Widget masterPanel;
  final Widget detailPanel;
  final double? masterPanelWidth;
  final bool collapsibleMaster;
  final EdgeInsets? padding;

  const AdaptiveMasterDetailLayout({
    Key? key,
    required this.masterPanel,
    required this.detailPanel,
    this.masterPanelWidth,
    this.collapsibleMaster = true,
    this.padding,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final config = ResponsiveConfigProvider.of(context);
    if (config == null) {
      return detailPanel; // Fallback
    }

    if (!config.supportsSplitView) {
      return _buildStackedLayout(config);
    }

    return _buildSplitLayout(config);
  }

  Widget _buildSplitLayout(ResponsiveConfig config) {
    final effectiveWidth = masterPanelWidth ?? (config.screenWidth * 0.35);
    
    return Row(
      children: [
        // Master panel
        Container(
          width: effectiveWidth,
          decoration: BoxDecoration(
            color: AppColors.white,
            border: Border(
              right: BorderSide(color: AppColors.outline.withOpacity(0.2)),
            ),
          ),
          child: masterPanel,
        ),
        
        // Detail panel
        Expanded(
          child: Container(
            color: AppColors.background,
            padding: padding ?? config.contentPadding,
            child: detailPanel,
          ),
        ),
      ],
    );
  }

  Widget _buildStackedLayout(ResponsiveConfig config) {
    // For smaller screens, show only detail with navigation back to master
    return Stack(
      children: [
        detailPanel,
        
        // Floating action button to show master
        Positioned(
          top: 16,
          left: 16,
          child: FloatingActionButton.small(
            onPressed: () => _showMasterPanel(context, config),
            backgroundColor: AppColors.primary,
            child: const Icon(Icons.list, color: AppColors.white),
          ),
        ),
      ],
    );
  }

  void _showMasterPanel(BuildContext context, ResponsiveConfig config) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => Container(
        height: config.screenHeight * 0.8,
        decoration: const BoxDecoration(
          color: AppColors.white,
          borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
        ),
        child: Column(
          children: [
            // Handle bar
            Container(
              margin: const EdgeInsets.symmetric(vertical: 12),
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: AppColors.surfaceVariant,
                borderRadius: BorderRadius.circular(2),
              ),
            ),
            
            // Master panel content
            Expanded(child: masterPanel),
          ],
        ),
      ),
    );
  }
}

/// Grid layout that adapts to screen size
class AdaptiveGridLayout extends StatelessWidget {
  final List<Widget> children;
  final double minItemWidth;
  final double maxItemWidth;
  final double itemHeight;
  final EdgeInsets? padding;
  final double spacing;

  const AdaptiveGridLayout({
    Key? key,
    required this.children,
    this.minItemWidth = 300,
    this.maxItemWidth = 400,
    required this.itemHeight,
    this.padding,
    this.spacing = AppSpacing.medium,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final config = ResponsiveConfigProvider.of(context);
    if (config == null) {
      return _buildFallbackGrid();
    }

    return _buildAdaptiveGrid(config);
  }

  Widget _buildAdaptiveGrid(ResponsiveConfig config) {
    final availableWidth = config.screenWidth - (padding?.horizontal ?? 0);
    final crossAxisCount = _calculateCrossAxisCount(availableWidth, config);
    final itemWidth = (availableWidth - (spacing * (crossAxisCount - 1))) / crossAxisCount;
    
    return GridView.builder(
      padding: padding ?? config.contentPadding,
      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: crossAxisCount,
        crossAxisSpacing: spacing,
        mainAxisSpacing: spacing,
        childAspectRatio: itemWidth / itemHeight,
      ),
      itemCount: children.length,
      itemBuilder: (context, index) => children[index],
    );
  }

  Widget _buildFallbackGrid() {
    return GridView.builder(
      padding: padding ?? const EdgeInsets.all(AppSpacing.medium),
      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        crossAxisSpacing: spacing,
        mainAxisSpacing: spacing,
        childAspectRatio: maxItemWidth / itemHeight,
      ),
      itemCount: children.length,
      itemBuilder: (context, index) => children[index],
    );
  }

  int _calculateCrossAxisCount(double availableWidth, ResponsiveConfig config) {
    // Calculate based on minimum item width first
    int count = (availableWidth / minItemWidth).floor();
    
    // Adjust based on screen size and orientation
    switch (config.screenSize) {
      case TabletScreenSize.small:
        count = config.orientation == ScreenOrientation.landscape 
            ? math.min(count, 3) : math.min(count, 2);
        break;
      case TabletScreenSize.medium:
        count = config.orientation == ScreenOrientation.landscape 
            ? math.min(count, 4) : math.min(count, 3);
        break;
      case TabletScreenSize.large:
        count = config.orientation == ScreenOrientation.landscape 
            ? math.min(count, 5) : math.min(count, 4);
        break;
      case TabletScreenSize.extraLarge:
        count = config.orientation == ScreenOrientation.landscape 
            ? math.min(count, 6) : math.min(count, 5);
        break;
    }
    
    // Ensure minimum of 1
    return math.max(count, 1);
  }
}

/// Responsive breakpoint utilities
class ResponsiveBreakpoints {
  static bool isSmallTablet(ResponsiveConfig config) {
    return config.screenSize == TabletScreenSize.small;
  }

  static bool isMediumTablet(ResponsiveConfig config) {
    return config.screenSize == TabletScreenSize.medium;
  }

  static bool isLargeTablet(ResponsiveConfig config) {
    return config.screenSize == TabletScreenSize.large;
  }

  static bool isExtraLargeTablet(ResponsiveConfig config) {
    return config.screenSize == TabletScreenSize.extraLarge;
  }

  static bool isLandscape(ResponsiveConfig config) {
    return config.orientation == ScreenOrientation.landscape;
  }

  static bool isPortrait(ResponsiveConfig config) {
    return config.orientation == ScreenOrientation.portrait;
  }

  static bool supportsSidebar(ResponsiveConfig config) {
    return config.supportsSplitView;
  }

  static bool needsCompactLayout(ResponsiveConfig config) {
    return config.screenSize == TabletScreenSize.small && 
           config.orientation == ScreenOrientation.portrait;
  }
}

