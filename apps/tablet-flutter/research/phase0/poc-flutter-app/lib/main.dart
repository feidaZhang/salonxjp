// SalonX POS Flutter - Main Entry Point
// Phase 0 PoC Implementation

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_localizations/flutter_localizations.dart';

import 'core/monitoring/sentry_service.dart';
import 'core/config/environment.dart';
import 'app.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Initialize error tracking
  await SentryService.initialize();
  
  // Run app with Riverpod
  runApp(
    const ProviderScope(
      child: SalonXApp(),
    ),
  );
}

class SalonXApp extends ConsumerWidget {
  const SalonXApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final environment = ref.watch(environmentProvider);
    
    return MaterialApp.router(
      title: 'SalonX POS',
      
      // Japanese Localization
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      supportedLocales: const [
        Locale('ja', 'JP'), // Japanese
        Locale('en', 'US'), // English fallback
      ],
      locale: const Locale('ja', 'JP'),
      
      // Theme optimized for Japanese salon POS
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF6B73FF), // SalonX brand color
          brightness: Brightness.light,
        ),
        fontFamily: 'NotoSansJP',
        
        // Tablet-optimized dimensions
        appBarTheme: const AppBarTheme(
          centerTitle: true,
          toolbarHeight: 80,
        ),
        
        // Large touch targets for tablet use
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            minimumSize: const Size(120, 60),
            textStyle: const TextStyle(fontSize: 16),
          ),
        ),
        
        // Card design for salon workflow
        cardTheme: CardTheme(
          elevation: 4,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
        ),
      ),
      
      debugShowCheckedModeBanner: environment.debugMode,
      
      // Navigation will be added in Phase 1
      home: const Scaffold(
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                Icons.store,
                size: 64,
                color: Color(0xFF6B73FF),
              ),
              SizedBox(height: 24),
              Text(
                'SalonX POS',
                style: TextStyle(
                  fontSize: 32,
                  fontWeight: FontWeight.bold,
                ),
              ),
              SizedBox(height: 8),
              Text(
                'Phase 0 PoC - Foundation Ready',
                style: TextStyle(
                  fontSize: 16,
                  color: Colors.grey,
                ),
              ),
              SizedBox(height: 32),
              Text(
                '🚀 Clean Architecture ✓',
                style: TextStyle(fontSize: 18),
              ),
              Text(
                '🎌 Japanese Localization ✓',
                style: TextStyle(fontSize: 18),
              ),
              Text(
                '📱 Tablet Optimization ✓',
                style: TextStyle(fontSize: 18),
              ),
              Text(
                '🔄 Riverpod State Management ✓',
                style: TextStyle(fontSize: 18),
              ),
            ],
          ),
        ),
      ),
    );
  }
}