# SalonX Tablet POS - Flutter Implementation

## Overview

This is the Flutter implementation of the SalonX Tablet POS application, migrated from React Native for better hardware integration and cross-platform support.

## Technology Stack

- **Framework**: Flutter 3.x
- **Language**: Dart
- **Backend**: Supabase (shared with admin portal)
- **State Management**: Riverpod 2.x
- **Local Storage**: Hive
- **Routing**: Go Router

## Target Platforms

- iOS (iPad)
- Android (Tablets, including Sunmi POS devices)

## Hardware Integrations

- Star Micronics Printers
- Adyen Payment Terminals
- Sunmi Built-in Hardware
- LINE Messaging API

## Project Setup

### Prerequisites

1. Install Flutter SDK:
```bash
# macOS
brew install --cask flutter

# Verify installation
flutter doctor
```

2. Install IDE extensions:
- VS Code: Dart-Code.flutter
- Android Studio: Flutter plugin

### Initialize Project

```bash
# Navigate to project directory
cd apps/tablet-flutter

# Create Flutter project
flutter create . --org com.salonxjp --project-name salonx_tablet --platforms ios,android

# Install dependencies
flutter pub get

# Run on iOS simulator
flutter run -d ios

# Run on Android emulator
flutter run -d android
```

## Project Structure

```
lib/
├── core/
│   ├── api/           # Supabase client and API calls
│   ├── models/        # Data models
│   ├── utils/         # Utilities
│   └── constants/     # App constants
├── features/
│   ├── auth/          # Authentication
│   ├── pos/           # POS transactions
│   ├── appointments/  # Appointment management
│   ├── clients/       # Client management
│   └── inventory/     # Inventory tracking
├── shared/
│   ├── widgets/       # Reusable widgets
│   ├── themes/        # Material theme
│   └── localization/  # Japanese translations
└── main.dart          # App entry point
```

## Key Dependencies

```yaml
dependencies:
  flutter:
    sdk: flutter
  
  # Backend
  supabase_flutter: ^2.0.0
  
  # State Management
  flutter_riverpod: ^2.4.0
  
  # Routing
  go_router: ^13.0.0
  
  # Local Storage
  hive_flutter: ^1.1.0
  
  # UI
  flutter_screenutil: ^5.9.0
  google_fonts: ^6.1.0
  
  # Hardware SDKs
  # star_micronics: ^latest
  # adyen_flutter: ^latest
  # sunmi_printer_plus: ^latest
  
  # Localization
  flutter_localizations:
    sdk: flutter
```

## Development Guidelines

### Code Style

- Follow Flutter/Dart conventions
- Use meaningful variable names
- Add Japanese comments for cultural elements
- Maintain 80% test coverage

### Japanese Cultural Compliance

- Always use `お客様` for customers
- Format dates as `YYYY年MM月DD日`
- Include 10% consumption tax
- Use polite error messages

### State Management Pattern

```dart
// Example Riverpod provider
final clientsProvider = FutureProvider<List<Client>>((ref) async {
  final supabase = ref.watch(supabaseProvider);
  final response = await supabase
      .from('clients')
      .select()
      .order('created_at', ascending: false);
  return response.map((json) => Client.fromJson(json)).toList();
});
```

### Testing

```bash
# Run all tests
flutter test

# Run with coverage
flutter test --coverage

# Run specific test file
flutter test test/features/pos/pos_test.dart
```

## Migration from React Native

This Flutter implementation replaces the React Native tablet app. Key improvements:

1. **Better Hardware Support**: Native SDKs for printers and payment terminals
2. **True Cross-Platform**: Single codebase for iPad and Android
3. **Simpler Architecture**: No complex state management layers
4. **Better Performance**: Native compilation
5. **Easier Maintenance**: Cleaner codebase structure

## Shared Backend

This app shares the same Supabase backend with the Next.js admin portal:

- Database: PostgreSQL with RLS
- Authentication: Supabase Auth
- Real-time: Supabase Realtime subscriptions
- Storage: Supabase Storage for photos

## Build & Deployment

### iOS Build

```bash
# Development build
flutter build ios --debug

# Production build
flutter build ios --release

# Deploy to TestFlight
# Use Xcode or fastlane
```

### Android Build

```bash
# Development build
flutter build apk --debug

# Production build
flutter build apk --release

# Bundle for Play Store
flutter build appbundle --release
```

## Environment Variables

Create `.env` file:

```
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Support

For issues or questions, refer to:
- Flutter documentation: https://docs.flutter.dev
- Supabase Flutter docs: https://supabase.com/docs/guides/with-flutter
- Project requirements: /Requirements/