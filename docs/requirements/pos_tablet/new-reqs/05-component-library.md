# SalonX Component Library
## Flutter UI Components Specification

---

## Overview

This document defines the reusable UI components for the SalonX tablet application, combining Fluent UI aesthetics with Material Design structure. All components are optimized for tablet touch interaction and support Japanese text rendering.

---

## Core Components

### Navigation Components

#### 1. CollapsibleSidebar

```dart
class CollapsibleSidebar extends StatefulWidget {
  final bool isExpanded;
  final Function(bool) onToggle;
  final List<MenuItem> menuItems;
  final User currentUser;
  final VoidCallback onLogout;
  
  const CollapsibleSidebar({
    Key? key,
    required this.isExpanded,
    required this.onToggle,
    required this.menuItems,
    required this.currentUser,
    required this.onLogout,
  }) : super(key: key);
}

class MenuItem {
  final String id;
  final IconData icon;
  final String label;
  final String route;
  final List<UserRole> allowedRoles;
  final int? badgeCount;
  final bool isActive;
}
```

**Usage:**
```dart
CollapsibleSidebar(
  isExpanded: _isSidebarExpanded,
  onToggle: (expanded) => setState(() => _isSidebarExpanded = expanded),
  menuItems: [
    MenuItem(
      id: 'dashboard',
      icon: Icons.dashboard,
      label: 'ダッシュボード',
      route: '/dashboard',
      allowedRoles: UserRole.values,
    ),
  ],
  currentUser: currentUser,
  onLogout: () => _handleLogout(),
)
```

#### 2. TabNavigation

```dart
class TabNavigation extends StatelessWidget {
  final List<TabItem> tabs;
  final int currentIndex;
  final Function(int) onTabChange;
  final Color? activeColor;
  final Color? inactiveColor;
  
  const TabNavigation({
    Key? key,
    required this.tabs,
    required this.currentIndex,
    required this.onTabChange,
    this.activeColor,
    this.inactiveColor,
  }) : super(key: key);
}
```

---

## Data Display Components

### 1. MetricCard

```dart
class MetricCard extends StatelessWidget {
  final String title;
  final String value;
  final String? subtitle;
  final IconData? icon;
  final String? change;
  final bool isPositive;
  final VoidCallback? onTap;
  final Color? backgroundColor;
  
  const MetricCard({
    Key? key,
    required this.title,
    required this.value,
    this.subtitle,
    this.icon,
    this.change,
    this.isPositive = true,
    this.onTap,
    this.backgroundColor,
  }) : super(key: key);
  
  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      child: Container(
        padding: EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: backgroundColor ?? Theme.of(context).cardColor,
          borderRadius: BorderRadius.circular(8),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.08),
              blurRadius: 4,
              offset: Offset(0, 2),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(title, style: TextStyle(fontSize: 14, color: Colors.grey)),
                if (icon != null) Icon(icon, size: 20, color: Colors.grey),
              ],
            ),
            SizedBox(height: 8),
            Text(value, style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
            if (subtitle != null) ...[
              SizedBox(height: 4),
              Text(subtitle!, style: TextStyle(fontSize: 12, color: Colors.grey)),
            ],
            if (change != null) ...[
              SizedBox(height: 8),
              Text(
                change!,
                style: TextStyle(
                  fontSize: 12,
                  color: isPositive ? Colors.green : Colors.red,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
```

### 2. TimelineCalendar

```dart
class TimelineCalendar extends StatefulWidget {
  final DateTime selectedDate;
  final List<StaffSchedule> staffSchedules;
  final Function(DateTime, TimeSlot) onSlotTap;
  final Function(Appointment, TimeSlot) onAppointmentDrag;
  final ScrollController? horizontalController;
  final ScrollController? verticalController;
  
  const TimelineCalendar({
    Key? key,
    required this.selectedDate,
    required this.staffSchedules,
    required this.onSlotTap,
    required this.onAppointmentDrag,
    this.horizontalController,
    this.verticalController,
  }) : super(key: key);
}

class StaffSchedule {
  final Staff staff;
  final List<Appointment> appointments;
  final List<TimeRange> breaks;
  final TimeRange workingHours;
}

class TimeSlot {
  final DateTime time;
  final Staff staff;
  final bool isAvailable;
}
```

### 3. CustomerKaruteModal

```dart
class CustomerKaruteModal extends StatefulWidget {
  final Customer customer;
  final VoidCallback onClose;
  final Function(Customer) onUpdate;
  final bool isReadOnly;
  
  const CustomerKaruteModal({
    Key? key,
    required this.customer,
    required this.onClose,
    required this.onUpdate,
    this.isReadOnly = false,
  }) : super(key: key);
  
  @override
  Widget build(BuildContext context) {
    return Dialog(
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
      ),
      child: Container(
        width: MediaQuery.of(context).size.width * 0.8,
        height: MediaQuery.of(context).size.height * 0.9,
        child: Column(
          children: [
            _buildHeader(),
            _buildTabs(),
            Expanded(child: _buildTabContent()),
          ],
        ),
      ),
    );
  }
}
```

---

## Form Components

### 1. JapaneseTextField

```dart
class JapaneseTextField extends StatelessWidget {
  final String label;
  final TextEditingController controller;
  final JapaneseInputType inputType;
  final bool isRequired;
  final String? Function(String?)? validator;
  final TextInputAction? textInputAction;
  final bool obscureText;
  final int? maxLines;
  final String? hint;
  final Widget? prefixIcon;
  final Widget? suffixIcon;
  
  const JapaneseTextField({
    Key? key,
    required this.label,
    required this.controller,
    this.inputType = JapaneseInputType.text,
    this.isRequired = false,
    this.validator,
    this.textInputAction,
    this.obscureText = false,
    this.maxLines = 1,
    this.hint,
    this.prefixIcon,
    this.suffixIcon,
  }) : super(key: key);
}

enum JapaneseInputType {
  text,       // General text
  name,       // Japanese name (kanji)
  kana,       // Katakana only
  phone,      // Phone number format
  postal,     // Postal code format
  email,      // Email address
  number,     // Numbers only
  currency,   // Currency input
}
```

**Formatters:**
```dart
class JapaneseFormatters {
  static TextInputFormatter phoneFormatter() {
    return TextInputFormatter.withFunction((oldValue, newValue) {
      final text = newValue.text.replaceAll(RegExp(r'[^\d]'), '');
      if (text.length <= 3) return newValue;
      if (text.length <= 7) {
        return TextEditingValue(
          text: '${text.substring(0, 3)}-${text.substring(3)}',
          selection: TextSelection.collapsed(offset: text.length + 1),
        );
      }
      if (text.length <= 11) {
        return TextEditingValue(
          text: '${text.substring(0, 3)}-${text.substring(3, 7)}-${text.substring(7)}',
          selection: TextSelection.collapsed(offset: text.length + 2),
        );
      }
      return oldValue;
    });
  }
  
  static TextInputFormatter kanaFormatter() {
    return FilteringTextInputFormatter.allow(RegExp(r'[ァ-ヶー\s]'));
  }
  
  static TextInputFormatter currencyFormatter() {
    return TextInputFormatter.withFunction((oldValue, newValue) {
      final text = newValue.text.replaceAll(RegExp(r'[^\d]'), '');
      if (text.isEmpty) return newValue;
      final formatted = NumberFormat('#,###').format(int.parse(text));
      return TextEditingValue(
        text: '¥$formatted',
        selection: TextSelection.collapsed(offset: formatted.length + 1),
      );
    });
  }
}
```

### 2. SearchableDropdown

```dart
class SearchableDropdown<T> extends StatefulWidget {
  final List<T> items;
  final T? selectedItem;
  final String Function(T) labelBuilder;
  final String Function(T)? searchBuilder;
  final Function(T?) onSelected;
  final String placeholder;
  final bool isRequired;
  final bool allowClear;
  final Widget? prefixIcon;
  
  const SearchableDropdown({
    Key? key,
    required this.items,
    this.selectedItem,
    required this.labelBuilder,
    this.searchBuilder,
    required this.onSelected,
    required this.placeholder,
    this.isRequired = false,
    this.allowClear = true,
    this.prefixIcon,
  }) : super(key: key);
}
```

### 3. DateTimePicker

```dart
class JapaneseDateTimePicker extends StatelessWidget {
  final DateTime? selectedDate;
  final Function(DateTime) onDateSelected;
  final DatePickerMode mode;
  final DateTime? firstDate;
  final DateTime? lastDate;
  final bool use24HourFormat;
  
  const JapaneseDateTimePicker({
    Key? key,
    this.selectedDate,
    required this.onDateSelected,
    this.mode = DatePickerMode.date,
    this.firstDate,
    this.lastDate,
    this.use24HourFormat = true,
  }) : super(key: key);
  
  String _formatJapaneseDate(DateTime date) {
    return '${date.year}年${date.month}月${date.day}日';
  }
}
```

---

## Button Components

### 1. PrimaryButton

```dart
class PrimaryButton extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  final bool isLoading;
  final IconData? icon;
  final ButtonSize size;
  final bool fullWidth;
  
  const PrimaryButton({
    Key? key,
    required this.label,
    this.onPressed,
    this.isLoading = false,
    this.icon,
    this.size = ButtonSize.medium,
    this.fullWidth = false,
  }) : super(key: key);
}

enum ButtonSize {
  small,   // height: 32px
  medium,  // height: 44px
  large,   // height: 56px
}
```

### 2. IconActionButton

```dart
class IconActionButton extends StatelessWidget {
  final IconData icon;
  final VoidCallback? onPressed;
  final String? tooltip;
  final Color? color;
  final double size;
  final int? badgeCount;
  
  const IconActionButton({
    Key? key,
    required this.icon,
    this.onPressed,
    this.tooltip,
    this.color,
    this.size = 24,
    this.badgeCount,
  }) : super(key: key);
}
```

---

## List Components

### 1. CustomerListItem

```dart
class CustomerListItem extends StatelessWidget {
  final Customer customer;
  final VoidCallback onTap;
  final VoidCallback? onLongPress;
  final bool showStats;
  final bool isSelected;
  
  const CustomerListItem({
    Key? key,
    required this.customer,
    required this.onTap,
    this.onLongPress,
    this.showStats = true,
    this.isSelected = false,
  }) : super(key: key);
}
```

### 2. AppointmentCard

```dart
class AppointmentCard extends StatelessWidget {
  final Appointment appointment;
  final VoidCallback onTap;
  final bool showCustomerInfo;
  final bool showStaffInfo;
  final Color? statusColor;
  
  const AppointmentCard({
    Key? key,
    required this.appointment,
    required this.onTap,
    this.showCustomerInfo = true,
    this.showStaffInfo = true,
    this.statusColor,
  }) : super(key: key);
}
```

---

## Feedback Components

### 1. LoadingOverlay

```dart
class LoadingOverlay extends StatelessWidget {
  final bool isLoading;
  final Widget child;
  final String? message;
  
  const LoadingOverlay({
    Key? key,
    required this.isLoading,
    required this.child,
    this.message,
  }) : super(key: key);
}
```

### 2. EmptyState

```dart
class EmptyState extends StatelessWidget {
  final String title;
  final String? description;
  final IconData icon;
  final Widget? action;
  
  const EmptyState({
    Key? key,
    required this.title,
    this.description,
    required this.icon,
    this.action,
  }) : super(key: key);
}
```

### 3. ErrorMessage

```dart
class ErrorMessage extends StatelessWidget {
  final String message;
  final VoidCallback? onRetry;
  final ErrorType type;
  
  const ErrorMessage({
    Key? key,
    required this.message,
    this.onRetry,
    this.type = ErrorType.general,
  }) : super(key: key);
}

enum ErrorType {
  general,
  network,
  permission,
  validation,
}
```

---

## Dialog Components

### 1. ConfirmationDialog

```dart
class ConfirmationDialog extends StatelessWidget {
  final String title;
  final String message;
  final String confirmText;
  final String cancelText;
  final VoidCallback onConfirm;
  final VoidCallback? onCancel;
  final bool isDangerous;
  
  const ConfirmationDialog({
    Key? key,
    required this.title,
    required this.message,
    this.confirmText = '確認',
    this.cancelText = 'キャンセル',
    required this.onConfirm,
    this.onCancel,
    this.isDangerous = false,
  }) : super(key: key);
}
```

---

## Chart Components

### 1. SalesChart

```dart
class SalesChart extends StatelessWidget {
  final List<SalesData> data;
  final ChartType type;
  final DateRange period;
  final bool showLegend;
  
  const SalesChart({
    Key? key,
    required this.data,
    this.type = ChartType.line,
    required this.period,
    this.showLegend = true,
  }) : super(key: key);
}

enum ChartType {
  line,
  bar,
  pie,
  donut,
}
```

---

## Utility Components

### 1. StatusBadge

```dart
class StatusBadge extends StatelessWidget {
  final String status;
  final Color? color;
  final Color? textColor;
  final double fontSize;
  
  const StatusBadge({
    Key? key,
    required this.status,
    this.color,
    this.textColor,
    this.fontSize = 12,
  }) : super(key: key);
}
```

### 2. Avatar

```dart
class Avatar extends StatelessWidget {
  final String? imageUrl;
  final String name;
  final double size;
  final bool showOnlineStatus;
  final bool isOnline;
  
  const Avatar({
    Key? key,
    this.imageUrl,
    required this.name,
    this.size = 40,
    this.showOnlineStatus = false,
    this.isOnline = false,
  }) : super(key: key);
}
```

---

## POS & Discount Components

### DiscountSelector
```dart
class DiscountSelector extends StatefulWidget {
  final double originalPrice;
  final Function(DiscountModel) onDiscountApplied;
  final DiscountModel? currentDiscount;
  
  const DiscountSelector({
    Key? key,
    required this.originalPrice,
    required this.onDiscountApplied,
    this.currentDiscount,
  }) : super(key: key);
  
  @override
  _DiscountSelectorState createState() => _DiscountSelectorState();
}

class DiscountModel {
  final DiscountType type;
  final double value;
  final double amount;
  
  DiscountModel({
    required this.type,
    required this.value,
    required this.amount,
  });
}

enum DiscountType { percentage, fixed }
```

### DiscountPresetButton
```dart
class DiscountPresetButton extends StatelessWidget {
  final String label;
  final VoidCallback onTap;
  final bool isSelected;
  
  const DiscountPresetButton({
    Key? key,
    required this.label,
    required this.onTap,
    this.isSelected = false,
  }) : super(key: key);
  
  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      child: Container(
        padding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        decoration: BoxDecoration(
          color: isSelected ? Color(0xFFFF8C00) : Colors.white,
          border: Border.all(
            color: isSelected ? Color(0xFFFF8C00) : Colors.grey[300]!,
          ),
          borderRadius: BorderRadius.circular(4),
        ),
        child: Text(
          label,
          style: TextStyle(
            color: isSelected ? Colors.white : Colors.black87,
            fontWeight: FontWeight.w500,
          ),
        ),
      ),
    );
  }
}
```

### TransactionSummaryCard
```dart
class TransactionSummaryCard extends StatelessWidget {
  final double subtotal;
  final double discountTotal;
  final double taxAmount;
  final double totalAmount;
  final List<ItemDiscount> itemDiscounts;
  
  const TransactionSummaryCard({
    Key? key,
    required this.subtotal,
    required this.discountTotal,
    required this.taxAmount,
    required this.totalAmount,
    this.itemDiscounts = const [],
  }) : super(key: key);
  
  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Payment Summary',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            SizedBox(height: 12),
            _buildRow('サービス料金:', '¥${subtotal.toStringAsFixed(0)}'),
            if (discountTotal > 0) ...[
              _buildRow('割引合計:', '-¥${discountTotal.toStringAsFixed(0)}', 
                isDiscount: true),
              ...itemDiscounts.map((d) => 
                _buildDiscountDetail(d)
              ),
              Divider(),
              _buildRow('割引後金額:', '¥${(subtotal - discountTotal).toStringAsFixed(0)}'),
            ],
            _buildRow('消費税 (10%):', '¥${taxAmount.toStringAsFixed(0)}'),
            Divider(thickness: 2),
            _buildRow('お支払い金額:', '¥${totalAmount.toStringAsFixed(0)}', 
              isBold: true),
          ],
        ),
      ),
    );
  }
  
  Widget _buildRow(String label, String value, 
    {bool isBold = false, bool isDiscount = false}) {
    return Padding(
      padding: EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: TextStyle(
              fontWeight: isBold ? FontWeight.bold : FontWeight.normal,
            ),
          ),
          Text(
            value,
            style: TextStyle(
              fontWeight: isBold ? FontWeight.bold : FontWeight.normal,
              color: isDiscount ? Colors.red : null,
              fontSize: isBold ? 18 : 14,
            ),
          ),
        ],
      ),
    );
  }
  
  Widget _buildDiscountDetail(ItemDiscount discount) {
    return Padding(
      padding: EdgeInsets.only(left: 16, top: 2, bottom: 2),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            '  ${discount.itemName} (${discount.displayValue})',
            style: TextStyle(fontSize: 12, color: Colors.grey[600]),
          ),
          Text(
            '-¥${discount.amount.toStringAsFixed(0)}',
            style: TextStyle(fontSize: 12, color: Colors.red[400]),
          ),
        ],
      ),
    );
  }
}

class ItemDiscount {
  final String itemName;
  final String displayValue; // "20%" or "¥500"
  final double amount;
  
  ItemDiscount({
    required this.itemName,
    required this.displayValue,
    required this.amount,
  });
}
```

### DiscountNumberPad
```dart
class DiscountNumberPad extends StatelessWidget {
  final Function(String) onNumberPressed;
  final VoidCallback onClear;
  final VoidCallback onBackspace;
  
  const DiscountNumberPad({
    Key? key,
    required this.onNumberPressed,
    required this.onClear,
    required this.onBackspace,
  }) : super(key: key);
  
  @override
  Widget build(BuildContext context) {
    return GridView.count(
      shrinkWrap: true,
      crossAxisCount: 3,
      childAspectRatio: 2,
      mainAxisSpacing: 8,
      crossAxisSpacing: 8,
      physics: NeverScrollableScrollPhysics(),
      children: [
        _buildButton('7'),
        _buildButton('8'),
        _buildButton('9'),
        _buildButton('4'),
        _buildButton('5'),
        _buildButton('6'),
        _buildButton('1'),
        _buildButton('2'),
        _buildButton('3'),
        _buildButton('C', onTap: onClear, isSpecial: true),
        _buildButton('0'),
        _buildButton('⌫', onTap: onBackspace, isSpecial: true),
      ],
    );
  }
  
  Widget _buildButton(String label, 
    {VoidCallback? onTap, bool isSpecial = false}) {
    return ElevatedButton(
      onPressed: onTap ?? () => onNumberPressed(label),
      style: ElevatedButton.styleFrom(
        backgroundColor: isSpecial ? Colors.grey[300] : Colors.white,
        foregroundColor: Colors.black87,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(4),
        ),
      ),
      child: Text(
        label,
        style: TextStyle(fontSize: 20, fontWeight: FontWeight.w500),
      ),
    );
  }
}
```

---

## Theme Configuration

```dart
class SalonXTheme {
  static ThemeData lightTheme = ThemeData(
    primaryColor: Color(0xFFFF8C00),
    fontFamily: 'Hiragino Sans',
    cardTheme: CardTheme(
      elevation: 2,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(8),
      ),
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        minimumSize: Size(88, 44),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(4),
        ),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(4),
      ),
      contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 12),
    ),
  );
  
  static ThemeData darkTheme = ThemeData.dark().copyWith(
    primaryColor: Color(0xFFFF8C00),
    // Dark theme configuration
  );
}
```

---

## Usage Guidelines

### Import Structure
```dart
import 'package:salonx/components/navigation/collapsible_sidebar.dart';
import 'package:salonx/components/display/metric_card.dart';
import 'package:salonx/components/forms/japanese_text_field.dart';
import 'package:salonx/components/buttons/primary_button.dart';
```

### Naming Conventions
- Components: PascalCase (e.g., `MetricCard`)
- Props: camelCase (e.g., `onTap`)
- Constants: UPPER_SNAKE_CASE (e.g., `DEFAULT_PADDING`)
- Files: snake_case (e.g., `metric_card.dart`)

### Accessibility
- All interactive components must have semantic labels
- Touch targets minimum 44x44px
- Color contrast ratio 4.5:1 minimum
- Support for screen readers

### Performance
- Use `const` constructors where possible
- Implement `shouldRebuild` for custom painters
- Lazy load heavy components
- Cache computed values

---

## Testing

### Widget Testing Example
```dart
testWidgets('MetricCard displays value and change', (tester) async {
  await tester.pumpWidget(
    MaterialApp(
      home: Scaffold(
        body: MetricCard(
          title: 'Sales',
          value: '¥156,800',
          change: '+12.5%',
          isPositive: true,
        ),
      ),
    ),
  );
  
  expect(find.text('Sales'), findsOneWidget);
  expect(find.text('¥156,800'), findsOneWidget);
  expect(find.text('+12.5%'), findsOneWidget);
});
```