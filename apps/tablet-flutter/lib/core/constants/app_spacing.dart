// SalonX POS Spacing System
// Consistent spacing and sizing for tablet-optimized layouts

import 'package:flutter/material.dart';

class AppSpacing {
  AppSpacing._();

  // Base spacing unit (8dp grid)
  static const double unit = 8.0;

  // Spacing Scale
  static const double xs = unit * 0.5;    // 4px
  static const double sm = unit * 1;      // 8px
  static const double md = unit * 2;      // 16px
  static const double lg = unit * 3;      // 24px
  static const double xl = unit * 4;      // 32px
  static const double xxl = unit * 5;     // 40px
  static const double xxxl = unit * 6;    // 48px

  // Semantic Spacing
  static const double tiny = xs;
  static const double small = sm;
  static const double medium = md;
  static const double large = lg;
  static const double xLarge = xl;
  static const double xxLarge = xxl;

  // Layout Specific
  static const double cardPadding = md;
  static const double screenPadding = lg;
  static const double sectionPadding = xl;
  
  // Component Spacing
  static const double buttonPadding = md;
  static const double inputPadding = md;
  static const double listItemPadding = md;
  static const double chipPadding = sm;
  
  // Gaps between elements
  static const double elementGap = md;
  static const double sectionGap = lg;
  static const double componentGap = sm;
  
  // Tablet-specific spacing
  static const double tabletMargin = xl;
  static const double tabletPadding = lg;
  static const double tabletGutter = md;

  // POS-specific spacing
  static const double posButtonPadding = lg;
  static const double posItemSpacing = md;
  static const double posPanelPadding = xl;

  // Border Radius Scale
  static const double radiusXs = 4.0;
  static const double radiusSm = 8.0;
  static const double radiusMd = 12.0;
  static const double radiusLg = 16.0;
  static const double radiusXl = 20.0;
  static const double radiusXxl = 24.0;

  // Component-specific radii
  static const double buttonRadius = radiusSm;
  static const double cardRadius = radiusMd;
  static const double modalRadius = radiusLg;
  static const double chipRadius = radiusXl;

  // Elevation Scale
  static const double elevation0 = 0.0;
  static const double elevation1 = 1.0;
  static const double elevation2 = 2.0;
  static const double elevation3 = 3.0;
  static const double elevation4 = 4.0;
  static const double elevation6 = 6.0;
  static const double elevation8 = 8.0;
  static const double elevation12 = 12.0;
  static const double elevation16 = 16.0;
  static const double elevation24 = 24.0;

  // Icon Sizes
  static const double iconXs = 16.0;
  static const double iconSm = 20.0;
  static const double iconMd = 24.0;
  static const double iconLg = 32.0;
  static const double iconXl = 48.0;
  static const double iconXxl = 64.0;

  // Avatar Sizes
  static const double avatarSm = 32.0;
  static const double avatarMd = 40.0;
  static const double avatarLg = 56.0;
  static const double avatarXl = 72.0;

  // Button Sizes
  static const double buttonHeightSm = 32.0;
  static const double buttonHeightMd = 40.0;
  static const double buttonHeightLg = 48.0;
  static const double buttonHeightXl = 56.0;

  static const double buttonMinWidth = 64.0;
  static const double buttonMinWidthLg = 120.0;

  // Input Field Sizes
  static const double inputHeight = 48.0;
  static const double inputHeightSm = 40.0;
  static const double inputHeightLg = 56.0;

  // Layout Dimensions
  static const double drawerWidth = 320.0;
  static const double railWidth = 80.0;
  static const double appBarHeight = 64.0;
  static const double bottomNavHeight = 80.0;
  static const double tabHeight = 48.0;

  // POS Layout Dimensions
  static const double posLeftPanelWidth = 300.0;
  static const double posRightPanelWidth = 360.0;
  static const double posButtonSize = 80.0;
  static const double posCalculatorButtonSize = 60.0;

  // Grid and List
  static const double gridSpacing = md;
  static const double listSpacing = sm;
  static const int gridCrossAxisCount = 4; // For tablet
  static const double gridChildAspectRatio = 1.2;

  // Animation Durations
  static const Duration animationFast = Duration(milliseconds: 150);
  static const Duration animationNormal = Duration(milliseconds: 300);
  static const Duration animationSlow = Duration(milliseconds: 500);

  // Edge Insets Shortcuts
  static const EdgeInsets paddingAll4 = EdgeInsets.all(xs);
  static const EdgeInsets paddingAll8 = EdgeInsets.all(sm);
  static const EdgeInsets paddingAll16 = EdgeInsets.all(md);
  static const EdgeInsets paddingAll24 = EdgeInsets.all(lg);
  static const EdgeInsets paddingAll32 = EdgeInsets.all(xl);

  static const EdgeInsets paddingH8 = EdgeInsets.symmetric(horizontal: sm);
  static const EdgeInsets paddingH16 = EdgeInsets.symmetric(horizontal: md);
  static const EdgeInsets paddingH24 = EdgeInsets.symmetric(horizontal: lg);

  static const EdgeInsets paddingV8 = EdgeInsets.symmetric(vertical: sm);
  static const EdgeInsets paddingV16 = EdgeInsets.symmetric(vertical: md);
  static const EdgeInsets paddingV24 = EdgeInsets.symmetric(vertical: lg);

  // Common padding combinations
  static const EdgeInsets cardPaddingAll = EdgeInsets.all(cardPadding);
  static const EdgeInsets screenPaddingAll = EdgeInsets.all(screenPadding);
  static const EdgeInsets buttonPaddingAll = EdgeInsets.all(buttonPadding);

  static const EdgeInsets cardPaddingH = EdgeInsets.symmetric(horizontal: cardPadding);
  static const EdgeInsets screenPaddingH = EdgeInsets.symmetric(horizontal: screenPadding);

  // Safe area padding
  static const EdgeInsets safePadding = EdgeInsets.only(
    top: lg,
    bottom: lg,
    left: screenPadding,
    right: screenPadding,
  );

  // Utility Methods

  /// Get responsive spacing based on screen width
  static double getResponsiveSpacing(double baseSpacing, double screenWidth) {
    if (screenWidth < 768) {
      return baseSpacing * 0.8; // Smaller spacing on small tablets
    } else if (screenWidth > 1024) {
      return baseSpacing * 1.2; // Larger spacing on large tablets
    }
    return baseSpacing;
  }

  /// Get grid cross axis count based on screen width
  static int getGridCrossAxisCount(double screenWidth) {
    if (screenWidth < 600) {
      return 2;
    } else if (screenWidth < 900) {
      return 3;
    } else if (screenWidth < 1200) {
      return 4;
    } else {
      return 5;
    }
  }

  /// Get appropriate padding for screen size
  static EdgeInsets getScreenPadding(double screenWidth) {
    final padding = getResponsiveSpacing(screenPadding, screenWidth);
    return EdgeInsets.all(padding);
  }

  /// Get appropriate card padding for screen size
  static EdgeInsets getCardPadding(double screenWidth) {
    final padding = getResponsiveSpacing(cardPadding, screenWidth);
    return EdgeInsets.all(padding);
  }

  /// Get SizedBox with standard spacing
  static Widget verticalSpace(double height) => SizedBox(height: height);
  static Widget horizontalSpace(double width) => SizedBox(width: width);

  // Standard spacing widgets
  static Widget get verticalSpaceXs => verticalSpace(xs);
  static Widget get verticalSpaceSm => verticalSpace(sm);
  static Widget get verticalSpaceMd => verticalSpace(md);
  static Widget get verticalSpaceLg => verticalSpace(lg);
  static Widget get verticalSpaceXl => verticalSpace(xl);

  static Widget get horizontalSpaceXs => horizontalSpace(xs);
  static Widget get horizontalSpaceSm => horizontalSpace(sm);
  static Widget get horizontalSpaceMd => horizontalSpace(md);
  static Widget get horizontalSpaceLg => horizontalSpace(lg);
  static Widget get horizontalSpaceXl => horizontalSpace(xl);
}