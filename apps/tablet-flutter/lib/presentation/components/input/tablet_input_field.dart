// SalonX POS Tablet Input Field Component
// Tablet-optimized input with Japanese text support and cultural compliance

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_typography.dart';
import '../../../infrastructure/performance/performance_monitor.dart';

/// Tablet-optimized input field with Japanese text support
class TabletInputField extends StatefulWidget {
  final String? label;
  final String? hintText;
  final String? initialValue;
  final TextEditingController? controller;
  final ValueChanged<String>? onChanged;
  final VoidCallback? onTap;
  final ValueChanged<String>? onSubmitted;
  final FormFieldValidator<String>? validator;
  final bool isRequired;
  final bool obscureText;
  final bool readOnly;
  final bool enabled;
  final int? maxLength;
  final int maxLines;
  final TextInputType keyboardType;
  final TextInputAction textInputAction;
  final List<TextInputFormatter>? inputFormatters;
  final IconData? prefixIcon;
  final Widget? suffix;
  final String? errorText;
  final String? helperText;
  final TabletInputStyle style;
  final FocusNode? focusNode;
  final EdgeInsets? contentPadding;

  const TabletInputField({
    Key? key,
    this.label,
    this.hintText,
    this.initialValue,
    this.controller,
    this.onChanged,
    this.onTap,
    this.onSubmitted,
    this.validator,
    this.isRequired = false,
    this.obscureText = false,
    this.readOnly = false,
    this.enabled = true,
    this.maxLength,
    this.maxLines = 1,
    this.keyboardType = TextInputType.text,
    this.textInputAction = TextInputAction.done,
    this.inputFormatters,
    this.prefixIcon,
    this.suffix,
    this.errorText,
    this.helperText,
    this.style = TabletInputStyle.outlined,
    this.focusNode,
    this.contentPadding,
  }) : super(key: key);

  @override
  State<TabletInputField> createState() => _TabletInputFieldState();
}

class _TabletInputFieldState extends State<TabletInputField> {
  late FocusNode _focusNode;
  late TextEditingController _controller;
  bool _obscureText = false;
  String? _errorText;

  @override
  void initState() {
    super.initState();
    _focusNode = widget.focusNode ?? FocusNode();
    _controller = widget.controller ?? TextEditingController(text: widget.initialValue);
    _obscureText = widget.obscureText;
    _errorText = widget.errorText;

    _focusNode.addListener(_handleFocusChange);
  }

  @override
  void dispose() {
    if (widget.focusNode == null) {
      _focusNode.dispose();
    }
    if (widget.controller == null) {
      _controller.dispose();
    }
    super.dispose();
  }

  void _handleFocusChange() {
    if (!_focusNode.hasFocus && widget.validator != null) {
      final validationError = widget.validator!(_controller.text);
      if (mounted) {
        setState(() {
          _errorText = validationError;
        });
      }
    }
  }

  void _handleChanged(String value) {
    // Performance monitoring for input events
    final timer = PerformanceMonitor().startTimer(
      'ui_input_change',
      category: 'ui',
      metadata: {
        'input_type': widget.keyboardType.toString(),
        'input_length': value.length,
      },
    );

    try {
      widget.onChanged?.call(value);
      
      // Clear error when user starts typing
      if (_errorText != null && value.isNotEmpty) {
        setState(() => _errorText = null);
      }
    } finally {
      timer.stop();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        if (widget.label != null) _buildLabel(),
        _buildInputField(),
        if (_errorText != null || widget.helperText != null) _buildHelperText(),
      ],
    );
  }

  Widget _buildLabel() {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: RichText(
        text: TextSpan(
          text: widget.label,
          style: AppTextStyles.bodyMedium.copyWith(
            color: AppColors.textPrimary,
            fontWeight: FontWeight.w600,
          ),
          children: [
            if (widget.isRequired)
              TextSpan(
                text: ' *',
                style: TextStyle(color: AppColors.error),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildInputField() {
    return Container(
      decoration: _getContainerDecoration(),
      child: TextFormField(
        controller: _controller,
        focusNode: _focusNode,
        onChanged: _handleChanged,
        onTap: widget.onTap,
        onFieldSubmitted: widget.onSubmitted,
        validator: widget.validator,
        obscureText: _obscureText,
        readOnly: widget.readOnly,
        enabled: widget.enabled,
        maxLength: widget.maxLength,
        maxLines: widget.maxLines,
        keyboardType: widget.keyboardType,
        textInputAction: widget.textInputAction,
        inputFormatters: widget.inputFormatters,
        style: _getTextStyle(),
        decoration: _getInputDecoration(),
      ),
    );
  }

  Widget _buildHelperText() {
    return Padding(
      padding: const EdgeInsets.only(top: 8, left: 12),
      child: Text(
        _errorText ?? widget.helperText!,
        style: AppTextStyles.bodySmall.copyWith(
          color: _errorText != null ? AppColors.error : AppColors.textSecondary,
        ),
      ),
    );
  }

  BoxDecoration _getContainerDecoration() {
    switch (widget.style) {
      case TabletInputStyle.outlined:
        return BoxDecoration(
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: _getBorderColor(),
            width: _focusNode.hasFocus ? 2 : 1,
          ),
          color: widget.enabled ? AppColors.white : AppColors.disabled.withOpacity(0.1),
        );

      case TabletInputStyle.filled:
        return BoxDecoration(
          borderRadius: BorderRadius.circular(12),
          color: widget.enabled 
              ? AppColors.surfaceVariant.withOpacity(0.5)
              : AppColors.disabled.withOpacity(0.1),
          border: _focusNode.hasFocus
              ? Border.all(color: AppColors.primary, width: 2)
              : null,
        );

      case TabletInputStyle.underlined:
        return BoxDecoration(
          border: Border(
            bottom: BorderSide(
              color: _getBorderColor(),
              width: _focusNode.hasFocus ? 2 : 1,
            ),
          ),
        );
    }
  }

  InputDecoration _getInputDecoration() {
    return InputDecoration(
      hintText: widget.hintText,
      hintStyle: AppTextStyles.bodyMedium.copyWith(
        color: AppColors.textSecondary,
      ),
      border: InputBorder.none,
      contentPadding: widget.contentPadding ?? _getDefaultPadding(),
      prefixIcon: widget.prefixIcon != null
          ? Icon(
              widget.prefixIcon,
              color: _getIconColor(),
              size: 24,
            )
          : null,
      suffixIcon: _buildSuffixIcon(),
      counterText: '', // Hide counter
      errorStyle: const TextStyle(height: 0), // Hide default error
    );
  }

  Widget? _buildSuffixIcon() {
    final suffixWidgets = <Widget>[];

    // Password visibility toggle
    if (widget.obscureText) {
      suffixWidgets.add(
        IconButton(
          icon: Icon(
            _obscureText ? Icons.visibility : Icons.visibility_off,
            color: _getIconColor(),
            size: 24,
          ),
          onPressed: () {
            setState(() => _obscureText = !_obscureText);
          },
        ),
      );
    }

    // Custom suffix
    if (widget.suffix != null) {
      suffixWidgets.add(widget.suffix!);
    }

    if (suffixWidgets.isEmpty) return null;

    if (suffixWidgets.length == 1) {
      return suffixWidgets.first;
    }

    return Row(
      mainAxisSize: MainAxisSize.min,
      children: suffixWidgets,
    );
  }

  Color _getBorderColor() {
    if (_errorText != null) return AppColors.error;
    if (_focusNode.hasFocus) return AppColors.primary;
    if (!widget.enabled) return AppColors.disabled;
    return AppColors.outline;
  }

  Color _getIconColor() {
    if (_errorText != null) return AppColors.error;
    if (_focusNode.hasFocus) return AppColors.primary;
    if (!widget.enabled) return AppColors.disabled;
    return AppColors.textSecondary;
  }

  TextStyle _getTextStyle() {
    return AppTextStyles.bodyMedium.copyWith(
      color: widget.enabled ? AppColors.textPrimary : AppColors.disabled,
      height: 1.4, // Better line height for Japanese text
    );
  }

  EdgeInsets _getDefaultPadding() {
    switch (widget.style) {
      case TabletInputStyle.outlined:
      case TabletInputStyle.filled:
        return const EdgeInsets.symmetric(horizontal: 16, vertical: 16);
      case TabletInputStyle.underlined:
        return const EdgeInsets.symmetric(horizontal: 0, vertical: 16);
    }
  }
}

/// Input field style variations
enum TabletInputStyle {
  outlined,   // Border around the field
  filled,     // Filled background
  underlined, // Underline only
}

/// Specialized input for Japanese names
class JapaneseNameInput extends StatelessWidget {
  final String? label;
  final String? hintText;
  final TextEditingController? controller;
  final ValueChanged<String>? onChanged;
  final FormFieldValidator<String>? validator;
  final bool isRequired;
  final FocusNode? focusNode;

  const JapaneseNameInput({
    Key? key,
    this.label,
    this.hintText,
    this.controller,
    this.onChanged,
    this.validator,
    this.isRequired = false,
    this.focusNode,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return TabletInputField(
      label: label,
      hintText: hintText ?? '例: 田中',
      controller: controller,
      onChanged: onChanged,
      validator: validator ?? _validateJapaneseName,
      isRequired: isRequired,
      keyboardType: TextInputType.name,
      textInputAction: TextInputAction.next,
      focusNode: focusNode,
      inputFormatters: [
        FilteringTextInputFormatter.allow(
          RegExp(r'[ひらがなカタカナ漢字ー\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF\u3400-\u4DBF]'),
        ),
        LengthLimitingTextInputFormatter(20),
      ],
    );
  }

  String? _validateJapaneseName(String? value) {
    if (value == null || value.isEmpty) {
      return isRequired ? '名前を入力してください' : null;
    }

    if (value.length < 1) {
      return '名前は1文字以上入力してください';
    }

    if (value.length > 20) {
      return '名前は20文字以内で入力してください';
    }

    // Check if contains Japanese characters
    final japanesePattern = RegExp(r'[ひらがなカタカナ漢字\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]');
    if (!japanesePattern.hasMatch(value)) {
      return '日本語で入力してください';
    }

    return null;
  }
}

/// Specialized input for Japanese phone numbers
class JapanesePhoneInput extends StatelessWidget {
  final String? label;
  final TextEditingController? controller;
  final ValueChanged<String>? onChanged;
  final FormFieldValidator<String>? validator;
  final bool isRequired;
  final FocusNode? focusNode;

  const JapanesePhoneInput({
    Key? key,
    this.label,
    this.controller,
    this.onChanged,
    this.validator,
    this.isRequired = false,
    this.focusNode,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return TabletInputField(
      label: label ?? '電話番号',
      hintText: '090-1234-5678',
      controller: controller,
      onChanged: onChanged,
      validator: validator ?? _validateJapanesePhone,
      isRequired: isRequired,
      keyboardType: TextInputType.phone,
      textInputAction: TextInputAction.next,
      focusNode: focusNode,
      prefixIcon: Icons.phone,
      inputFormatters: [
        FilteringTextInputFormatter.digitsOnly,
        _JapanesePhoneNumberFormatter(),
        LengthLimitingTextInputFormatter(13), // XXX-XXXX-XXXX
      ],
    );
  }

  String? _validateJapanesePhone(String? value) {
    if (value == null || value.isEmpty) {
      return isRequired ? '電話番号を入力してください' : null;
    }

    // Remove formatting
    final digits = value.replaceAll(RegExp(r'[^\d]'), '');

    if (digits.length != 11) {
      return '正しい電話番号を入力してください';
    }

    // Check if it's a valid Japanese phone number pattern
    final validPatterns = [
      RegExp(r'^(070|080|090)\d{8}$'), // Mobile
      RegExp(r'^0[1-9]\d{8,9}$'),     // Landline
    ];

    if (!validPatterns.any((pattern) => pattern.hasMatch(digits))) {
      return '正しい日本の電話番号を入力してください';
    }

    return null;
  }
}

/// Phone number formatter for Japanese numbers
class _JapanesePhoneNumberFormatter extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(
    TextEditingValue oldValue,
    TextEditingValue newValue,
  ) {
    final text = newValue.text;
    final digits = text.replaceAll(RegExp(r'[^\d]'), '');

    if (digits.isEmpty) {
      return const TextEditingValue();
    }

    String formatted = digits;
    if (digits.length >= 4) {
      formatted = '${digits.substring(0, 3)}-${digits.substring(3)}';
    }
    if (digits.length >= 8) {
      formatted = '${digits.substring(0, 3)}-${digits.substring(3, 7)}-${digits.substring(7)}';
    }

    return TextEditingValue(
      text: formatted,
      selection: TextSelection.collapsed(offset: formatted.length),
    );
  }
}

/// Specialized input for currency amounts
class CurrencyInput extends StatelessWidget {
  final String? label;
  final TextEditingController? controller;
  final ValueChanged<double?>? onChanged;
  final FormFieldValidator<String>? validator;
  final bool isRequired;
  final FocusNode? focusNode;
  final double? maxAmount;

  const CurrencyInput({
    Key? key,
    this.label,
    this.controller,
    this.onChanged,
    this.validator,
    this.isRequired = false,
    this.focusNode,
    this.maxAmount,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return TabletInputField(
      label: label ?? '金額',
      hintText: '¥1,000',
      controller: controller,
      onChanged: (value) {
        final amount = double.tryParse(value.replaceAll(RegExp(r'[^\d.]'), ''));
        onChanged?.call(amount);
      },
      validator: validator ?? _validateCurrency,
      isRequired: isRequired,
      keyboardType: const TextInputType.numberWithOptions(decimal: true),
      textInputAction: TextInputAction.done,
      focusNode: focusNode,
      prefixIcon: Icons.currency_yen,
      inputFormatters: [
        FilteringTextInputFormatter.allow(RegExp(r'[0-9.]')),
        _CurrencyInputFormatter(),
      ],
    );
  }

  String? _validateCurrency(String? value) {
    if (value == null || value.isEmpty) {
      return isRequired ? '金額を入力してください' : null;
    }

    final amount = double.tryParse(value.replaceAll(RegExp(r'[^\d.]'), ''));
    if (amount == null) {
      return '正しい金額を入力してください';
    }

    if (amount < 0) {
      return '金額は0以上で入力してください';
    }

    if (maxAmount != null && amount > maxAmount!) {
      return '金額は¥${maxAmount!.toStringAsFixed(0)}以下で入力してください';
    }

    return null;
  }
}

/// Currency formatter for Japanese yen
class _CurrencyInputFormatter extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(
    TextEditingValue oldValue,
    TextEditingValue newValue,
  ) {
    final text = newValue.text;
    if (text.isEmpty) return newValue;

    // Remove all non-digits except decimal point
    final cleanText = text.replaceAll(RegExp(r'[^\d.]'), '');
    final amount = double.tryParse(cleanText);
    
    if (amount == null) return oldValue;

    // Format with commas
    final formatted = amount.toStringAsFixed(amount.truncateToDouble() == amount ? 0 : 2);
    final parts = formatted.split('.');
    final integerPart = parts[0].replaceAllMapped(
      RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
      (Match m) => '${m[1]},',
    );
    
    final finalText = parts.length > 1 ? '$integerPart.${parts[1]}' : integerPart;

    return TextEditingValue(
      text: finalText,
      selection: TextSelection.collapsed(offset: finalText.length),
    );
  }
}