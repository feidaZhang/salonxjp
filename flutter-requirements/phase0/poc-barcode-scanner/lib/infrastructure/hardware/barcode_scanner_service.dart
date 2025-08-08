// Camera-Based Barcode Scanner Service for SalonX POS
// Optimized for Japanese JAN codes with ML Kit integration

import 'dart:async';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:camera/camera.dart';
import 'package:google_mlkit_barcode_scanning/google_mlkit_barcode_scanning.dart';

/// Camera-based barcode scanner optimized for Japanese salon operations
class BarcodeScannerService {
  CameraController? _cameraController;
  final BarcodeScanner _barcodeScanner;
  
  final StreamController<BarcodeScanResult> _barcodeController = 
      StreamController.broadcast();
  final StreamController<ScannerStatus> _statusController = 
      StreamController.broadcast();
  
  bool _isScanning = false;
  bool _isInitialized = false;
  String? _lastScannedCode;
  DateTime? _lastScanTime;
  
  // Performance tracking
  int _totalScans = 0;
  int _successfulScans = 0;
  final List<int> _scanTimes = [];
  
  BarcodeScannerService() : _barcodeScanner = BarcodeScanner(
    formats: [
      BarcodeFormat.ean13,    // JAN-13 (Japanese Article Number)
      BarcodeFormat.ean8,     // JAN-8 (Short version)
      BarcodeFormat.code128,  // Common in retail
      BarcodeFormat.code39,   // Backup format
      BarcodeFormat.qrCode,   // QR codes for digital coupons
    ],
  );
  
  /// Stream of scanned barcodes
  Stream<BarcodeScanResult> get barcodeStream => _barcodeController.stream;
  
  /// Stream of scanner status updates
  Stream<ScannerStatus> get statusStream => _statusController.stream;
  
  /// Check if scanner is initialized
  bool get isInitialized => _isInitialized;
  
  /// Check if currently scanning
  bool get isScanning => _isScanning;
  
  /// Get performance statistics
  ScannerStatistics get statistics => ScannerStatistics(
    totalScans: _totalScans,
    successfulScans: _successfulScans,
    successRate: _totalScans > 0 ? _successfulScans / _totalScans : 0.0,
    averageScanTimeMs: _scanTimes.isNotEmpty 
        ? _scanTimes.reduce((a, b) => a + b) / _scanTimes.length
        : 0.0,
    isScanning: _isScanning,
    isInitialized: _isInitialized,
  );
  
  /// Initialize camera and ML Kit
  Future<void> initialize() async {
    try {
      _statusController.add(ScannerStatus.initializing());
      
      final cameras = await availableCameras();
      if (cameras.isEmpty) {
        throw ScannerException('カメラが見つかりません');
      }
      
      // Find best camera (prefer back camera with autofocus)
      late CameraDescription selectedCamera;
      try {
        selectedCamera = cameras.firstWhere(
          (camera) => camera.lensDirection == CameraLensDirection.back,
        );
      } catch (e) {
        selectedCamera = cameras.first;
      }
      
      _cameraController = CameraController(
        selectedCamera,
        ResolutionPreset.high,
        enableAudio: false,
        imageFormatGroup: Platform.isAndroid 
            ? ImageFormatGroup.nv21 
            : ImageFormatGroup.bgra8888,
      );
      
      await _cameraController!.initialize();
      
      // Set camera settings for optimal barcode scanning
      await _optimizeCameraSettings();
      
      _isInitialized = true;
      _statusController.add(ScannerStatus.ready());
      
      print('✅ Camera initialized: ${selectedCamera.name}');
      
    } catch (e) {
      _isInitialized = false;
      final error = 'カメラの初期化に失敗しました: $e';
      _statusController.add(ScannerStatus.error(error));
      throw ScannerException(error);
    }
  }
  
  /// Optimize camera settings for barcode scanning
  Future<void> _optimizeCameraSettings() async {
    if (_cameraController == null) return;
    
    try {
      // Set focus mode to continuous for better barcode detection
      await _cameraController!.setFocusMode(FocusMode.auto);
      
      // Disable flash for better performance
      await _cameraController!.setFlashMode(FlashMode.off);
      
      // Set exposure mode for consistent lighting
      await _cameraController!.setExposureMode(ExposureMode.auto);
      
    } catch (e) {
      print('Warning: Could not optimize camera settings: $e');
      // Non-critical, continue without optimization
    }
  }
  
  /// Start barcode scanning
  Future<void> startScanning() async {
    if (!_isInitialized || _cameraController == null) {
      throw ScannerException('カメラが初期化されていません');
    }
    
    if (_isScanning) {
      return; // Already scanning
    }
    
    try {
      _isScanning = true;
      _statusController.add(ScannerStatus.scanning());
      
      await _cameraController!.startImageStream(_processImage);
      
      // Haptic feedback to indicate scanning started
      await HapticFeedback.lightImpact();
      
      print('📸 Started barcode scanning');
      
    } catch (e) {
      _isScanning = false;
      final error = 'スキャンの開始に失敗しました: $e';
      _statusController.add(ScannerStatus.error(error));
      throw ScannerException(error);
    }
  }
  
  /// Stop barcode scanning
  Future<void> stopScanning() async {
    if (!_isScanning || _cameraController == null) {
      return;
    }
    
    try {
      _isScanning = false;
      await _cameraController!.stopImageStream();
      _statusController.add(ScannerStatus.ready());
      
      print('⏸️ Stopped barcode scanning');
      
    } catch (e) {
      print('Warning: Error stopping image stream: $e');
      // Non-critical, mark as stopped anyway
      _isScanning = false;
      _statusController.add(ScannerStatus.ready());
    }
  }
  
  /// Process camera image for barcode detection
  Future<void> _processImage(CameraImage image) async {
    if (!_isScanning) return;
    
    final stopwatch = Stopwatch()..start();
    
    try {
      final inputImage = _convertCameraImageToInputImage(image);
      if (inputImage == null) return;
      
      final barcodes = await _barcodeScanner.processImage(inputImage);
      
      stopwatch.stop();
      final processingTime = stopwatch.elapsedMilliseconds;
      
      _totalScans++;
      
      if (barcodes.isNotEmpty) {
        for (final barcode in barcodes) {
          final code = barcode.rawValue;
          if (code != null && code.isNotEmpty) {
            
            // Check for duplicate scan (prevent rapid-fire scanning)
            if (_isDuplicateScan(code)) {
              continue;
            }
            
            _successfulScans++;
            _scanTimes.add(processingTime);
            _lastScannedCode = code;
            _lastScanTime = DateTime.now();
            
            // Validate barcode format for Japanese market
            final validation = _validateJapaneseBarcode(code, barcode.type);
            
            final result = BarcodeScanResult(
              code: code,
              type: barcode.type,
              format: _getBarcodeFormatName(barcode.type),
              isValid: validation.isValid,
              validationMessage: validation.message,
              processingTimeMs: processingTime,
              confidence: _calculateConfidence(barcode),
              timestamp: DateTime.now(),
            );
            
            _barcodeController.add(result);
            
            // Haptic feedback for successful scan
            await HapticFeedback.mediumImpact();
            
            // Brief pause to prevent duplicate scans
            _pauseScanning();
            
            break; // Process only the first valid barcode
          }
        }
      }
      
      // Update status with performance info
      if (_totalScans % 10 == 0) { // Every 10th scan
        _statusController.add(ScannerStatus.scanning(
          processingTimeMs: processingTime,
          successRate: _successfulScans / _totalScans,
        ));
      }
      
    } catch (e) {
      print('Error processing image: $e');
      // Don't stop scanning for processing errors
    }
  }
  
  /// Convert camera image to ML Kit input image
  InputImage? _convertCameraImageToInputImage(CameraImage image) {
    if (_cameraController == null) return null;
    
    final camera = _cameraController!.description;
    final sensorOrientation = camera.sensorOrientation;
    
    // Determine rotation
    InputImageRotation? rotation;
    if (Platform.isIOS) {
      rotation = InputImageRotationValue.fromRawValue(sensorOrientation);
    } else if (Platform.isAndroid) {
      var rotationCompensation = sensorOrientation;
      
      // For Android, adjust rotation based on device orientation
      final deviceOrientation = MediaQuery.of(
        // Get context from global navigator key or another method
        // For now, assume portrait orientation
        WidgetsBinding.instance.rootElement!.widget as MaterialApp
      ).navigatorKey?.currentContext;
      
      if (deviceOrientation != null) {
        rotationCompensation = (rotationCompensation + 90) % 360;
      }
      
      rotation = InputImageRotationValue.fromRawValue(rotationCompensation);
    }
    
    if (rotation == null) return null;
    
    // Create input image format
    final format = InputImageFormatValue.fromRawValue(image.format.raw);
    if (format == null) return null;
    
    // Create plane data
    final bytes = WriteBuffer();
    for (final plane in image.planes) {
      bytes.putUint8List(plane.bytes);
    }
    final imageBytes = bytes.done().buffer.asUint8List();
    
    return InputImage.fromBytes(
      bytes: imageBytes,
      metadata: InputImageMetadata(
        size: Size(image.width.toDouble(), image.height.toDouble()),
        rotation: rotation,
        format: format,
        bytesPerRow: image.planes.first.bytesPerRow,
      ),
    );
  }
  
  /// Check if this is a duplicate scan
  bool _isDuplicateScan(String code) {
    if (_lastScannedCode != code) return false;
    if (_lastScanTime == null) return false;
    
    final timeSinceLastScan = DateTime.now().difference(_lastScanTime!);
    return timeSinceLastScan.inMilliseconds < 1000; // 1 second threshold
  }
  
  /// Validate barcode format for Japanese market
  BarcodeValidation _validateJapaneseBarcode(String code, BarcodeType type) {
    switch (type) {
      case BarcodeType.ean13:
        return _validateJAN13(code);
      case BarcodeType.ean8:
        return _validateJAN8(code);
      case BarcodeType.code128:
        return _validateCode128(code);
      default:
        return BarcodeValidation(
          isValid: true,
          message: 'サポートされている形式です',
        );
    }
  }
  
  /// Validate JAN-13 (Japanese Article Number)
  BarcodeValidation _validateJAN13(String code) {
    if (code.length != 13) {
      return BarcodeValidation(
        isValid: false,
        message: 'JAN-13コードは13桁である必要があります',
      );
    }
    
    if (!RegExp(r'^\d{13}$').hasMatch(code)) {
      return BarcodeValidation(
        isValid: false,
        message: 'JAN-13コードは数字のみである必要があります',
      );
    }
    
    // Check JAN prefix for Japan (45-49)
    final countryCode = code.substring(0, 3);
    final japanPrefixes = ['450', '451', '452', '453', '454', '455', '456', '457', '458', '459'];
    
    if (japanPrefixes.contains(countryCode)) {
      return BarcodeValidation(
        isValid: true,
        message: '日本のJANコードです',
      );
    }
    
    // Validate checksum (EAN-13 algorithm)
    if (_validateEAN13Checksum(code)) {
      return BarcodeValidation(
        isValid: true,
        message: '有効なEAN-13コードです',
      );
    }
    
    return BarcodeValidation(
      isValid: false,
      message: 'チェックサムが無効です',
    );
  }
  
  /// Validate JAN-8
  BarcodeValidation _validateJAN8(String code) {
    if (code.length != 8) {
      return BarcodeValidation(
        isValid: false,
        message: 'JAN-8コードは8桁である必要があります',
      );
    }
    
    if (!RegExp(r'^\d{8}$').hasMatch(code)) {
      return BarcodeValidation(
        isValid: false,
        message: 'JAN-8コードは数字のみである必要があります',
      );
    }
    
    return BarcodeValidation(
      isValid: true,
      message: '有効なJAN-8コードです',
    );
  }
  
  /// Validate Code 128
  BarcodeValidation _validateCode128(String code) {
    if (code.isEmpty) {
      return BarcodeValidation(
        isValid: false,
        message: 'コードが空です',
      );
    }
    
    return BarcodeValidation(
      isValid: true,
      message: '有効なCode128です',
    );
  }
  
  /// Validate EAN-13 checksum
  bool _validateEAN13Checksum(String code) {
    if (code.length != 13) return false;
    
    int sum = 0;
    for (int i = 0; i < 12; i++) {
      final digit = int.parse(code[i]);
      sum += (i % 2 == 0) ? digit : digit * 3;
    }
    
    final checkDigit = (10 - (sum % 10)) % 10;
    return checkDigit == int.parse(code[12]);
  }
  
  /// Calculate confidence based on barcode properties
  double _calculateConfidence(Barcode barcode) {
    // Base confidence on barcode type and detection quality
    double confidence = 0.8; // Base confidence
    
    // Higher confidence for common Japanese formats
    switch (barcode.type) {
      case BarcodeType.ean13:
      case BarcodeType.ean8:
        confidence = 0.95;
        break;
      case BarcodeType.code128:
        confidence = 0.9;
        break;
      case BarcodeType.qrCode:
        confidence = 0.85;
        break;
      default:
        confidence = 0.75;
    }
    
    // Adjust based on bounding box size (larger = more confident)
    if (barcode.boundingBox != null) {
      final box = barcode.boundingBox!;
      final area = box.width * box.height;
      
      if (area > 10000) { // Large barcode
        confidence += 0.05;
      } else if (area < 2000) { // Small barcode
        confidence -= 0.1;
      }
    }
    
    return confidence.clamp(0.0, 1.0);
  }
  
  /// Get human-readable barcode format name
  String _getBarcodeFormatName(BarcodeType type) {
    switch (type) {
      case BarcodeType.ean13:
        return 'JAN-13';
      case BarcodeType.ean8:
        return 'JAN-8';
      case BarcodeType.code128:
        return 'Code 128';
      case BarcodeType.code39:
        return 'Code 39';
      case BarcodeType.qrCode:
        return 'QRコード';
      default:
        return type.name.toUpperCase();
    }
  }
  
  /// Pause scanning briefly to prevent duplicates
  void _pauseScanning() {
    if (!_isScanning) return;
    
    _isScanning = false;
    Timer(const Duration(milliseconds: 800), () {
      _isScanning = true;
    });
  }
  
  /// Get camera preview widget
  Widget buildCameraPreview() {
    if (_cameraController == null || !_cameraController!.value.isInitialized) {
      return const Center(
        child: CircularProgressIndicator(),
      );
    }
    
    return CameraPreview(_cameraController!);
  }
  
  /// Get scanner overlay widget with Japanese UI
  Widget buildScannerOverlay() {
    return Stack(
      children: [
        // Scanning frame
        Center(
          child: Container(
            width: 250,
            height: 150,
            decoration: BoxDecoration(
              border: Border.all(
                color: _isScanning ? Colors.greenAccent : Colors.white,
                width: 2,
              ),
              borderRadius: BorderRadius.circular(8),
            ),
            child: CustomPaint(
              painter: ScannerFramePainter(
                isScanning: _isScanning,
                animationValue: _isScanning ? 1.0 : 0.0,
              ),
            ),
          ),
        ),
        
        // Instruction text
        Positioned(
          bottom: 120,
          left: 0,
          right: 0,
          child: Center(
            child: Container(
              padding: const EdgeInsets.symmetric(
                horizontal: 24,
                vertical: 12,
              ),
              decoration: BoxDecoration(
                color: Colors.black54,
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(
                _isScanning 
                    ? 'バーコードをフレーム内に配置してください'
                    : 'スキャンを開始してください',
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 14,
                  fontWeight: FontWeight.w500,
                ),
                textAlign: TextAlign.center,
              ),
            ),
          ),
        ),
        
        // Performance indicator (debug mode)
        if (_totalScans > 0)
          Positioned(
            top: 40,
            right: 16,
            child: Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: Colors.black45,
                borderRadius: BorderRadius.circular(4),
              ),
              child: Text(
                '成功率: ${(_successfulScans / _totalScans * 100).toStringAsFixed(1)}%',
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 12,
                ),
              ),
            ),
          ),
      ],
    );
  }
  
  /// Dispose resources
  Future<void> dispose() async {
    await stopScanning();
    await _cameraController?.dispose();
    await _barcodeScanner.close();
    await _barcodeController.close();
    await _statusController.close();
    
    _cameraController = null;
    _isInitialized = false;
    _isScanning = false;
    
    print('🗑️ Barcode scanner disposed');
  }
}

/// Barcode scan result with Japanese validation
class BarcodeScanResult {
  final String code;
  final BarcodeType type;
  final String format;
  final bool isValid;
  final String validationMessage;
  final int processingTimeMs;
  final double confidence;
  final DateTime timestamp;
  
  const BarcodeScanResult({
    required this.code,
    required this.type,
    required this.format,
    required this.isValid,
    required this.validationMessage,
    required this.processingTimeMs,
    required this.confidence,
    required this.timestamp,
  });
  
  Map<String, dynamic> toJson() => {
    'code': code,
    'type': type.name,
    'format': format,
    'is_valid': isValid,
    'validation_message': validationMessage,
    'processing_time_ms': processingTimeMs,
    'confidence': confidence,
    'timestamp': timestamp.toIso8601String(),
  };
}

/// Scanner status with performance metrics
class ScannerStatus {
  final ScannerState state;
  final String? message;
  final int? processingTimeMs;
  final double? successRate;
  
  const ScannerStatus({
    required this.state,
    this.message,
    this.processingTimeMs,
    this.successRate,
  });
  
  factory ScannerStatus.initializing() => const ScannerStatus(
    state: ScannerState.initializing,
    message: 'カメラを初期化中...',
  );
  
  factory ScannerStatus.ready() => const ScannerStatus(
    state: ScannerState.ready,
    message: 'スキャン準備完了',
  );
  
  factory ScannerStatus.scanning({
    int? processingTimeMs,
    double? successRate,
  }) => ScannerStatus(
    state: ScannerState.scanning,
    message: 'スキャン中...',
    processingTimeMs: processingTimeMs,
    successRate: successRate,
  );
  
  factory ScannerStatus.error(String error) => ScannerStatus(
    state: ScannerState.error,
    message: error,
  );
}

/// Scanner state enumeration
enum ScannerState {
  initializing,
  ready,
  scanning,
  error,
}

/// Barcode validation result
class BarcodeValidation {
  final bool isValid;
  final String message;
  
  const BarcodeValidation({
    required this.isValid,
    required this.message,
  });
}

/// Scanner performance statistics
class ScannerStatistics {
  final int totalScans;
  final int successfulScans;
  final double successRate;
  final double averageScanTimeMs;
  final bool isScanning;
  final bool isInitialized;
  
  const ScannerStatistics({
    required this.totalScans,
    required this.successfulScans,
    required this.successRate,
    required this.averageScanTimeMs,
    required this.isScanning,
    required this.isInitialized,
  });
}

/// Scanner exception for error handling
class ScannerException implements Exception {
  final String message;
  const ScannerException(this.message);
  
  @override
  String toString() => 'ScannerException: $message';
}

/// Custom painter for scanner frame overlay
class ScannerFramePainter extends CustomPainter {
  final bool isScanning;
  final double animationValue;
  
  const ScannerFramePainter({
    required this.isScanning,
    required this.animationValue,
  });
  
  @override
  void paint(Canvas canvas, Size size) {
    if (!isScanning) return;
    
    final paint = Paint()
      ..color = Colors.greenAccent.withOpacity(0.3)
      ..strokeWidth = 2
      ..style = PaintingStyle.stroke;
    
    // Draw corner indicators
    const cornerLength = 20.0;
    const cornerStroke = 3.0;
    
    final cornerPaint = Paint()
      ..color = Colors.greenAccent
      ..strokeWidth = cornerStroke
      ..strokeCap = StrokeCap.round;
    
    // Top-left corner
    canvas.drawLine(
      const Offset(0, 0),
      const Offset(cornerLength, 0),
      cornerPaint,
    );
    canvas.drawLine(
      const Offset(0, 0),
      const Offset(0, cornerLength),
      cornerPaint,
    );
    
    // Top-right corner
    canvas.drawLine(
      Offset(size.width - cornerLength, 0),
      Offset(size.width, 0),
      cornerPaint,
    );
    canvas.drawLine(
      Offset(size.width, 0),
      Offset(size.width, cornerLength),
      cornerPaint,
    );
    
    // Bottom-left corner
    canvas.drawLine(
      Offset(0, size.height - cornerLength),
      Offset(0, size.height),
      cornerPaint,
    );
    canvas.drawLine(
      Offset(0, size.height),
      Offset(cornerLength, size.height),
      cornerPaint,
    );
    
    // Bottom-right corner
    canvas.drawLine(
      Offset(size.width - cornerLength, size.height),
      Offset(size.width, size.height),
      cornerPaint,
    );
    canvas.drawLine(
      Offset(size.width, size.height - cornerLength),
      Offset(size.width, size.height),
      cornerPaint,
    );
    
    // Scanning line animation
    final scanLineY = size.height * animationValue;
    final scanLinePaint = Paint()
      ..color = Colors.greenAccent.withOpacity(0.8)
      ..strokeWidth = 2;
    
    canvas.drawLine(
      Offset(0, scanLineY),
      Offset(size.width, scanLineY),
      scanLinePaint,
    );
  }
  
  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => true;
}