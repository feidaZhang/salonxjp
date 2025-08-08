# Flutter Component Implementation Guide (CIG)
## SalonX Design System & Widget Specifications

**Version**: 1.0
**Date**: January 2025
**Design Reference**: Lovable Dashboard Mockup
**Color Scheme**: Orange/White Material Design

---

## 1. Design Tokens

### Colors
```dart
// lib/core/theme/app_colors.dart
class AppColors {
  // Primary Orange Palette
  static const Color primary = Color(0xFFE67E22);        // Main orange
  static const Color primaryLight = Color(0xFFF39C12);   // Lighter orange
  static const Color primaryDark = Color(0xFFD35400);    // Darker orange
  
  // Neutral Palette
  static const Color background = Color(0xFFF5F5F5);     // Light gray bg
  static const Color surface = Color(0xFFFFFFFF);        // White cards
  static const Color divider = Color(0xFFE0E0E0);        // Borders
  
  // Text Colors
  static const Color textPrimary = Color(0xFF212121);    // Main text
  static const Color textSecondary = Color(0xFF757575);  // Secondary text
  static const Color textHint = Color(0xFFBDBDBD);       // Hint text
  
  // Semantic Colors
  static const Color success = Color(0xFF4CAF50);        // Green
  static const Color warning = Color(0xFFFF9800);        // Orange
  static const Color error = Color(0xFFF44336);          // Red
  static const Color info = Color(0xFF2196F3);           // Blue
  
  // Sidebar
  static const Color sidebarBg = Color(0xFFF8F8F8);      // Light sidebar
  static const Color sidebarActive = primary;            // Active item
  static const Color sidebarText = Color(0xFF424242);    // Sidebar text
}
```

### Typography
```dart
// lib/core/theme/app_text_styles.dart
class AppTextStyles {
  static const String fontFamily = 'Noto Sans JP';
  
  // Headings
  static const TextStyle h1 = TextStyle(
    fontSize: 32,
    fontWeight: FontWeight.w700,
    height: 1.2,
    fontFamily: fontFamily,
  );
  
  static const TextStyle h2 = TextStyle(
    fontSize: 24,
    fontWeight: FontWeight.w600,
    height: 1.3,
    fontFamily: fontFamily,
  );
  
  static const TextStyle h3 = TextStyle(
    fontSize: 20,
    fontWeight: FontWeight.w600,
    height: 1.4,
    fontFamily: fontFamily,
  );
  
  // Body
  static const TextStyle bodyLarge = TextStyle(
    fontSize: 16,
    fontWeight: FontWeight.w400,
    height: 1.5,
    fontFamily: fontFamily,
  );
  
  static const TextStyle bodyMedium = TextStyle(
    fontSize: 14,
    fontWeight: FontWeight.w400,
    height: 1.5,
    fontFamily: fontFamily,
  );
  
  static const TextStyle bodySmall = TextStyle(
    fontSize: 12,
    fontWeight: FontWeight.w400,
    height: 1.4,
    fontFamily: fontFamily,
  );
  
  // Labels
  static const TextStyle label = TextStyle(
    fontSize: 14,
    fontWeight: FontWeight.w500,
    height: 1.2,
    fontFamily: fontFamily,
  );
  
  // Metrics (for dashboard numbers)
  static const TextStyle metricLarge = TextStyle(
    fontSize: 36,
    fontWeight: FontWeight.w700,
    height: 1.0,
    fontFamily: fontFamily,
  );
  
  static const TextStyle metricSmall = TextStyle(
    fontSize: 24,
    fontWeight: FontWeight.w600,
    height: 1.0,
    fontFamily: fontFamily,
  );
}
```

### Spacing
```dart
// lib/core/theme/app_spacing.dart
class AppSpacing {
  static const double xs = 4.0;
  static const double sm = 8.0;
  static const double md = 16.0;
  static const double lg = 24.0;
  static const double xl = 32.0;
  static const double xxl = 48.0;
  
  // Specific spacings
  static const double cardPadding = 20.0;
  static const double screenPadding = 24.0;
  static const double sidebarWidth = 240.0;
  static const double sidebarCollapsedWidth = 72.0;
}
```

---

## 2. Core Components

### App Shell with Sidebar
```dart
// lib/core/widgets/app_shell.dart
class AppShell extends ConsumerWidget {
  final Widget child;
  
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final isCollapsed = ref.watch(sidebarCollapsedProvider);
    
    return Scaffold(
      body: Row(
        children: [
          // Sidebar
          AnimatedContainer(
            duration: const Duration(milliseconds: 200),
            width: isCollapsed 
              ? AppSpacing.sidebarCollapsedWidth 
              : AppSpacing.sidebarWidth,
            child: Sidebar(),
          ),
          
          // Main Content
          Expanded(
            child: Container(
              color: AppColors.background,
              child: child,
            ),
          ),
        ],
      ),
    );
  }
}

// Sidebar Component
class Sidebar extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final currentRoute = ref.watch(currentRouteProvider);
    final isCollapsed = ref.watch(sidebarCollapsedProvider);
    
    return Container(
      color: AppColors.sidebarBg,
      child: Column(
        children: [
          // Logo Area
          Container(
            height: 80,
            padding: EdgeInsets.all(AppSpacing.md),
            child: Row(
              children: [
                Container(
                  width: 40,
                  height: 40,
                  decoration: BoxDecoration(
                    color: AppColors.primary,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: const Icon(
                    Icons.spa,
                    color: Colors.white,
                    size: 24,
                  ),
                ),
                if (!isCollapsed) ...[
                  const SizedBox(width: 12),
                  const Text(
                    'BeautyHub',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ],
            ),
          ),
          
          // Navigation Items
          Expanded(
            child: ListView(
              padding: EdgeInsets.symmetric(vertical: AppSpacing.sm),
              children: [
                SidebarItem(
                  icon: Icons.dashboard_outlined,
                  label: 'ダッシュボード',
                  route: '/dashboard',
                  isActive: currentRoute == '/dashboard',
                  isCollapsed: isCollapsed,
                ),
                SidebarItem(
                  icon: Icons.calendar_today_outlined,
                  label: 'カレンダー',
                  route: '/calendar',
                  isActive: currentRoute == '/calendar',
                  isCollapsed: isCollapsed,
                ),
                SidebarItem(
                  icon: Icons.people_outline,
                  label: '顧客管理',
                  route: '/clients',
                  isActive: currentRoute == '/clients',
                  isCollapsed: isCollapsed,
                ),
                SidebarItem(
                  icon: Icons.shopping_cart_outlined,
                  label: 'レジ',
                  route: '/pos',
                  isActive: currentRoute == '/pos',
                  isCollapsed: isCollapsed,
                ),
                SidebarItem(
                  icon: Icons.group_outlined,
                  label: 'スタッフ',
                  route: '/staff',
                  isActive: currentRoute == '/staff',
                  isCollapsed: isCollapsed,
                ),
                SidebarItem(
                  icon: Icons.settings_outlined,
                  label: '設定',
                  route: '/settings',
                  isActive: currentRoute == '/settings',
                  isCollapsed: isCollapsed,
                ),
              ],
            ),
          ),
          
          // Bottom User Section
          Container(
            padding: EdgeInsets.all(AppSpacing.md),
            decoration: BoxDecoration(
              border: Border(
                top: BorderSide(
                  color: AppColors.divider,
                  width: 1,
                ),
              ),
            ),
            child: Row(
              children: [
                CircleAvatar(
                  radius: 16,
                  backgroundColor: AppColors.primary.withOpacity(0.1),
                  child: Text(
                    '田中',
                    style: TextStyle(
                      fontSize: 10,
                      color: AppColors.primary,
                    ),
                  ),
                ),
                if (!isCollapsed) ...[
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: const [
                        Text(
                          '田中 美容',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                        Text(
                          'オーナー',
                          style: TextStyle(
                            fontSize: 10,
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Icon(
                    Icons.logout,
                    size: 18,
                    color: AppColors.textSecondary,
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}
```

### Dashboard Cards
```dart
// lib/features/dashboard/widgets/metric_card.dart
class MetricCard extends StatelessWidget {
  final String title;
  final String value;
  final String? suffix;
  final String? change;
  final IconData icon;
  final Color? iconColor;
  
  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.cardPadding),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(12),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 10,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Title Row
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                title,
                style: AppTextStyles.bodySmall.copyWith(
                  color: AppColors.textSecondary,
                ),
              ),
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: (iconColor ?? AppColors.primary).withOpacity(0.1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Icon(
                  icon,
                  size: 20,
                  color: iconColor ?? AppColors.primary,
                ),
              ),
            ],
          ),
          
          const SizedBox(height: AppSpacing.md),
          
          // Value
          Row(
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            children: [
              if (suffix == '¥') 
                Text(
                  suffix!,
                  style: AppTextStyles.metricSmall.copyWith(
                    color: AppColors.textPrimary,
                  ),
                ),
              Text(
                value,
                style: AppTextStyles.metricLarge.copyWith(
                  color: AppColors.textPrimary,
                ),
              ),
              if (suffix != null && suffix != '¥')
                Text(
                  ' $suffix',
                  style: AppTextStyles.bodyLarge.copyWith(
                    color: AppColors.textSecondary,
                  ),
                ),
            ],
          ),
          
          // Change indicator
          if (change != null) ...[
            const SizedBox(height: AppSpacing.sm),
            Text(
              change!,
              style: AppTextStyles.bodySmall.copyWith(
                color: change!.startsWith('+') 
                  ? AppColors.success 
                  : AppColors.error,
              ),
            ),
          ],
        ],
      ),
    );
  }
}
```

### Appointment List Item
```dart
// lib/features/calendar/widgets/appointment_item.dart
class AppointmentItem extends StatelessWidget {
  final Appointment appointment;
  final VoidCallback? onTap;
  
  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(8),
      child: Container(
        padding: const EdgeInsets.all(AppSpacing.md),
        decoration: BoxDecoration(
          color: AppColors.surface,
          border: Border(
            left: BorderSide(
              color: _getStatusColor(appointment.status),
              width: 4,
            ),
          ),
        ),
        child: Row(
          children: [
            // Time
            Container(
              width: 60,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    _formatTime(appointment.startTime),
                    style: AppTextStyles.bodyMedium.copyWith(
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ],
              ),
            ),
            
            const SizedBox(width: AppSpacing.md),
            
            // Client & Service Info
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    appointment.clientName,
                    style: AppTextStyles.bodyMedium.copyWith(
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '${appointment.serviceName} • ${appointment.staffName}',
                    style: AppTextStyles.bodySmall.copyWith(
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),
            
            // Status Badge
            Container(
              padding: const EdgeInsets.symmetric(
                horizontal: 12,
                vertical: 4,
              ),
              decoration: BoxDecoration(
                color: _getStatusColor(appointment.status).withOpacity(0.1),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(
                _getStatusText(appointment.status),
                style: AppTextStyles.bodySmall.copyWith(
                  color: _getStatusColor(appointment.status),
                  fontWeight: FontWeight.w500,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
  
  Color _getStatusColor(AppointmentStatus status) {
    switch (status) {
      case AppointmentStatus.confirmed:
        return AppColors.success;
      case AppointmentStatus.inProgress:
        return AppColors.info;
      case AppointmentStatus.completed:
        return AppColors.textSecondary;
      case AppointmentStatus.cancelled:
        return AppColors.error;
      default:
        return AppColors.warning;
    }
  }
  
  String _getStatusText(AppointmentStatus status) {
    switch (status) {
      case AppointmentStatus.confirmed:
        return '確認済み';
      case AppointmentStatus.inProgress:
        return '施術中';
      case AppointmentStatus.completed:
        return '完了';
      case AppointmentStatus.cancelled:
        return 'キャンセル';
      default:
        return '保留中';
    }
  }
}
```

### Staff Capacity Indicator
```dart
// lib/features/dashboard/widgets/staff_capacity.dart
class StaffCapacityIndicator extends StatelessWidget {
  final String staffName;
  final int bookedSlots;
  final int totalSlots;
  final Color? color;
  
  @override
  Widget build(BuildContext context) {
    final percentage = (bookedSlots / totalSlots * 100).round();
    final capacityColor = _getCapacityColor(percentage);
    
    return Container(
      padding: const EdgeInsets.all(AppSpacing.md),
      child: Row(
        children: [
          // Staff name
          Expanded(
            child: Text(
              staffName,
              style: AppTextStyles.bodyMedium,
            ),
          ),
          
          // Slots info
          Text(
            '$bookedSlots/$totalSlots slots',
            style: AppTextStyles.bodySmall.copyWith(
              color: AppColors.textSecondary,
            ),
          ),
          
          const SizedBox(width: AppSpacing.md),
          
          // Circular progress
          Stack(
            alignment: Alignment.center,
            children: [
              SizedBox(
                width: 48,
                height: 48,
                child: CircularProgressIndicator(
                  value: percentage / 100,
                  strokeWidth: 4,
                  backgroundColor: AppColors.divider,
                  valueColor: AlwaysStoppedAnimation<Color>(capacityColor),
                ),
              ),
              Text(
                '$percentage%',
                style: AppTextStyles.bodySmall.copyWith(
                  fontWeight: FontWeight.w600,
                  color: capacityColor,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
  
  Color _getCapacityColor(int percentage) {
    if (percentage >= 90) return AppColors.error;
    if (percentage >= 70) return AppColors.warning;
    return AppColors.success;
  }
}
```

### Quick Action Button
```dart
// lib/core/widgets/quick_action_button.dart
class QuickActionButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;
  
  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.all(AppSpacing.lg),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: AppColors.divider,
            width: 1,
          ),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              icon,
              size: 32,
              color: AppColors.primary,
            ),
            const SizedBox(height: AppSpacing.sm),
            Text(
              label,
              style: AppTextStyles.bodySmall.copyWith(
                fontWeight: FontWeight.w500,
              ),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }
}
```

### Primary Button (Orange)
```dart
// lib/core/widgets/primary_button.dart
class PrimaryButton extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  final bool isLoading;
  final IconData? icon;
  final bool fullWidth;
  
  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: fullWidth ? double.infinity : null,
      height: 48,
      child: ElevatedButton(
        onPressed: isLoading ? null : onPressed,
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.primary,
          foregroundColor: Colors.white,
          padding: const EdgeInsets.symmetric(
            horizontal: 24,
            vertical: 12,
          ),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(8),
          ),
          elevation: 0,
        ),
        child: isLoading
          ? const SizedBox(
              width: 20,
              height: 20,
              child: CircularProgressIndicator(
                strokeWidth: 2,
                valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
              ),
            )
          : Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (icon != null) ...[
                  Icon(icon, size: 20),
                  const SizedBox(width: 8),
                ],
                Text(
                  label,
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ),
      ),
    );
  }
}
```

---

## 3. Form Components

### Japanese Text Field
```dart
// lib/core/widgets/form/japanese_text_field.dart
class JapaneseTextField extends StatelessWidget {
  final String label;
  final String? hint;
  final TextEditingController controller;
  final bool isRequired;
  final bool isKanaOnly;
  final String? Function(String?)? validator;
  
  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Label
        Row(
          children: [
            Text(
              label,
              style: AppTextStyles.label,
            ),
            if (isRequired)
              Text(
                ' *',
                style: TextStyle(color: AppColors.error),
              ),
          ],
        ),
        
        const SizedBox(height: 8),
        
        // Input field
        TextFormField(
          controller: controller,
          validator: validator,
          style: AppTextStyles.bodyMedium,
          decoration: InputDecoration(
            hintText: hint,
            hintStyle: AppTextStyles.bodyMedium.copyWith(
              color: AppColors.textHint,
            ),
            filled: true,
            fillColor: AppColors.surface,
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(8),
              borderSide: BorderSide(
                color: AppColors.divider,
                width: 1,
              ),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(8),
              borderSide: BorderSide(
                color: AppColors.divider,
                width: 1,
              ),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(8),
              borderSide: BorderSide(
                color: AppColors.primary,
                width: 2,
              ),
            ),
            errorBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(8),
              borderSide: BorderSide(
                color: AppColors.error,
                width: 1,
              ),
            ),
            contentPadding: const EdgeInsets.symmetric(
              horizontal: 16,
              vertical: 12,
            ),
          ),
          inputFormatters: isKanaOnly
            ? [
                FilteringTextInputFormatter.allow(
                  RegExp(r'[ァ-ヶー\s]'),
                ),
              ]
            : null,
        ),
      ],
    );
  }
}
```

### Amount Input (Yen)
```dart
// lib/core/widgets/form/amount_input.dart
class AmountInput extends StatelessWidget {
  final String label;
  final TextEditingController controller;
  final bool showYenSymbol;
  
  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: AppTextStyles.label,
        ),
        const SizedBox(height: 8),
        TextFormField(
          controller: controller,
          keyboardType: TextInputType.number,
          style: AppTextStyles.bodyMedium,
          decoration: InputDecoration(
            prefixText: showYenSymbol ? '¥ ' : null,
            prefixStyle: AppTextStyles.bodyMedium,
            filled: true,
            fillColor: AppColors.surface,
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(8),
              borderSide: BorderSide(
                color: AppColors.divider,
                width: 1,
              ),
            ),
            contentPadding: const EdgeInsets.symmetric(
              horizontal: 16,
              vertical: 12,
            ),
          ),
          inputFormatters: [
            FilteringTextInputFormatter.digitsOnly,
            ThousandsSeparatorInputFormatter(),
          ],
        ),
      ],
    );
  }
}

// Custom formatter for thousand separators
class ThousandsSeparatorInputFormatter extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(
    TextEditingValue oldValue,
    TextEditingValue newValue,
  ) {
    if (newValue.text.isEmpty) return newValue;
    
    final number = int.tryParse(newValue.text.replaceAll(',', ''));
    if (number == null) return oldValue;
    
    final formatted = number.toString().replaceAllMapped(
      RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
      (Match m) => '${m[1]},',
    );
    
    return TextEditingValue(
      text: formatted,
      selection: TextSelection.collapsed(offset: formatted.length),
    );
  }
}
```

---

## 4. Calendar Components

### Month View Calendar
```dart
// lib/features/calendar/widgets/month_calendar.dart
class MonthCalendar extends ConsumerWidget {
  final DateTime selectedDate;
  final Function(DateTime) onDateSelected;
  
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final appointments = ref.watch(appointmentsProvider(selectedDate));
    
    return TableCalendar(
      firstDay: DateTime.utc(2020, 1, 1),
      lastDay: DateTime.utc(2030, 12, 31),
      focusedDay: selectedDate,
      calendarFormat: CalendarFormat.month,
      startingDayOfWeek: StartingDayOfWeek.monday,
      
      // Japanese locale
      locale: 'ja_JP',
      
      // Styling
      calendarStyle: CalendarStyle(
        outsideDaysVisible: false,
        weekendTextStyle: TextStyle(color: AppColors.error),
        selectedDecoration: BoxDecoration(
          color: AppColors.primary,
          shape: BoxShape.circle,
        ),
        todayDecoration: BoxDecoration(
          color: AppColors.primary.withOpacity(0.3),
          shape: BoxShape.circle,
        ),
        markerDecoration: BoxDecoration(
          color: AppColors.info,
          shape: BoxShape.circle,
        ),
      ),
      
      headerStyle: HeaderStyle(
        formatButtonVisible: false,
        titleCentered: true,
        titleTextStyle: AppTextStyles.h3,
        leftChevronIcon: Icon(
          Icons.chevron_left,
          color: AppColors.primary,
        ),
        rightChevronIcon: Icon(
          Icons.chevron_right,
          color: AppColors.primary,
        ),
      ),
      
      // Events
      eventLoader: (day) {
        return appointments.maybeWhen(
          data: (data) => data
            .where((apt) => isSameDay(apt.startTime, day))
            .toList(),
          orElse: () => [],
        );
      },
      
      onDaySelected: (selectedDay, focusedDay) {
        onDateSelected(selectedDay);
      },
    );
  }
}
```

---

## 5. Loading & Empty States

### Shimmer Loading
```dart
// lib/core/widgets/shimmer_loading.dart
class ShimmerLoading extends StatelessWidget {
  final double width;
  final double height;
  final double borderRadius;
  
  @override
  Widget build(BuildContext context) {
    return Shimmer.fromColors(
      baseColor: AppColors.divider,
      highlightColor: AppColors.background,
      child: Container(
        width: width,
        height: height,
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(borderRadius),
        ),
      ),
    );
  }
}
```

### Empty State
```dart
// lib/core/widgets/empty_state.dart
class EmptyState extends StatelessWidget {
  final String title;
  final String? description;
  final IconData icon;
  final Widget? action;
  
  @override
  Widget build(BuildContext context) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            icon,
            size: 64,
            color: AppColors.textHint,
          ),
          const SizedBox(height: AppSpacing.lg),
          Text(
            title,
            style: AppTextStyles.h3.copyWith(
              color: AppColors.textSecondary,
            ),
          ),
          if (description != null) ...[
            const SizedBox(height: AppSpacing.sm),
            Text(
              description!,
              style: AppTextStyles.bodyMedium.copyWith(
                color: AppColors.textHint,
              ),
              textAlign: TextAlign.center,
            ),
          ],
          if (action != null) ...[
            const SizedBox(height: AppSpacing.xl),
            action!,
          ],
        ],
      ),
    );
  }
}
```

---

## 6. Responsive Breakpoints

```dart
// lib/core/utils/responsive.dart
class Responsive {
  static bool isMobile(BuildContext context) =>
    MediaQuery.of(context).size.width < 768;
  
  static bool isTablet(BuildContext context) =>
    MediaQuery.of(context).size.width >= 768 &&
    MediaQuery.of(context).size.width < 1200;
  
  static bool isDesktop(BuildContext context) =>
    MediaQuery.of(context).size.width >= 1200;
  
  static T value<T>({
    required BuildContext context,
    required T mobile,
    T? tablet,
    T? desktop,
  }) {
    if (isDesktop(context)) return desktop ?? tablet ?? mobile;
    if (isTablet(context)) return tablet ?? mobile;
    return mobile;
  }
}

// Usage example
Container(
  padding: EdgeInsets.all(
    Responsive.value(
      context: context,
      mobile: 16,
      tablet: 24,
      desktop: 32,
    ),
  ),
)
```

---

## Implementation Notes

1. **Color Consistency**: Always use AppColors constants
2. **Typography**: Use AppTextStyles for all text
3. **Spacing**: Use AppSpacing constants for consistency
4. **Japanese Text**: Always test with Japanese characters
5. **Animations**: Keep subtle (200-300ms duration)
6. **Shadows**: Use consistent elevation (0.05 opacity)
7. **Border Radius**: Standard 8px, cards 12px
8. **Icons**: Use outlined variants for consistency