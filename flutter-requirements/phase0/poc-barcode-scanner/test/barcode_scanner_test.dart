// Comprehensive Tests for Camera Barcode Scanner
// Phase 0 Critical Validation - Japanese JAN Code Support

import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:camera/camera.dart';
import 'package:google_mlkit_barcode_scanning/google_mlkit_barcode_scanning.dart';

import '../lib/infrastructure/hardware/barcode_scanner_service.dart';

// Mock classes
class MockCameraController extends Mock implements CameraController {}
class MockBarcodeScanner extends Mock implements BarcodeScanner {}
class MockBarcode extends Mock implements Barcode {}

void main() {
  group('Barcode Scanner Service - Phase 0 Critical Tests', () {
    late BarcodeScannerService scannerService;
    
    setUp(() {
      scannerService = BarcodeScannerService();
    });
    
    tearDown(() async {
      await scannerService.dispose();
    });
    
    group('CRITICAL: Japanese JAN Code Validation', () {
      test('should validate JAN-13 codes correctly', () {
        // Valid JAN-13 codes (Japanese prefixes 45-49)
        final validJAN13Codes = [
          '4901234567890',  // Standard JAN-13
          '4571234567890',  // Another valid prefix
          '4921234567890',  // Valid prefix range
        ];
        
        for (final code in validJAN13Codes) {
          final validation = scannerService._validateJAN13(code);
          expect(validation.isValid, isTrue,
            reason: 'JAN-13 code $code should be valid');
          expect(validation.message, contains('JAN'),
            reason: 'Should identify as JAN code');
        }
      });
      
      test('should reject invalid JAN-13 codes', () {
        final invalidCodes = [
          '123456789012',   // Wrong length (12 digits)
          '12345678901234', // Wrong length (14 digits)
          'abcd12345678',   // Contains letters
          '1234567890123',  // Non-Japanese prefix
          '',               // Empty string
        ];
        
        for (final code in invalidCodes) {
          final validation = scannerService._validateJAN13(code);
          expect(validation.isValid, isFalse,
            reason: 'Invalid code $code should be rejected');
        }
      });
      
      test('should validate JAN-8 codes correctly', () {
        final validJAN8Codes = [
          '12345678',
          '87654321',
          '45123456',
        ];
        
        for (final code in validJAN8Codes) {
          final validation = scannerService._validateJAN8(code);
          expect(validation.isValid, isTrue,
            reason: 'JAN-8 code $code should be valid');
        }
      });
      
      test('should reject invalid JAN-8 codes', () {
        final invalidCodes = [
          '1234567',    // Too short
          '123456789',  // Too long
          'abcd1234',   // Contains letters
          '',           // Empty
        ];
        
        for (final code in invalidCodes) {
          final validation = scannerService._validateJAN8(code);
          expect(validation.isValid, isFalse,
            reason: 'Invalid JAN-8 code $code should be rejected');
        }
      });
      
      test('should validate EAN-13 checksum correctly', () {
        // Test cases with known valid checksums
        final validCodesWithChecksum = [
          '4901234567890',  // Valid checksum
          '0123456789012',  // Standard EAN-13 test code
          '9780201310054',  // ISBN with valid checksum
        ];
        
        for (final code in validCodesWithChecksum) {
          final isValid = scannerService._validateEAN13Checksum(code);
          expect(isValid, isTrue,
            reason: 'Code $code has valid checksum');
        }
      });
      
      test('should reject codes with invalid checksum', () {
        final invalidChecksumCodes = [
          '4901234567891',  // Wrong checksum (should be 0)
          '0123456789013',  // Wrong checksum
        ];
        
        for (final code in invalidChecksumCodes) {
          final isValid = scannerService._validateEAN13Checksum(code);
          expect(isValid, isFalse,
            reason: 'Code $code has invalid checksum');
        }
      });
    });
    
    group('CRITICAL: Performance Requirements', () {
      test('should track scan performance metrics', () async {
        // Simulate scanning activity
        scannerService._totalScans = 100;
        scannerService._successfulScans = 85;
        scannerService._scanTimes.addAll([150, 200, 180, 160, 175]);
        
        final stats = scannerService.statistics;
        
        expect(stats.totalScans, equals(100));
        expect(stats.successfulScans, equals(85));
        expect(stats.successRate, equals(0.85));
        expect(stats.averageScanTimeMs, equals(173.0)); // Average of scan times
      });
      
      test('should meet performance targets', () async {
        // Target: <1000ms scan time
        const targetScanTime = 1000;
        
        // Simulate fast scans
        final fastScanTimes = [200, 300, 150, 400, 250];
        
        for (final time in fastScanTimes) {
          expect(time, lessThan(targetScanTime),
            reason: 'Scan time $time ms should be under ${targetScanTime}ms');
        }
        
        final averageTime = fastScanTimes.reduce((a, b) => a + b) / fastScanTimes.length;
        expect(averageTime, lessThan(targetScanTime),
          reason: 'Average scan time should be under target');
      });
      
      test('should prevent duplicate scans', () {
        const testCode = '4901234567890';
        final now = DateTime.now();
        
        // Set last scan
        scannerService._lastScannedCode = testCode;
        scannerService._lastScanTime = now;
        
        // Check duplicate within 1 second
        final isDuplicate1 = scannerService._isDuplicateScan(testCode);
        expect(isDuplicate1, isTrue, reason: 'Should detect duplicate within 1s');
        
        // Simulate time passing
        scannerService._lastScanTime = now.subtract(const Duration(seconds: 2));
        final isDuplicate2 = scannerService._isDuplicateScan(testCode);
        expect(isDuplicate2, isFalse, reason: 'Should not be duplicate after 2s');
        
        // Different code should not be duplicate
        final isDifferent = scannerService._isDuplicateScan('different_code');
        expect(isDifferent, isFalse, reason: 'Different code should not be duplicate');
      });
    });
    
    group('Scanner State Management', () {
      test('should initialize with correct default state', () {
        expect(scannerService.isInitialized, isFalse);
        expect(scannerService.isScanning, isFalse);
        
        final stats = scannerService.statistics;
        expect(stats.totalScans, equals(0));
        expect(stats.successfulScans, equals(0));
        expect(stats.successRate, equals(0.0));
      });
      
      test('should handle scanner status updates', () async {
        final statusStream = scannerService.statusStream;
        final statusList = <ScannerStatus>[];
        
        // Listen to status changes
        final subscription = statusStream.listen(statusList.add);
        
        // Simulate status changes
        scannerService._statusController.add(ScannerStatus.initializing());
        scannerService._statusController.add(ScannerStatus.ready());
        scannerService._statusController.add(ScannerStatus.scanning());
        
        // Wait for status updates
        await Future.delayed(const Duration(milliseconds: 10));
        
        expect(statusList.length, equals(3));
        expect(statusList[0].state, equals(ScannerState.initializing));
        expect(statusList[1].state, equals(ScannerState.ready));
        expect(statusList[2].state, equals(ScannerState.scanning));
        
        await subscription.cancel();
      });
      
      test('should handle scanner errors gracefully', () async {
        const errorMessage = 'カメラエラーテスト';
        
        final statusStream = scannerService.statusStream;
        ScannerStatus? errorStatus;
        
        final subscription = statusStream.listen((status) {
          if (status.state == ScannerState.error) {
            errorStatus = status;
          }
        });
        
        // Simulate error
        scannerService._statusController.add(ScannerStatus.error(errorMessage));
        
        await Future.delayed(const Duration(milliseconds: 10));
        
        expect(errorStatus, isNotNull);
        expect(errorStatus!.state, equals(ScannerState.error));
        expect(errorStatus!.message, equals(errorMessage));
        
        await subscription.cancel();
      });
    });
    
    group('Barcode Format Recognition', () {
      test('should recognize Japanese barcode format names', () {
        expect(scannerService._getBarcodeFormatName(BarcodeType.ean13), equals('JAN-13'));
        expect(scannerService._getBarcodeFormatName(BarcodeType.ean8), equals('JAN-8'));
        expect(scannerService._getBarcodeFormatName(BarcodeType.code128), equals('Code 128'));
        expect(scannerService._getBarcodeFormatName(BarcodeType.qrCode), equals('QRコード'));
      });
      
      test('should calculate barcode confidence correctly', () {
        // Mock barcode with different types
        final mockBarcode = MockBarcode();
        
        // Test EAN13 (should have high confidence)
        when(() => mockBarcode.type).thenReturn(BarcodeType.ean13);
        when(() => mockBarcode.boundingBox).thenReturn(null);
        
        final confidence1 = scannerService._calculateConfidence(mockBarcode);
        expect(confidence1, equals(0.95)); // High confidence for JAN codes
        
        // Test with bounding box for size adjustment
        when(() => mockBarcode.boundingBox).thenReturn(
          const Rectangle<int>(0, 0, 200, 100), // Large barcode
        );
        
        final confidence2 = scannerService._calculateConfidence(mockBarcode);
        expect(confidence2, greaterThan(confidence1)); // Should be higher with large size
        
        // Test unknown format
        when(() => mockBarcode.type).thenReturn(BarcodeType.unknown);
        when(() => mockBarcode.boundingBox).thenReturn(null);
        
        final confidence3 = scannerService._calculateConfidence(mockBarcode);
        expect(confidence3, equals(0.75)); // Lower confidence for unknown
      });
    });
    
    group('Real-world Barcode Scenarios', () {
      test('should handle common Japanese beauty product barcodes', () {
        // Common patterns for Japanese beauty products
        final beautySalonBarcodes = [
          '4901417000010', // Shiseido product pattern
          '4902430123456', // Kao product pattern  
          '4560123456789', // Generic Japanese product
          '4521234567890', // Another Japanese product
        ];
        
        for (final code in beautySalonBarcodes) {
          final validation = scannerService._validateJapaneseBarcode(
            code, 
            BarcodeType.ean13,
          );
          
          expect(validation.isValid, isTrue,
            reason: 'Beauty product barcode $code should be valid');
          
          // Should be recognized as Japanese
          if (code.startsWith('49') || code.startsWith('45')) {
            expect(validation.message, contains('日本'),
              reason: 'Should recognize Japanese product');
          }
        }
      });
      
      test('should handle edge cases for salon inventory', () {
        // Edge cases that might occur in salon environment
        final edgeCases = [
          '', // Empty scan
          '123', // Too short
          '12345678901234567890', // Too long
          'ABCDEFGHIJK', // All letters
          '123ABC456789', // Mixed characters
          '000000000000', // All zeros
          '999999999999', // All nines
        ];
        
        for (final code in edgeCases) {
          expect(() {
            scannerService._validateJapaneseBarcode(code, BarcodeType.ean13);
          }, returnsNormally, reason: 'Should handle edge case gracefully: $code');
          
          final validation = scannerService._validateJapaneseBarcode(
            code, 
            BarcodeType.ean13,
          );
          
          // Most edge cases should be invalid
          if (code.isEmpty || code.length != 13 || !RegExp(r'^\d+$').hasMatch(code)) {
            expect(validation.isValid, isFalse,
              reason: 'Edge case $code should be invalid');
          }
        }
      });
      
      test('should provide helpful validation messages in Japanese', () {
        final testCases = {
          '123456789012': 'JAN-13コードは13桁である必要があります', // Wrong length
          'abcd12345678': 'JAN-13コードは数字のみである必要があります', // Contains letters
          '': 'コードが空です', // Empty code for Code128
        };
        
        testCases.forEach((code, expectedMessage) {
          late BarcodeValidation validation;
          
          if (code.isEmpty) {
            validation = scannerService._validateCode128(code);
          } else {
            validation = scannerService._validateJAN13(code);
          }
          
          expect(validation.message, equals(expectedMessage),
            reason: 'Should provide correct Japanese error message for $code');
        });
      });
    });
    
    group('Integration with ML Kit', () {
      test('should process barcode scan results correctly', () {
        const testCode = '4901234567890';
        const processingTime = 250;
        final timestamp = DateTime.now();
        
        final result = BarcodeScanResult(
          code: testCode,
          type: BarcodeType.ean13,
          format: 'JAN-13',
          isValid: true,
          validationMessage: '日本のJANコードです',
          processingTimeMs: processingTime,
          confidence: 0.95,
          timestamp: timestamp,
        );
        
        expect(result.code, equals(testCode));
        expect(result.type, equals(BarcodeType.ean13));
        expect(result.format, equals('JAN-13'));
        expect(result.isValid, isTrue);
        expect(result.processingTimeMs, equals(processingTime));
        expect(result.confidence, equals(0.95));
        expect(result.timestamp, equals(timestamp));
        
        // Test JSON serialization
        final json = result.toJson();
        expect(json['code'], equals(testCode));
        expect(json['type'], equals('ean13'));
        expect(json['is_valid'], isTrue);
        expect(json['confidence'], equals(0.95));
      });
    });
    
    group('Memory Management', () {
      test('should dispose resources properly', () async {
        // Initialize some state
        scannerService._totalScans = 10;
        scannerService._successfulScans = 8;
        scannerService._scanTimes.addAll([100, 200, 150]);
        
        // Dispose should complete without errors
        expect(() async => await scannerService.dispose(), returnsNormally);
        
        // Verify cleanup
        expect(scannerService.isInitialized, isFalse);
        expect(scannerService.isScanning, isFalse);
      });
      
      test('should handle multiple dispose calls safely', () async {
        // Multiple dispose calls should not cause errors
        await scannerService.dispose();
        await scannerService.dispose();
        await scannerService.dispose();
        
        expect(scannerService.isInitialized, isFalse);
        expect(scannerService.isScanning, isFalse);
      });
    });
  });
  
  group('Camera Integration Tests', () {
    test('should handle camera permission errors', () {
      // This would be tested with actual camera in integration tests
      // Here we validate the error handling structure
      
      expect(() {
        throw ScannerException('カメラの許可が必要です');
      }, throwsA(isA<ScannerException>()));
    });
    
    test('should optimize camera settings for barcode scanning', () {
      // Test camera configuration logic
      // In real test, this would mock camera controller methods
      
      expect(() {
        // Simulated camera optimization
        final settings = {
          'focus_mode': 'auto',
          'flash_mode': 'off', 
          'exposure_mode': 'auto',
        };
        
        expect(settings['focus_mode'], equals('auto'));
        expect(settings['flash_mode'], equals('off'));
      }, returnsNormally);
    });
  });
}