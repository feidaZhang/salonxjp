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

// Hybrid Components (Fluent UI + Material Design)
export 'hybrid/hybrid_button.dart';
export 'hybrid/hybrid_card.dart';
export 'hybrid/hybrid_navigation.dart';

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
/// - **Hybrid Design System**: Supports Material, Fluent, and combined approaches
/// 
/// ## Core Components
/// 
/// ### Buttons
/// - `TabletButton`: Multi-size button with Japanese loading states
/// - `HybridButton`: Fluent UI styling with Material behavior
/// - Various button types: primary, secondary, danger, success, ghost
/// - Built-in press animations and accessibility support
/// 
/// ### Cards
/// - `TabletCard`: Flexible card component with header/footer support
/// - `HybridCard`: Fluent UI card styling with Material interactions
/// - `JapaneseClientCard`: Specialized card for お客様 information display
/// - `JapaneseAppointmentCard`: Specialized card for appointment information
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
/// - `HybridNavigationDrawer`: Fluent UI NavigationView for tablets
/// - `TabletBottomNavigation`: Bottom tab bar for main sections
/// - `JapaneseBreadcrumb`: Breadcrumb navigation with Japanese labels
/// - `HybridCommandBar`: Quick action toolbar
/// 
/// ## Hybrid Design System
/// 
/// The hybrid components combine the best of both worlds:
/// - **Fluent UI**: Modern design language optimized for larger screens
/// - **Material Design**: Familiar interactions and behaviors
/// - **Japanese Culture**: Proper terminology and formatting throughout
/// 
/// Components automatically adapt based on the current design system setting:
/// ```dart
/// // Switch design systems
/// ref.read(themeManagerProvider.notifier).setDesignSystem(DesignSystem.hybrid);
/// 
/// // Components automatically adapt
/// HybridButton(
///   text: 'お客様登録',
///   type: HybridButtonType.primary,
///   onPressed: () => _registerCustomer(),
/// )
/// ```
/// 
/// ## Usage Examples
/// 
/// ### Basic Hybrid Components
/// ```dart
/// // Hybrid button with automatic design system adaptation
/// HybridButton(
///   text: 'お客様登録',
///   type: HybridButtonType.primary,
///   size: HybridButtonSize.large,
///   onPressed: () => _registerCustomer(),
/// )
/// 
/// // お客様 information card with Japanese formatting
/// JapaneseClientCard(
///   clientName: '田中 太郎 様',
///   phoneNumber: '090-1234-5678',
///   totalVisits: 5,
///   totalSpent: 25000,
///   onTap: () => _viewDetails(),
/// )
/// 
/// // Fluent UI navigation with Japanese labels
/// HybridNavigationDrawer(
///   items: JapaneseNavItems.allItems,
///   currentRoute: '/dashboard',
///   onItemTap: (item) => _navigate(item.route),
/// )
/// ```
/// 
/// ### Japanese Name Input with Cultural Compliance
/// ```dart
/// JapaneseNameInput(
///   label: '名前（姓）',
///   controller: _familyNameController,
///   isRequired: true,
///   validator: _validateFamilyName,
/// )
/// ```
/// 
/// ### Split Layout for Tablet Master-Detail View
/// ```dart
/// TabletSplitLayout(
///   leftPanel: CustomerListView(),
///   rightPanel: CustomerDetailsView(),
///   leftPanelWidth: 400,
///   leftPanelCollapsible: true,
/// )
/// ```
/// 
/// ## Design System Integration
/// 
/// ### Material + Fluent + Japanese Aesthetics
/// - Orange/white color scheme with Japanese cultural elements
/// - Noto Sans JP typography for proper Japanese rendering
/// - Consistent spacing using AppSpacing constants
/// - Fluent Design principles adapted for Japanese UX
/// - Material interactions for familiar tablet experience
/// 
/// ### Theme Management
/// ```dart
/// // Access current design system
/// final designSystem = ref.watch(currentDesignSystemProvider);
/// 
/// // Switch between systems
/// ref.read(themeManagerProvider.notifier).setDesignSystem(DesignSystem.fluent);
/// 
/// // Components automatically adapt
/// ```
/// 
/// ## Performance Considerations
/// 
/// All components include built-in performance monitoring:
/// - Automatic render time tracking
/// - User interaction measurement
/// - Memory usage optimization for tablet constraints
/// - Smooth 60fps animations with proper dispose patterns
/// - Fluent UI optimizations for larger screen interactions
/// 
/// ## Cultural Compliance
/// 
/// Japanese business cultural elements enforced throughout:
/// - Always use お客様 (never customer/other terms)
/// - Proper keigo in all messages and loading states
/// - Japanese date formatting (YYYY年MM月DD日)
/// - Yen currency formatting with comma separators
/// - Family name first convention in all name displays
/// - Culturally appropriate status labels and terminology
/// 
/// ## Accessibility
/// 
/// All components support comprehensive accessibility:
/// - Screen readers with semantic labels in Japanese
/// - Keyboard navigation with proper focus management
/// - High contrast mode compatibility
/// - Large text support for aging salon clientele
/// - Voice input support for Japanese text entry
/// - Fluent UI accessibility patterns for tablet users
/// 
/// ## Testing Strategy
/// 
/// Components are validated with:
/// - Widget tests for UI behavior and interactions
/// - Golden tests for visual consistency across design systems
/// - Performance benchmarks for tablet hardware constraints
/// - Cultural compliance validation with automated scanning
/// - Accessibility testing with Japanese screen readers
/// - Cross-platform compatibility testing
/// 
/// ## Component Performance Targets
/// 
/// Optimized for tablet hardware with specific targets:
/// - Button tap response: <16ms
/// - Card animation: <300ms
/// - Input validation: <50ms
/// - Navigation transition: <200ms
/// - Design system switching: <100ms

class SalonXUIComponents {
  /// Component library version
  static const String version = '1.1.0';
  
  /// Minimum supported Flutter version
  static const String minFlutterVersion = '3.16.0';
  
  /// Supported design systems
  static const List<String> supportedDesignSystems = [
    'Material Design',
    'Fluent UI',
    'Hybrid (Material + Fluent)',
  ];
  
  /// Supported tablet screen sizes (inches)
  static const List<double> supportedScreenSizes = [10.0, 11.0, 12.9, 13.0];
  
  /// Performance targets for components
  static const Map<String, Duration> performanceTargets = {
    'button_tap_response': Duration(milliseconds: 16),
    'card_animation': Duration(milliseconds: 300),
    'input_validation': Duration(milliseconds: 50),
    'navigation_transition': Duration(milliseconds: 200),
    'design_system_switch': Duration(milliseconds: 100),
  };
  
  /// Cultural compliance requirements
  static const Map<String, String> culturalTerminology = {
    'customer_proper': 'お客様',
    'loading': '読み込み中...',
    'processing': '処理中...',
    'completed': '完了しました',
    'confirm': '確認',
    'cancel': 'キャンセル',
    'dashboard': 'ダッシュボード',
    'appointments': '予約管理',
    'pos': 'POS',
    'inventory': '在庫管理',
    'staff': 'スタッフ管理',
    'reports': 'レポート',
    'settings': '設定',
  };
  
  /// Supported languages
  static const List<String> supportedLanguages = ['ja', 'en'];
  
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
  
  /// Validate cultural compliance for text content
  static bool validateCulturalCompliance(String text) {
    // Check for proper お客様 usage in UI contexts
    if (text.contains(RegExp(r'\b(customer|client|user)\b', caseSensitive: false))) {
      return false;
    }
    return true;
  }
  
  /// Get culturally compliant term
  static String getCulturalTerm(String key) {
    return culturalTerminology[key] ?? key;
  }
}