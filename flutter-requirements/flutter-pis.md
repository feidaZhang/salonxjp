# Flutter Platform Interface Specification (PIS)
## SalonX Hardware & Platform Integration

**Version**: 1.0
**Date**: January 2025
**Platforms**: iOS (iPad) + Android Tablets
**Hardware**: Star Micronics mPOP, Camera Scanner

---

## 1. Platform Requirements

### iOS Requirements
```yaml
ios:
  minimum_version: 12.0
  target_devices:
    - iPad (9th gen and newer)
    - iPad Air (3rd gen and newer)
    - iPad Pro (all sizes)
  orientation: 
    - landscape (primary)
    - portrait (supported)
  capabilities:
    - bluetooth
    - camera
    - photo_library
    - network
```

### Android Requirements
```yaml
android:
  minimum_sdk: 21 (Android 5.0)
  target_sdk: 34 (Android 14)
  target_devices:
    - Tablets 8" and larger
    - Minimum RAM: 3GB
  orientation:
    - landscape (primary)
    - portrait (supported)
  permissions:
    - android.permission.BLUETOOTH
    - android.permission.BLUETOOTH_ADMIN
    - android.permission.CAMERA
    - android.permission.INTERNET
    - android.permission.WRITE_EXTERNAL_STORAGE
```

---

## 2. Hardware Integration: Star Micronics mPOP

### Device Specifications
- **Model**: Star Micronics mPOP (39650110)
- **Connection**: Bluetooth (BLE)
- **Components**: 
  - 58mm thermal printer
  - Cash drawer (5 bill/4 coin)
  - Integrated design

### Implementation

```dart
// lib/infrastructure/hardware/star_mpop_service.dart
import 'package:star_micronics/star_micronics.dart';

class StarMPOPService {
  late StarPrinter _printer;
  StreamController<PrinterStatus> _statusController = StreamController.broadcast();
  
  // Connection Management
  Future<bool> connect() async {
    try {
      // Discover mPOP devices
      final devices = await StarPrinter.discovery(
        interfaceType: InterfaceType.bluetooth,
        timeout: const Duration(seconds: 10),
      );
      
      if (devices.isEmpty) {
        throw HardwareException('mPOPが見つかりませんでした');
      }
      
      // Connect to first mPOP found
      _printer = StarPrinter(devices.first);
      await _printer.connect();
      
      // Start status monitoring
      _startStatusMonitoring();
      
      return true;
    } catch (e) {
      throw HardwareException('接続エラー: $e');
    }
  }
  
  // Japanese Receipt Printing
  Future<void> printReceipt(TransactionReceipt receipt) async {
    final builder = StarDocumentBuilder();
    
    // Header - Store Info (centered)
    builder
      ..styleAlignment(StarAlignment.center)
      ..styleBold(true)
      ..styleMagnification(StarMagnification(width: 2, height: 2))
      ..actionPrintText(receipt.salonName)
      ..styleMagnification(StarMagnification(width: 1, height: 1))
      ..styleBold(false)
      ..actionPrintText('\n')
      ..actionPrintText('〒${receipt.postalCode}')
      ..actionPrintText('\n${receipt.address}')
      ..actionPrintText('\nTEL: ${receipt.phoneNumber}')
      ..actionPrintText('\n' + '─' * 32 + '\n');
    
    // Receipt Type
    builder
      ..styleAlignment(StarAlignment.center)
      ..styleBold(true)
      ..actionPrintText('領　収　書\n')
      ..styleBold(false)
      ..actionPrintText('\n');
    
    // Date & Receipt Number
    builder
      ..styleAlignment(StarAlignment.left)
      ..actionPrintText('日付: ${_formatJapaneseDate(receipt.date)}\n')
      ..actionPrintText('伝票番号: ${receipt.receiptNumber}\n')
      ..actionPrintText('─' * 32 + '\n');
    
    // Items
    for (final item in receipt.items) {
      // Item name and quantity
      builder.actionPrintText(
        '${item.name.padRight(20)} x${item.quantity}\n'
      );
      
      // Price (right-aligned)
      final priceText = '¥${_formatCurrency(item.price * item.quantity)}';
      builder
        ..styleAlignment(StarAlignment.right)
        ..actionPrintText('$priceText\n')
        ..styleAlignment(StarAlignment.left);
    }
    
    builder.actionPrintText('─' * 32 + '\n');
    
    // Subtotal
    builder
      ..actionPrintText('小計:'.padRight(20))
      ..styleAlignment(StarAlignment.right)
      ..actionPrintText('¥${_formatCurrency(receipt.subtotal)}\n')
      ..styleAlignment(StarAlignment.left);
    
    // Tax (10%)
    builder
      ..actionPrintText('消費税(10%):'.padRight(20))
      ..styleAlignment(StarAlignment.right)
      ..actionPrintText('¥${_formatCurrency(receipt.tax)}\n')
      ..styleAlignment(StarAlignment.left);
    
    // Total (bold, larger)
    builder
      ..actionPrintText('─' * 32 + '\n')
      ..styleBold(true)
      ..styleMagnification(StarMagnification(width: 2, height: 2))
      ..actionPrintText('合計:'.padRight(10))
      ..styleAlignment(StarAlignment.right)
      ..actionPrintText('¥${_formatCurrency(receipt.total)}\n')
      ..styleAlignment(StarAlignment.left)
      ..styleMagnification(StarMagnification(width: 1, height: 1))
      ..styleBold(false);
    
    // Payment Method
    builder
      ..actionPrintText('\n')
      ..actionPrintText('お預かり:'.padRight(20))
      ..styleAlignment(StarAlignment.right)
      ..actionPrintText('¥${_formatCurrency(receipt.received)}\n')
      ..styleAlignment(StarAlignment.left)
      ..actionPrintText('お釣り:'.padRight(20))
      ..styleAlignment(StarAlignment.right)
      ..actionPrintText('¥${_formatCurrency(receipt.change)}\n')
      ..styleAlignment(StarAlignment.left);
    
    // Footer
    builder
      ..actionPrintText('\n' + '─' * 32 + '\n')
      ..styleAlignment(StarAlignment.center)
      ..actionPrintText('ありがとうございました\n')
      ..actionPrintText('またのご来店をお待ちしております\n')
      ..actionPrintText('\n\n');
    
    // Cut paper
    builder.actionCut(StarCutType.partial);
    
    // Send to printer
    await _printer.print(builder.build());
  }
  
  // Cash Drawer Control
  Future<void> openCashDrawer() async {
    final builder = StarDocumentBuilder();
    builder.actionOpenCashDrawer(StarDrawerChannel.channel1);
    await _printer.print(builder.build());
  }
  
  // Status Monitoring
  void _startStatusMonitoring() {
    Timer.periodic(const Duration(seconds: 5), (timer) async {
      try {
        final status = await _printer.getStatus();
        _statusController.add(PrinterStatus(
          isConnected: status.hasError == false,
          isPaperReady: !status.isPaperEmpty,
          isCoverOpen: status.isCoverOpen,
          hasError: status.hasError,
        ));
      } catch (e) {
        _statusController.add(PrinterStatus(
          isConnected: false,
          hasError: true,
        ));
      }
    });
  }
  
  // Utilities
  String _formatJapaneseDate(DateTime date) {
    // Format: 令和6年1月27日 14:30
    final year = date.year - 2018; // Reiwa era started 2019
    return '令和${year}年${date.month}月${date.day}日 '
           '${date.hour.toString().padLeft(2, '0')}:'
           '${date.minute.toString().padLeft(2, '0')}';
  }
  
  String _formatCurrency(int amount) {
    // Format with thousand separators: 1,234
    return amount.toString().replaceAllMapped(
      RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
      (Match m) => '${m[1]},',
    );
  }
}
```

---

## 3. Camera Barcode Scanner

### Implementation

```dart
// lib/infrastructure/hardware/barcode_scanner_service.dart
import 'package:camera/camera.dart';
import 'package:google_mlkit_barcode_scanning/google_mlkit_barcode_scanning.dart';

class BarcodeScannerService {
  CameraController? _cameraController;
  final BarcodeScanner _barcodeScanner = BarcodeScanner(
    formats: [
      BarcodeFormat.ean13,
      BarcodeFormat.ean8,
      BarcodeFormat.code128,
      BarcodeFormat.qrCode,
    ],
  );
  
  StreamController<String> _barcodeController = StreamController.broadcast();
  bool _isScanning = false;
  
  // Initialize Camera
  Future<void> initialize() async {
    final cameras = await availableCameras();
    if (cameras.isEmpty) {
      throw HardwareException('カメラが見つかりません');
    }
    
    _cameraController = CameraController(
      cameras.first,
      ResolutionPreset.high,
      enableAudio: false,
    );
    
    await _cameraController!.initialize();
  }
  
  // Start Scanning
  Future<void> startScanning() async {
    if (_isScanning) return;
    _isScanning = true;
    
    await _cameraController!.startImageStream((CameraImage image) async {
      if (!_isScanning) return;
      
      try {
        final inputImage = _convertCameraImage(image);
        final barcodes = await _barcodeScanner.processImage(inputImage);
        
        for (final barcode in barcodes) {
          if (barcode.rawValue != null) {
            _barcodeController.add(barcode.rawValue!);
            
            // Haptic feedback on successful scan
            HapticFeedback.mediumImpact();
            
            // Pause scanning briefly to avoid duplicates
            _isScanning = false;
            Future.delayed(const Duration(seconds: 1), () {
              _isScanning = true;
            });
            
            break;
          }
        }
      } catch (e) {
        // Silently ignore processing errors
      }
    });
  }
  
  // Stop Scanning
  Future<void> stopScanning() async {
    _isScanning = false;
    await _cameraController?.stopImageStream();
  }
  
  // Scanner UI Widget
  Widget buildScannerView() {
    return Stack(
      children: [
        // Camera preview
        CameraPreview(_cameraController!),
        
        // Scanning overlay
        CustomPaint(
          painter: ScannerOverlayPainter(),
          child: Container(),
        ),
        
        // Scanning indicator
        Positioned(
          bottom: 100,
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
              child: const Text(
                'バーコードをフレーム内に配置してください',
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 14,
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
  
  // Stream of scanned barcodes
  Stream<String> get barcodeStream => _barcodeController.stream;
  
  // Cleanup
  void dispose() {
    _cameraController?.dispose();
    _barcodeController.close();
    _barcodeScanner.close();
  }
}
```

---

## 4. Japanese Input (IME) Handling

### Text Input Configuration

```dart
// lib/core/widgets/japanese_text_field.dart
class JapaneseTextField extends StatelessWidget {
  final TextEditingController controller;
  final String label;
  final TextInputType inputType;
  final bool isKanaOnly;
  final bool isNameField;
  
  @override
  Widget build(BuildContext context) {
    return TextFormField(
      controller: controller,
      keyboardType: _getKeyboardType(),
      textInputAction: TextInputAction.next,
      inputFormatters: _getFormatters(),
      decoration: InputDecoration(
        labelText: label,
        hintText: _getHintText(),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
        ),
        floatingLabelBehavior: FloatingLabelBehavior.always,
      ),
      textCapitalization: TextCapitalization.none,
      autocorrect: false,
      enableSuggestions: true,
      enableIMEPersonalizedLearning: false, // Privacy
    );
  }
  
  TextInputType _getKeyboardType() {
    if (isKanaOnly) {
      // Forces Japanese keyboard on iOS
      return const TextInputType.numberWithOptions(
        decimal: false,
        signed: false,
      );
    }
    return TextInputType.text;
  }
  
  List<TextInputFormatter> _getFormatters() {
    final formatters = <TextInputFormatter>[];
    
    if (isKanaOnly) {
      // Allow only Katakana
      formatters.add(
        FilteringTextInputFormatter.allow(
          RegExp(r'[ァ-ヶー\s]'),
        ),
      );
    }
    
    if (isNameField) {
      // Japanese name formatter (Family name + space + Given name)
      formatters.add(JapaneseNameFormatter());
    }
    
    return formatters;
  }
  
  String _getHintText() {
    if (isNameField) {
      return '山田 太郎'; // Family name first
    }
    if (isKanaOnly) {
      return 'ヤマダ タロウ';
    }
    return '';
  }
}

// Custom formatter for Japanese names
class JapaneseNameFormatter extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(
    TextEditingValue oldValue,
    TextEditingValue newValue,
  ) {
    // Auto-insert space after family name (typically 2-3 characters)
    if (newValue.text.length == 3 && 
        oldValue.text.length == 2 && 
        !newValue.text.contains(' ')) {
      return TextEditingValue(
        text: '${newValue.text.substring(0, 2)} ${newValue.text.substring(2)}',
        selection: TextSelection.collapsed(offset: 3),
      );
    }
    return newValue;
  }
}
```

---

## 5. Local Notifications

### Implementation

```dart
// lib/infrastructure/notifications/local_notification_service.dart
import 'package:flutter_local_notifications/flutter_local_notifications.dart';

class LocalNotificationService {
  final FlutterLocalNotificationsPlugin _notifications = 
    FlutterLocalNotificationsPlugin();
  
  // Initialize
  Future<void> initialize() async {
    const androidSettings = AndroidInitializationSettings('@mipmap/ic_launcher');
    const iosSettings = DarwinInitializationSettings(
      requestAlertPermission: true,
      requestBadgePermission: true,
      requestSoundPermission: true,
    );
    
    await _notifications.initialize(
      const InitializationSettings(
        android: androidSettings,
        iOS: iosSettings,
      ),
      onDidReceiveNotificationResponse: _onNotificationTapped,
    );
  }
  
  // Schedule appointment reminders
  Future<void> scheduleAppointmentReminder({
    required String appointmentId,
    required String clientName,
    required String serviceName,
    required DateTime appointmentTime,
  }) async {
    // Reminder 30 minutes before
    final reminderTime = appointmentTime.subtract(
      const Duration(minutes: 30),
    );
    
    await _notifications.zonedSchedule(
      appointmentId.hashCode,
      '予約リマインダー',
      '${clientName}様の${serviceName}が30分後に始まります',
      reminderTime,
      NotificationDetails(
        android: AndroidNotificationDetails(
          'appointments',
          '予約通知',
          channelDescription: '予約のリマインダー通知',
          importance: Importance.high,
          priority: Priority.high,
        ),
        iOS: const DarwinNotificationDetails(
          presentAlert: true,
          presentBadge: true,
          presentSound: true,
        ),
      ),
      androidScheduleMode: AndroidScheduleMode.exactAllowWhileIdle,
      uiLocalNotificationDateInterpretation:
        UILocalNotificationDateInterpretation.absoluteTime,
      payload: appointmentId,
    );
  }
  
  // Daily summary notification
  Future<void> scheduleDailySummary() async {
    await _notifications.periodicallyShow(
      0,
      '本日の予約',
      '本日の予約を確認してください',
      RepeatInterval.daily,
      NotificationDetails(
        android: AndroidNotificationDetails(
          'daily_summary',
          '日次サマリー',
          channelDescription: '毎日の予約サマリー',
          importance: Importance.default,
        ),
        iOS: const DarwinNotificationDetails(),
      ),
    );
  }
  
  // Handle notification tap
  void _onNotificationTapped(NotificationResponse response) {
    if (response.payload != null) {
      // Navigate to appointment detail
      // This would be handled by the navigation service
      NavigationService.navigateTo('/appointments/${response.payload}');
    }
  }
}
```

---

## 6. Email Notifications

### Implementation

```dart
// lib/infrastructure/notifications/email_service.dart
class EmailNotificationService {
  final SupabaseClient _supabase;
  
  // Send appointment confirmation
  Future<void> sendAppointmentConfirmation({
    required String clientEmail,
    required String clientName,
    required Appointment appointment,
    required Salon salon,
  }) async {
    await _supabase.functions.invoke(
      'send-email',
      body: {
        'to': clientEmail,
        'template': 'appointment_confirmation',
        'data': {
          'clientName': clientName,
          'salonName': salon.name,
          'date': _formatJapaneseDate(appointment.startTime),
          'time': _formatTime(appointment.startTime),
          'services': appointment.services.map((s) => s.name).join('、'),
          'staffName': appointment.staff.name,
          'duration': '${appointment.duration}分',
          'salonPhone': salon.phone,
          'salonAddress': salon.address,
        },
      },
    );
  }
  
  // Email template (server-side)
  String getAppointmentConfirmationTemplate(Map<String, dynamic> data) {
    return '''
    ${data['clientName']} 様

    ご予約ありがとうございます。
    以下の内容でご予約を承りました。

    【ご予約内容】
    ────────────────────
    サロン名: ${data['salonName']}
    日時: ${data['date']} ${data['time']}
    施術内容: ${data['services']}
    担当者: ${data['staffName']}
    所要時間: ${data['duration']}
    
    【サロン情報】
    ────────────────────
    電話: ${data['salonPhone']}
    住所: ${data['salonAddress']}
    
    ご来店を心よりお待ちしております。
    
    ※このメールは自動送信されています。
    ''';
  }
}
```

---

## 7. Performance Specifications

### Target Metrics
```yaml
performance:
  cold_start:
    ios: < 1.5 seconds
    android: < 2.5 seconds
  
  warm_start:
    ios: < 0.5 seconds
    android: < 1.0 seconds
  
  frame_rate:
    target: 60 fps
    minimum: 50 fps
  
  memory:
    idle: < 150 MB
    active: < 300 MB
    peak: < 500 MB
  
  app_size:
    ios: < 50 MB
    android: < 40 MB (per ABI)
  
  list_performance:
    items_without_pagination: 100
    smooth_scroll_items: 1000
    image_cache_size: 100 MB
```

### Optimization Strategies

```dart
// Lazy loading for lists
class OptimizedClientList extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return ListView.builder(
      itemCount: clients.length,
      itemExtent: 80, // Fixed height for performance
      cacheExtent: 160, // Cache 2 items ahead
      itemBuilder: (context, index) {
        return ClientListTile(
          client: clients[index],
          key: ValueKey(clients[index].id),
        );
      },
    );
  }
}

// Image caching
CachedNetworkImage(
  imageUrl: client.photoUrl,
  memCacheWidth: 150, // Resize in memory
  memCacheHeight: 150,
  placeholder: (context, url) => Shimmer.fromColors(
    baseColor: Colors.grey[300]!,
    highlightColor: Colors.grey[100]!,
    child: Container(
      width: 150,
      height: 150,
      color: Colors.white,
    ),
  ),
  errorWidget: (context, url, error) => Icon(Icons.person),
)
```

---

## 8. Platform-Specific Configurations

### iOS Info.plist
```xml
<key>NSCameraUsageDescription</key>
<string>バーコードをスキャンするためにカメラを使用します</string>

<key>NSBluetoothAlwaysUsageDescription</key>
<string>レシートプリンターに接続するためBluetooth使用します</string>

<key>NSPhotoLibraryUsageDescription</key>
<string>お客様の写真を保存するためにフォトライブラリを使用します</string>

<key>UIRequiresFullScreen</key>
<false/>

<key>UISupportedInterfaceOrientations~ipad</key>
<array>
  <string>UIInterfaceOrientationLandscapeLeft</string>
  <string>UIInterfaceOrientationLandscapeRight</string>
  <string>UIInterfaceOrientationPortrait</string>
</array>
```

### Android Manifest
```xml
<uses-permission android:name="android.permission.BLUETOOTH" />
<uses-permission android:name="android.permission.BLUETOOTH_ADMIN" />
<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.INTERNET" />

<application
    android:largeHeap="true"
    android:hardwareAccelerated="true">
    
    <activity
        android:name=".MainActivity"
        android:screenOrientation="sensorLandscape"
        android:configChanges="orientation|keyboardHidden|keyboard|screenSize|smallestScreenSize|locale|layoutDirection|fontScale|screenLayout|density|uiMode">
    </activity>
    
</application>
```

---

## Implementation Timeline

- **Week 1**: Core platform setup, hardware testing
- **Week 2**: Scanner, printer integration complete
- **Week 3**: Notifications, Japanese IME polish
- **Week 4**: Performance optimization, platform testing