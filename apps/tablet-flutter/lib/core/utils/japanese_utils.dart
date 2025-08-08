// SalonX POS Japanese Utilities
// Cultural compliance and Japanese text handling

import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../constants/app_constants.dart';

class JapaneseUtils {
  JapaneseUtils._();

  // Date Formatters
  static final DateFormat _japaneseDateFormatter = 
      DateFormat(AppConstants.japaneseDateFormat, 'ja_JP');
  static final DateFormat _japaneseTimeFormatter = 
      DateFormat(AppConstants.japaneseTimeFormat, 'ja_JP');
  static final DateFormat _japaneseDateTimeFormatter = 
      DateFormat(AppConstants.japaneseDateTimeFormat, 'ja_JP');

  // Number Formatters
  static final NumberFormat _currencyFormatter = NumberFormat.currency(
    locale: 'ja_JP',
    symbol: AppConstants.currencySymbol,
    decimalDigits: 0,
  );

  static final NumberFormat _percentFormatter = NumberFormat.percentPattern('ja_JP');
  static final NumberFormat _numberFormatter = NumberFormat('#,###', 'ja_JP');

  /// Format date in Japanese format (YYYY年MM月DD日)
  static String formatDate(DateTime date) {
    return _japaneseDateFormatter.format(date);
  }

  /// Format time in Japanese format (HH:mm)
  static String formatTime(DateTime time) {
    return _japaneseTimeFormatter.format(time);
  }

  /// Format datetime in Japanese format (YYYY年MM月DD日 HH:mm)
  static String formatDateTime(DateTime dateTime) {
    return _japaneseDateTimeFormatter.format(dateTime);
  }

  /// Format currency in Japanese yen
  static String formatCurrency(double amount) {
    return _currencyFormatter.format(amount);
  }

  /// Format percentage
  static String formatPercentage(double percentage) {
    return _percentFormatter.format(percentage / 100);
  }

  /// Format number with thousand separators
  static String formatNumber(int number) {
    return _numberFormatter.format(number);
  }

  /// Format customer name with honorific (様)
  static String formatCustomerName(String familyName, String givenName) {
    if (familyName.isEmpty && givenName.isEmpty) {
      return '';
    }
    
    final fullName = familyName.isEmpty 
        ? givenName 
        : givenName.isEmpty 
            ? familyName 
            : '$familyName $givenName';
            
    return '$fullName${AppConstants.honorificSuffix}';
  }

  /// Format customer display name (without honorific for internal use)
  static String formatCustomerDisplayName(String familyName, String givenName) {
    if (familyName.isEmpty && givenName.isEmpty) {
      return '';
    }
    
    return familyName.isEmpty 
        ? givenName 
        : givenName.isEmpty 
            ? familyName 
            : '$familyName $givenName';
  }

  /// Calculate Japanese consumption tax
  static double calculateConsumptionTax(double amount) {
    return amount * AppConstants.consumptionTaxRate;
  }

  /// Calculate total with tax
  static double calculateTotalWithTax(double amount) {
    return amount + calculateConsumptionTax(amount);
  }

  /// Format tax display
  static String formatTaxDisplay(double taxAmount) {
    return '消費税 ${formatCurrency(taxAmount)}';
  }

  /// Format total with tax display
  static String formatTotalWithTaxDisplay(double subtotal, double taxAmount) {
    final total = subtotal + taxAmount;
    return '合計（税込）${formatCurrency(total)}';
  }

  /// Validate Japanese phone number format
  static bool isValidJapanesePhoneNumber(String phoneNumber) {
    // Remove all non-digit characters
    final digits = phoneNumber.replaceAll(RegExp(r'\D'), '');
    
    // Check for valid Japanese phone number patterns
    // Mobile: 070/080/090-XXXX-XXXX (11 digits)
    // Landline: 0X-XXXX-XXXX or 0XX-XXX-XXXX (10 digits)
    
    if (digits.length == 11 && digits.startsWith(RegExp(r'0[789]0'))) {
      return true; // Mobile phone
    } else if (digits.length == 10 && digits.startsWith('0')) {
      return true; // Landline
    }
    
    return false;
  }

  /// Format Japanese phone number
  static String formatJapanesePhoneNumber(String phoneNumber) {
    final digits = phoneNumber.replaceAll(RegExp(r'\D'), '');
    
    if (digits.length == 11 && digits.startsWith(RegExp(r'0[789]0'))) {
      // Mobile: XXX-XXXX-XXXX
      return '${digits.substring(0, 3)}-${digits.substring(3, 7)}-${digits.substring(7)}';
    } else if (digits.length == 10 && digits.startsWith('0')) {
      // Landline: various formats based on area code
      if (digits.startsWith('03') || digits.startsWith('06')) {
        // Tokyo/Osaka: XX-XXXX-XXXX
        return '${digits.substring(0, 2)}-${digits.substring(2, 6)}-${digits.substring(6)}';
      } else {
        // Other areas: XXX-XXX-XXXX
        return '${digits.substring(0, 3)}-${digits.substring(3, 6)}-${digits.substring(6)}';
      }
    }
    
    return phoneNumber; // Return as-is if invalid format
  }

  /// Check if text contains forbidden terms
  static bool containsForbiddenTerms(String text) {
    const forbiddenTerms = [
      '顧客', 'customer', 'client', 'user', 'クライアント', 'ユーザー'
    ];
    
    final lowerText = text.toLowerCase();
    return forbiddenTerms.any((term) => lowerText.contains(term.toLowerCase()));
  }

  /// Replace forbidden terms with proper Japanese terminology
  static String replaceForbiddenTerms(String text) {
    String result = text;
    
    // Replace common forbidden terms
    result = result.replaceAll(RegExp(r'顧客', caseSensitive: false), AppConstants.customerTerm);
    result = result.replaceAll(RegExp(r'customer', caseSensitive: false), AppConstants.customerTerm);
    result = result.replaceAll(RegExp(r'client', caseSensitive: false), AppConstants.customerTerm);
    result = result.replaceAll(RegExp(r'user', caseSensitive: false), AppConstants.customerTerm);
    result = result.replaceAll(RegExp(r'クライアント', caseSensitive: false), AppConstants.customerTerm);
    result = result.replaceAll(RegExp(r'ユーザー', caseSensitive: false), AppConstants.customerTerm);
    
    return result;
  }

  /// Get polite error message
  static String getPoliteErrorMessage([String? specificMessage]) {
    if (specificMessage != null && specificMessage.isNotEmpty) {
      return '${AppConstants.errorMessage}：$specificMessage';
    }
    return AppConstants.errorMessage;
  }

  /// Get loading message
  static String getLoadingMessage() {
    return AppConstants.loadingMessage;
  }

  /// Check if string is katakana
  static bool isKatakana(String text) {
    return RegExp(r'^[\u30A0-\u30FF]+$').hasMatch(text);
  }

  /// Check if string is hiragana
  static bool isHiragana(String text) {
    return RegExp(r'^[\u3040-\u309F]+$').hasMatch(text);
  }

  /// Check if string contains kanji
  static bool containsKanji(String text) {
    return RegExp(r'[\u4E00-\u9FAF]').hasMatch(text);
  }

  /// Check if string is Japanese (contains hiragana, katakana, or kanji)
  static bool isJapaneseText(String text) {
    return RegExp(r'[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]').hasMatch(text);
  }

  /// Get optimal text scale factor for tablet
  static double getOptimalTextScale(BuildContext context) {
    final mediaQuery = MediaQuery.of(context);
    final screenWidth = mediaQuery.size.width;
    
    // Optimize text scaling for Japanese text on tablets
    if (screenWidth < 768) {
      return 1.0; // Small tablet
    } else if (screenWidth > 1024) {
      return 1.1; // Large tablet
    } else {
      return 1.0; // Standard tablet
    }
  }

  /// Convert hiragana to katakana
  static String hiraganaToKatakana(String hiragana) {
    return hiragana.split('').map((char) {
      final code = char.codeUnitAt(0);
      if (code >= 0x3041 && code <= 0x3096) {
        return String.fromCharCode(code + 0x0060);
      }
      return char;
    }).join('');
  }

  /// Convert katakana to hiragana
  static String katakanaToHiragana(String katakana) {
    return katakana.split('').map((char) {
      final code = char.codeUnitAt(0);
      if (code >= 0x30A1 && code <= 0x30F6) {
        return String.fromCharCode(code - 0x0060);
      }
      return char;
    }).join('');
  }

  /// Validate JAN (Japanese Article Number) barcode
  static bool isValidJAN(String barcode) {
    if (barcode.length != 13 && barcode.length != 8) {
      return false;
    }
    
    // Check if it's numeric
    if (!RegExp(r'^\d+$').hasMatch(barcode)) {
      return false;
    }
    
    // Check Japanese prefixes for JAN-13
    if (barcode.length == 13) {
      final prefix = barcode.substring(0, 3);
      return AppConstants.japaneseJanPrefixes.contains(prefix);
    }
    
    // JAN-8 validation (simplified)
    return barcode.length == 8;
  }

  /// Get business hours in Japanese format
  static String formatBusinessHours(TimeOfDay openTime, TimeOfDay closeTime) {
    final open = '${openTime.hour.toString().padLeft(2, '0')}:${openTime.minute.toString().padLeft(2, '0')}';
    final close = '${closeTime.hour.toString().padLeft(2, '0')}:${closeTime.minute.toString().padLeft(2, '0')}';
    return '営業時間：$open〜$close';
  }
}