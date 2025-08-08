// SalonX POS UI Components Library
// Tablet-optimized components with Japanese cultural compliance

// Buttons
export 'buttons/tablet_button.dart';

// Cards
export 'cards/tablet_card.dart';

// Input Fields
export 'input/tablet_input_field.dart';

// Layout Components
export 'layout/tablet_layout.dart';

// Navigation Components
export 'navigation/tablet_navigation.dart';

/// UI Components Library for SalonX POS
/// 
/// This library provides a comprehensive set of tablet-optimized UI components
/// designed specifically for Japanese salon operations. All components include:
/// 
/// - **Tablet Optimization**: Sized and spaced for 10-13" tablet screens
/// - **Japanese Cultural Compliance**: Proper terminology (お客様) and formatting
/// - **Performance Monitoring**: Built-in performance tracking
/// - **Accessibility**: Full screen reader and keyboard navigation support
/// - **Responsive Design**: Adapts to different tablet orientations
/// 
/// ## Core Components
/// 
/// ### Buttons
/// - `TabletButton`: Multi-size button with Japanese loading states
/// - Various button types: primary, secondary, danger, success, ghost
/// - Built-in press animations and accessibility support
/// 
/// ### Cards
/// - `TabletCard`: Flexible card component with header/footer support
/// - `ClientCard`: Specialized card for client information display
/// - `AppointmentCard`: Specialized card for appointment information
/// 
/// ### Input Fields
/// - `TabletInputField`: Base input with Japanese text support
/// - `JapaneseNameInput`: Name input with furigana validation
/// - `JapanesePhoneInput`: Phone input with Japanese number formatting
/// - `CurrencyInput`: Yen currency input with comma formatting
/// 
/// ### Layout
/// - `TabletLayout`: Main layout wrapper with safe area
/// - `TabletSplitLayout`: Master-detail layout pattern
/// - `TabletDashboardLayout`: Dashboard with header/sidebar/content
/// - `ResponsiveGrid`: Auto-sizing grid for variable content
/// 
/// ### Navigation
/// - `TabletNavigationDrawer`: Collapsible sidebar navigation
/// - `TabletBottomNavigation`: Bottom tab bar for main sections
/// - `TabletBreadcrumb`: Breadcrumb navigation for deep navigation
/// - `TabletTabBar`: Tab bar for content organization
/// 
/// ## Usage Examples
/// 
/// ```dart
/// // Basic button usage
/// TabletButton(
///   text: 'お客様登録',
///   type: TabletButtonType.primary,
///   size: TabletButtonSize.large,
///   onPressed: () => _registerClient(),
/// )
/// 
/// // Client information card
/// ClientCard(
///   clientName: '田中 太郎 様',
///   phoneNumber: '090-1234-5678',
///   totalVisits: 5,
///   totalSpent: 25000,
///   onTap: () => _viewClientDetails(),
/// )
/// 
/// // Japanese name input
/// JapaneseNameInput(
///   label: '名前（姓）',
///   controller: _familyNameController,
///   isRequired: true,
///   validator: _validateFamilyName,
/// )
/// 
/// // Split layout for master-detail view
/// TabletSplitLayout(
///   leftPanel: ClientListView(),
///   rightPanel: ClientDetailsView(),
///   leftPanelWidth: 400,
///   leftPanelCollapsible: true,
/// )
/// ```
/// 
/// ## Design System Integration
/// 
/// All components follow the SalonX design system:
/// - Orange/white color scheme with Japanese aesthetics
/// - Noto Sans JP typography for proper Japanese rendering
/// - Consistent spacing using AppSpacing constants
/// - Material Design principles adapted for Japanese UX
/// 
/// ## Performance Considerations
/// 
/// Components include built-in performance monitoring:
/// - Automatic render time tracking
/// - User interaction measurement
/// - Memory usage optimization for tablet constraints
/// - Smooth 60fps animations with proper dispose patterns
/// 
/// ## Cultural Compliance
/// 
/// Japanese business cultural elements:
/// - Always use お客様 (never customer/client/user)
/// - Proper keigo in error messages and loading states
/// - Japanese date formatting (YYYY年MM月DD日)
/// - Yen currency formatting with comma separators
/// - Family name first convention in all name displays
/// 
/// ## Accessibility
/// 
/// All components support:
/// - Screen readers with semantic labels in Japanese
/// - Keyboard navigation with proper focus management
/// - High contrast mode compatibility
/// - Large text support for aging salon clientele
/// - Voice input support for Japanese text entry
/// 
/// ## Testing
/// 
/// Components are tested with:
/// - Widget tests for UI behavior
/// - Golden tests for visual consistency
/// - Performance benchmarks for tablet constraints
/// - Cultural compliance validation
/// - Accessibility testing with Japanese screen readers
class SalonXUIComponents {
  /// Component library version
  static const String version = '1.0.0';
  
  /// Minimum supported Flutter version
  static const String minFlutterVersion = '3.16.0';
  
  /// Supported tablet screen sizes (inches)
  static const List<double> supportedScreenSizes = [10.0, 11.0, 12.9, 13.0];
  
  /// Performance targets for components
  static const Map<String, Duration> performanceTargets = {
    'button_tap_response': Duration(milliseconds: 16),
    'card_animation': Duration(milliseconds: 300),
    'input_validation': Duration(milliseconds: 50),
    'navigation_transition': Duration(milliseconds: 200),
  };
  
  /// Cultural compliance requirements
  static const Map<String, String> culturalTerminology = {
    'customer': 'お客様',
    'loading': '読み込み中...',
    'error': '申し訳ございません',
    'success': '完了しました',
    'confirm': '確認',
    'cancel': 'キャンセル',
  };
  
  /// Component usage analytics (development only)
  static final Map<String, int> _usageStats = {};
  
  /// Record component usage for optimization
  static void _recordUsage(String componentName) {
    if (const bool.fromEnvironment('TRACK_COMPONENT_USAGE')) {
      _usageStats[componentName] = (_usageStats[componentName] ?? 0) + 1;
    }
  }
  
  /// Get component usage statistics (development only)
  static Map<String, int> getUsageStats() => Map.from(_usageStats);
}