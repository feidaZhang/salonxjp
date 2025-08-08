// SalonX POS Japanese Localization Manager
// Manages Japanese cultural compliance, keigo levels, and proper terminology

import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';

/// Keigo politeness levels for Japanese business context
enum KeigoLevel {
  /// Casual form - used internally between staff
  casual,
  
  /// Polite form (丁寧語) - standard business politeness
  teineigo,
  
  /// Respectful form (尊敬語) - when referring to customers
  sonkeigo,
  
  /// Humble form (謙譲語) - when referring to own actions toward customers
  kenjougo,
}

/// Context for determining appropriate keigo level
enum CommunicationContext {
  /// Internal staff communication
  internal,
  
  /// Customer-facing messages
  customerFacing,
  
  /// Error messages and apologies
  apologyRequired,
  
  /// Service descriptions and offerings
  serviceDescription,
  
  /// Payment and transaction contexts
  transaction,
  
  /// Welcome and farewell messages
  greeting,
}

/// Japanese localization manager with cultural compliance
class JapaneseLocalizationManager {
  static const Locale _japaneseLocale = Locale('ja', 'JP');
  static const Locale _englishLocale = Locale('en', 'US');

  /// Supported locales
  static const List<Locale> supportedLocales = [
    _japaneseLocale,
    _englishLocale,
  ];

  /// Localization delegates
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates = [
    GlobalMaterialLocalizations.delegate,
    GlobalWidgetsLocalizations.delegate,
    GlobalCupertinoLocalizations.delegate,
  ];

  /// Get appropriate keigo level for context
  static KeigoLevel getKeigoLevel(CommunicationContext context) {
    switch (context) {
      case CommunicationContext.internal:
        return KeigoLevel.teineigo;
      case CommunicationContext.customerFacing:
        return KeigoLevel.sonkeigo;
      case CommunicationContext.apologyRequired:
        return KeigoLevel.kenjougo;
      case CommunicationContext.serviceDescription:
        return KeigoLevel.teineigo;
      case CommunicationContext.transaction:
        return KeigoLevel.sonkeigo;
      case CommunicationContext.greeting:
        return KeigoLevel.sonkeigo;
    }
  }

  /// Get culturally compliant customer term
  static String getCustomerTerm(KeigoLevel level) {
    switch (level) {
      case KeigoLevel.casual:
      case KeigoLevel.teineigo:
      case KeigoLevel.sonkeigo:
      case KeigoLevel.kenjougo:
        return 'お客様'; // Always use honorific form for customers
    }
  }

  /// Format Japanese currency with proper separator
  static String formatCurrency(double amount) {
    final formatter = NumberFormat('#,###', 'ja_JP');
    return '¥${formatter.format(amount.round())}';
  }

  /// Format Japanese date in cultural format
  static String formatJapaneseDate(DateTime date, {bool includeDayOfWeek = false}) {
    final year = date.year;
    final month = date.month;
    final day = date.day;
    
    String formatted = '${year}年${month}月${day}日';
    
    if (includeDayOfWeek) {
      final dayOfWeek = _getJapaneseDayOfWeek(date.weekday);
      formatted = '$formatted（$dayOfWeek）';
    }
    
    return formatted;
  }

  /// Format Japanese time in 24-hour format
  static String formatJapaneseTime(DateTime time) {
    final hour = time.hour.toString().padLeft(2, '0');
    final minute = time.minute.toString().padLeft(2, '0');
    return '$hour:$minute';
  }

  /// Format Japanese datetime for appointments
  static String formatAppointmentDateTime(DateTime dateTime) {
    final date = formatJapaneseDate(dateTime, includeDayOfWeek: true);
    final time = formatJapaneseTime(dateTime);
    return '$date $time';
  }

  /// Format Japanese phone number
  static String formatJapanesePhoneNumber(String phoneNumber) {
    // Remove all non-digits
    final digits = phoneNumber.replaceAll(RegExp(r'[^\d]'), '');
    
    if (digits.length == 11) {
      // Mobile: 090-1234-5678
      if (digits.startsWith('070') || digits.startsWith('080') || digits.startsWith('090')) {
        return '${digits.substring(0, 3)}-${digits.substring(3, 7)}-${digits.substring(7)}';
      }
    }
    
    if (digits.length == 10) {
      // Landline: 03-1234-5678
      return '${digits.substring(0, 2)}-${digits.substring(2, 6)}-${digits.substring(6)}';
    }
    
    return phoneNumber; // Return original if format not recognized
  }

  /// Get polite loading message based on context
  static String getLoadingMessage(CommunicationContext context) {
    switch (context) {
      case CommunicationContext.customerFacing:
      case CommunicationContext.transaction:
        return '少々お待ちください...'; // Please wait a moment (polite)
      case CommunicationContext.internal:
      case CommunicationContext.serviceDescription:
        return '読み込み中...'; // Loading (standard)
      case CommunicationContext.apologyRequired:
        return 'お待たせして申し訳ございません...'; // Sorry for the wait (humble)
      case CommunicationContext.greeting:
        return 'お待ちください...'; // Please wait (respectful)
    }
  }

  /// Get appropriate error message based on context
  static String getErrorMessage(CommunicationContext context, [String? specificError]) {
    switch (context) {
      case CommunicationContext.customerFacing:
      case CommunicationContext.transaction:
      case CommunicationContext.apologyRequired:
        if (specificError != null) {
          return '申し訳ございません、$specificError'; // We apologize, [specific error]
        }
        return '申し訳ございません、エラーが発生しました'; // We apologize, an error occurred
      case CommunicationContext.internal:
      case CommunicationContext.serviceDescription:
        return specificError ?? 'エラーが発生しました'; // An error occurred
      case CommunicationContext.greeting:
        return '申し訳ございません'; // We apologize
    }
  }

  /// Get success message with appropriate politeness
  static String getSuccessMessage(CommunicationContext context, String action) {
    switch (context) {
      case CommunicationContext.customerFacing:
      case CommunicationContext.transaction:
        return '${action}が完了いたしました'; // [Action] has been completed (humble)
      case CommunicationContext.internal:
      case CommunicationContext.serviceDescription:
        return '${action}が完了しました'; // [Action] has been completed (polite)
      case CommunicationContext.apologyRequired:
        return 'お待たせいたしました、${action}が完了しました'; // Thank you for waiting, [action] completed
      case CommunicationContext.greeting:
        return '${action}完了です'; // [Action] completed
    }
  }

  /// Format Japanese name with proper order (family name first)
  static String formatJapaneseName(String familyName, String givenName, {bool includeHonorific = false}) {
    final fullName = '$familyName $givenName';
    return includeHonorific ? '$fullName 様' : fullName;
  }

  /// Get visit count message with cultural politeness
  static String formatVisitCount(int count) {
    if (count == 1) {
      return '初回のご来店'; // First visit
    }
    return '${count}回目のご来店'; // [Count]-th visit
  }

  /// Format duration in Japanese
  static String formatDuration(Duration duration) {
    if (duration.inHours > 0) {
      final hours = duration.inHours;
      final minutes = duration.inMinutes.remainder(60);
      if (minutes > 0) {
        return '${hours}時間${minutes}分';
      }
      return '${hours}時間';
    } else {
      return '${duration.inMinutes}分';
    }
  }

  /// Get Japanese day of week
  static String _getJapaneseDayOfWeek(int weekday) {
    switch (weekday) {
      case DateTime.monday:
        return '月';
      case DateTime.tuesday:
        return '火';
      case DateTime.wednesday:
        return '水';
      case DateTime.thursday:
        return '木';
      case DateTime.friday:
        return '金';
      case DateTime.saturday:
        return '土';
      case DateTime.sunday:
        return '日';
      default:
        return '';
    }
  }

  /// Validate Japanese text input
  static bool isValidJapaneseText(String text) {
    // Check if text contains Japanese characters (Hiragana, Katakana, Kanji)
    final japanesePattern = RegExp(r'[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF\u3400-\u4DBF]');
    return japanesePattern.hasMatch(text);
  }

  /// Get culturally appropriate status messages
  static Map<String, String> getStatusMessages() {
    return {
      'scheduled': '予約済み',
      'confirmed': '確認済み',
      'in_progress': '施術中',
      'completed': '完了',
      'cancelled': 'キャンセル',
      'no_show': '無断欠席',
      'available': '対応可能',
      'busy': '対応中',
      'offline': 'オフライン',
    };
  }

  /// Get payment method translations
  static Map<String, String> getPaymentMethodMessages() {
    return {
      'cash': '現金',
      'card': 'カード',
      'credit_card': 'クレジットカード',
      'debit_card': 'デビットカード',
      'electronic_money': '電子マネー',
      'qr_payment': 'QR決済',
    };
  }

  /// Get service category translations
  static Map<String, String> getServiceCategoryMessages() {
    return {
      'haircut': 'カット',
      'coloring': 'カラー',
      'perm': 'パーマ',
      'treatment': 'トリートメント',
      'styling': 'セット',
      'facial': 'フェイシャル',
      'massage': 'マッサージ',
      'manicure': 'ネイル',
      'eyebrow': 'アイブロウ',
      'eyelash': 'アイラッシュ',
    };
  }

  /// Cultural compliance validation
  static bool validateCulturalCompliance(String text) {
    // Check for forbidden customer terms
    final forbiddenTerms = [
      RegExp(r'\b(customer|customers)\b', caseSensitive: false),
      RegExp(r'\b(client|clients)\b', caseSensitive: false),
      RegExp(r'\buser(?!_id|Id|name|Name|Agent|Data|Profile)\b', caseSensitive: false),
    ];

    for (final pattern in forbiddenTerms) {
      if (pattern.hasMatch(text)) {
        return false;
      }
    }

    return true;
  }

  /// Get replacement suggestions for non-compliant terms
  static Map<String, String> getComplianceReplacements() {
    return {
      'customer': 'お客様',
      'customers': 'お客様',
      'client': 'お客様',
      'clients': 'お客様',
      'user': 'お客様',
      'users': 'お客様',
    };
  }
}

/// State notifier for managing current locale and keigo context
class LocalizationState {
  final Locale currentLocale;
  final KeigoLevel defaultKeigoLevel;
  final CommunicationContext currentContext;

  const LocalizationState({
    required this.currentLocale,
    required this.defaultKeigoLevel,
    required this.currentContext,
  });

  LocalizationState copyWith({
    Locale? currentLocale,
    KeigoLevel? defaultKeigoLevel,
    CommunicationContext? currentContext,
  }) {
    return LocalizationState(
      currentLocale: currentLocale ?? this.currentLocale,
      defaultKeigoLevel: defaultKeigoLevel ?? this.defaultKeigoLevel,
      currentContext: currentContext ?? this.currentContext,
    );
  }
}

class LocalizationManager extends StateNotifier<LocalizationState> {
  LocalizationManager() : super(const LocalizationState(
    currentLocale: Locale('ja', 'JP'),
    defaultKeigoLevel: KeigoLevel.teineigo,
    currentContext: CommunicationContext.internal,
  ));

  /// Set the current locale
  void setLocale(Locale locale) {
    state = state.copyWith(currentLocale: locale);
  }

  /// Set the default keigo level
  void setKeigoLevel(KeigoLevel level) {
    state = state.copyWith(defaultKeigoLevel: level);
  }

  /// Set the communication context
  void setContext(CommunicationContext context) {
    final newKeigoLevel = JapaneseLocalizationManager.getKeigoLevel(context);
    state = state.copyWith(
      currentContext: context,
      defaultKeigoLevel: newKeigoLevel,
    );
  }

  /// Check if current locale is Japanese
  bool get isJapanese => state.currentLocale.languageCode == 'ja';

  /// Get culturally appropriate customer term for current context
  String get customerTerm {
    if (!isJapanese) return 'Customer';
    return JapaneseLocalizationManager.getCustomerTerm(state.defaultKeigoLevel);
  }

  /// Format currency for current locale
  String formatCurrency(double amount) {
    if (isJapanese) {
      return JapaneseLocalizationManager.formatCurrency(amount);
    }
    return '¥${amount.toStringAsFixed(0)}';
  }

  /// Format date for current locale
  String formatDate(DateTime date, {bool includeDayOfWeek = false}) {
    if (isJapanese) {
      return JapaneseLocalizationManager.formatJapaneseDate(date, includeDayOfWeek: includeDayOfWeek);
    }
    return DateFormat.yMd('en_US').format(date);
  }

  /// Get loading message for current context
  String get loadingMessage {
    if (!isJapanese) return 'Loading...';
    return JapaneseLocalizationManager.getLoadingMessage(state.currentContext);
  }

  /// Get error message for current context
  String getErrorMessage([String? specificError]) {
    if (!isJapanese) return specificError ?? 'An error occurred';
    return JapaneseLocalizationManager.getErrorMessage(state.currentContext, specificError);
  }

  /// Get success message for current context
  String getSuccessMessage(String action) {
    if (!isJapanese) return '$action completed';
    return JapaneseLocalizationManager.getSuccessMessage(state.currentContext, action);
  }
}

/// Provider for localization management
final localizationManagerProvider = StateNotifierProvider<LocalizationManager, LocalizationState>(
  (ref) => LocalizationManager(),
);

/// Convenience providers
final currentLocaleProvider = Provider<Locale>((ref) {
  return ref.watch(localizationManagerProvider).currentLocale;
});

final isJapaneseProvider = Provider<bool>((ref) {
  return ref.watch(localizationManagerProvider.notifier).isJapanese;
});

final currentKeigoLevelProvider = Provider<KeigoLevel>((ref) {
  return ref.watch(localizationManagerProvider).defaultKeigoLevel;
});

final customerTermProvider = Provider<String>((ref) {
  return ref.watch(localizationManagerProvider.notifier).customerTerm;
});