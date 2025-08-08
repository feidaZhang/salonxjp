// SalonX POS Layout Golden Tests
// Visual regression testing for responsive tablet layouts with Japanese UI

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:golden_toolkit/golden_toolkit.dart';
import 'package:salonx_pos/presentation/layouts/responsive_tablet_layouts.dart';
import 'package:salonx_pos/presentation/components/hybrid/hybrid_button.dart';
import 'package:salonx_pos/presentation/components/hybrid/hybrid_card.dart';
import 'golden_test_utils.dart';

void main() {
  group('Responsive Layout Golden Tests', () {
    setUpAll(() async {
      await loadAppFonts(); // Load Noto Sans JP fonts for testing
    });

    testGoldens('Dashboard Layout - Landscape', (tester) async {
      final dashboardLayout = AdaptiveDashboardLayout(
        navigationPanel: _buildNavigationPanel(),
        headerPanel: _buildHeaderPanel(),
        contentPanel: _buildDashboardContent(),
        bottomPanel: _buildBottomPanel(),
      );

      await GoldenTestHelper.testAllDesignSystems(
        'dashboard_landscape',
        ResponsiveTabletLayout(
          child: dashboardLayout,
        ),
        deviceSize: const Size(1366, 1024), // Landscape tablet
      );
    });

    testGoldens('Dashboard Layout - Portrait', (tester) async {
      final dashboardLayout = AdaptiveDashboardLayout(
        navigationPanel: _buildNavigationPanel(),
        headerPanel: _buildHeaderPanel(),
        contentPanel: _buildDashboardContent(),
        bottomPanel: _buildBottomPanel(),
      );

      await GoldenTestHelper.testAllDesignSystems(
        'dashboard_portrait',
        ResponsiveTabletLayout(
          child: dashboardLayout,
        ),
        deviceSize: const Size(1024, 1366), // Portrait tablet
      );
    });

    testGoldens('Master-Detail Layout', (tester) async {
      final masterDetailLayout = AdaptiveMasterDetailLayout(
        masterPanel: _buildMasterPanel(),
        detailPanel: _buildDetailPanel(),
      );

      await GoldenTestHelper.testAllDesignSystems(
        'master_detail_layout',
        ResponsiveTabletLayout(
          child: masterDetailLayout,
        ),
        deviceSize: const Size(1366, 1024),
      );
    });

    testGoldens('Grid Layout - Different Tablet Sizes', (tester) async {
      final gridItems = List.generate(8, (index) => 
        JapaneseClientCard(
          clientName: 'お客様 ${index + 1} 様',
          phoneNumber: '090-1234-567${index}',
          totalVisits: (index + 1) * 2,
          totalSpent: (index + 1) * 8500.0,
        ),
      );

      final gridLayout = AdaptiveGridLayout(
        minItemWidth: 280,
        maxItemWidth: 350,
        itemHeight: 200,
        children: gridItems,
      );

      await GoldenTestHelper.testAllTabletSizes(
        'adaptive_grid_layout',
        ResponsiveTabletLayout(
          child: gridLayout,
        ),
      );
    });

    testGoldens('POS Transaction Layout', (tester) async {
      final posLayout = _buildPOSLayout();

      await GoldenTestHelper.testAllDesignSystems(
        'pos_transaction_layout',
        ResponsiveTabletLayout(
          child: posLayout,
        ),
        deviceSize: const Size(1024, 768), // Standard POS tablet size
      );
    });

    testGoldens('Client Management Layout', (tester) async {
      final clientLayout = AdaptiveMasterDetailLayout(
        masterPanel: _buildClientListPanel(),
        detailPanel: _buildClientDetailPanel(),
        masterPanelWidth: 400,
      );

      await GoldenTestHelper.testAllDesignSystems(
        'client_management_layout',
        ResponsiveTabletLayout(
          child: clientLayout,
        ),
      );
    });

    testGoldens('Appointment Schedule Layout', (tester) async {
      final scheduleLayout = _buildScheduleLayout();

      await GoldenTestHelper.testAllDesignSystems(
        'appointment_schedule_layout',
        ResponsiveTabletLayout(
          child: scheduleLayout,
        ),
        deviceSize: const Size(1366, 1024),
      );
    });

    testGoldens('Small Tablet Layouts', (tester) async {
      final compactLayout = AdaptiveDashboardLayout(
        navigationPanel: _buildCompactNavigation(),
        contentPanel: _buildCompactContent(),
      );

      await GoldenTestHelper.testAllDesignSystems(
        'small_tablet_layout',
        ResponsiveTabletLayout(
          child: compactLayout,
        ),
        deviceSize: const Size(768, 1024), // Small tablet portrait
      );
    });

    testGoldens('Loading States Layout', (tester) async {
      final loadingLayout = _buildLoadingLayout();

      await GoldenTestHelper.testAllDesignSystems(
        'loading_states_layout',
        ResponsiveTabletLayout(
          child: loadingLayout,
        ),
      );
    });

    testGoldens('Error States Layout', (tester) async {
      final errorLayout = _buildErrorLayout();

      await GoldenTestHelper.testAllDesignSystems(
        'error_states_layout',
        ResponsiveTabletLayout(
          child: errorLayout,
        ),
      );
    });
  });
}

// Helper methods to build layout components

Widget _buildNavigationPanel() {
  return Container(
    color: Colors.grey.shade100,
    child: Column(
      children: [
        const Padding(
          padding: EdgeInsets.all(16),
          child: Text(
            'SalonX POS',
            style: TextStyle(
              fontSize: 24,
              fontWeight: FontWeight.bold,
              fontFamily: 'NotoSansJP',
            ),
          ),
        ),
        const Divider(),
        _buildNavItem('ダッシュボード', Icons.dashboard),
        _buildNavItem('お客様管理', Icons.people),
        _buildNavItem('予約管理', Icons.event),
        _buildNavItem('会計', Icons.point_of_sale),
        _buildNavItem('設定', Icons.settings),
      ],
    ),
  );
}

Widget _buildNavItem(String title, IconData icon) {
  return ListTile(
    leading: Icon(icon),
    title: Text(
      title,
      style: const TextStyle(fontFamily: 'NotoSansJP'),
    ),
    onTap: () {},
  );
}

Widget _buildHeaderPanel() {
  return Container(
    height: 80,
    color: Colors.white,
    child: const Row(
      children: [
        SizedBox(width: 16),
        Text(
          '今日の売上: ¥125,000',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w600,
            fontFamily: 'NotoSansJP',
          ),
        ),
        Spacer(),
        Text(
          '2024年1月15日（月）14:30',
          style: TextStyle(
            fontSize: 16,
            fontFamily: 'NotoSansJP',
          ),
        ),
        SizedBox(width: 16),
      ],
    ),
  );
}

Widget _buildDashboardContent() {
  return SingleChildScrollView(
    child: Column(
      children: [
        // Metrics cards
        Row(
          children: [
            Expanded(child: _buildMetricCard('本日の来店', '15人')),
            const SizedBox(width: 16),
            Expanded(child: _buildMetricCard('完了サービス', '12件')),
            const SizedBox(width: 16),
            Expanded(child: _buildMetricCard('平均単価', '¥8,333')),
          ],
        ),
        const SizedBox(height: 24),
        
        // Upcoming appointments
        const Align(
          alignment: Alignment.centerLeft,
          child: Text(
            '次の予約',
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              fontFamily: 'NotoSansJP',
            ),
          ),
        ),
        const SizedBox(height: 16),
        
        Column(
          children: List.generate(3, (index) => Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: JapaneseAppointmentCard(
              clientName: 'お客様 ${index + 1} 様',
              staffName: 'スタッフ ${index + 1}',
              scheduledAt: DateTime.now().add(Duration(hours: index + 1)),
              serviceName: 'カット・カラー',
              duration: const Duration(minutes: 90),
              price: 8000,
              status: 'confirmed',
            ),
          )),
        ),
      ],
    ),
  );
}

Widget _buildMetricCard(String title, String value) {
  return HybridCard(
    child: Column(
      children: [
        Text(
          title,
          style: const TextStyle(
            fontSize: 14,
            color: Colors.grey,
            fontFamily: 'NotoSansJP',
          ),
        ),
        const SizedBox(height: 8),
        Text(
          value,
          style: const TextStyle(
            fontSize: 24,
            fontWeight: FontWeight.bold,
            fontFamily: 'NotoSansJP',
          ),
        ),
      ],
    ),
  );
}

Widget _buildBottomPanel() {
  return Container(
    height: 60,
    color: Colors.grey.shade50,
    child: const Center(
      child: Text(
        'スタッフ: 田中美容師 | オンライン',
        style: TextStyle(fontFamily: 'NotoSansJP'),
      ),
    ),
  );
}

Widget _buildMasterPanel() {
  return Column(
    children: [
      const Padding(
        padding: EdgeInsets.all(16),
        child: Text(
          'お客様一覧',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
            fontFamily: 'NotoSansJP',
          ),
        ),
      ),
      Expanded(
        child: ListView.builder(
          itemCount: 10,
          itemBuilder: (context, index) => ListTile(
            leading: const Icon(Icons.person),
            title: Text(
              'お客様 ${index + 1} 様',
              style: const TextStyle(fontFamily: 'NotoSansJP'),
            ),
            subtitle: Text(
              '来店回数: ${index + 1}回',
              style: const TextStyle(fontFamily: 'NotoSansJP'),
            ),
            onTap: () {},
          ),
        ),
      ),
    ],
  );
}

Widget _buildDetailPanel() {
  return const Padding(
    padding: EdgeInsets.all(24),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'お客様詳細',
          style: TextStyle(
            fontSize: 24,
            fontWeight: FontWeight.bold,
            fontFamily: 'NotoSansJP',
          ),
        ),
        SizedBox(height: 24),
        JapaneseClientCard(
          clientName: '田中 太郎 様',
          phoneNumber: '090-1234-5678',
          totalVisits: 15,
          totalSpent: 125000,
        ),
      ],
    ),
  );
}

Widget _buildPOSLayout() {
  return Row(
    children: [
      // Product/Service selection
      Expanded(
        flex: 2,
        child: Container(
          color: Colors.grey.shade50,
          child: Column(
            children: [
              const Padding(
                padding: EdgeInsets.all(16),
                child: Text(
                  'サービス選択',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    fontFamily: 'NotoSansJP',
                  ),
                ),
              ),
              Expanded(
                child: GridView.builder(
                  padding: const EdgeInsets.all(16),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    childAspectRatio: 1.5,
                    crossAxisSpacing: 12,
                    mainAxisSpacing: 12,
                  ),
                  itemCount: 6,
                  itemBuilder: (context, index) {
                    final services = ['カット', 'カラー', 'パーマ', 'トリートメント', 'セット', 'その他'];
                    final prices = [3000, 8000, 12000, 5000, 2000, 1000];
                    
                    return HybridCard(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(
                            services[index],
                            style: const TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.bold,
                              fontFamily: 'NotoSansJP',
                            ),
                          ),
                          const SizedBox(height: 8),
                          Text(
                            '¥${prices[index].toString().replaceAllMapped(RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'), (Match m) => '${m[1]},')}',
                            style: const TextStyle(
                              fontSize: 14,
                              color: Colors.grey,
                              fontFamily: 'NotoSansJP',
                            ),
                          ),
                        ],
                      ),
                    );
                  },
                ),
              ),
            ],
          ),
        ),
      ),
      
      // Transaction panel
      Expanded(
        flex: 1,
        child: Container(
          color: Colors.white,
          child: Column(
            children: [
              const Padding(
                padding: EdgeInsets.all(16),
                child: Text(
                  '会計',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    fontFamily: 'NotoSansJP',
                  ),
                ),
              ),
              
              // Total amount
              Container(
                margin: const EdgeInsets.all(16),
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: Colors.grey.shade100,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Column(
                  children: [
                    Text(
                      '合計金額',
                      style: TextStyle(
                        fontSize: 16,
                        fontFamily: 'NotoSansJP',
                      ),
                    ),
                    SizedBox(height: 8),
                    Text(
                      '¥11,000',
                      style: TextStyle(
                        fontSize: 32,
                        fontWeight: FontWeight.bold,
                        fontFamily: 'NotoSansJP',
                      ),
                    ),
                  ],
                ),
              ),
              
              const Spacer(),
              
              // Payment buttons
              Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  children: [
                    Row(
                      children: [
                        const Expanded(child: CashPaymentButton()),
                        const SizedBox(width: 12),
                        const Expanded(child: CardPaymentButton()),
                      ],
                    ),
                    const SizedBox(height: 16),
                    SizedBox(
                      width: double.infinity,
                      child: HybridButton(
                        text: 'お会計完了',
                        type: HybridButtonType.primary,
                        size: HybridButtonSize.large,
                        icon: Icons.check,
                        onPressed: () {},
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    ],
  );
}

Widget _buildClientListPanel() {
  return Column(
    children: [
      const Padding(
        padding: EdgeInsets.all(16),
        child: Text(
          'お客様一覧',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
            fontFamily: 'NotoSansJP',
          ),
        ),
      ),
      Expanded(
        child: ListView.builder(
          itemCount: 5,
          itemBuilder: (context, index) => Padding(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
            child: JapaneseClientCard(
              clientName: 'お客様 ${index + 1} 様',
              phoneNumber: '090-1234-567${index}',
              totalVisits: (index + 1) * 3,
              totalSpent: (index + 1) * 15000.0,
            ),
          ),
        ),
      ),
    ],
  );
}

Widget _buildClientDetailPanel() {
  return const SingleChildScrollView(
    padding: EdgeInsets.all(24),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'お客様詳細',
          style: TextStyle(
            fontSize: 24,
            fontWeight: FontWeight.bold,
            fontFamily: 'NotoSansJP',
          ),
        ),
        SizedBox(height: 24),
        JapaneseClientCard(
          clientName: '田中 太郎 様',
          phoneNumber: '090-1234-5678',
          totalVisits: 25,
          totalSpent: 375000,
        ),
        SizedBox(height: 24),
        Text(
          '予約履歴',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
            fontFamily: 'NotoSansJP',
          ),
        ),
        SizedBox(height: 16),
        // Add appointment history here
      ],
    ),
  );
}

Widget _buildScheduleLayout() {
  return Column(
    children: [
      // Time slots header
      Container(
        height: 60,
        child: Row(
          children: [
            const SizedBox(width: 100), // Space for staff names
            ...List.generate(12, (index) => Expanded(
              child: Container(
                alignment: Alignment.center,
                child: Text(
                  '${9 + index}:00',
                  style: const TextStyle(
                    fontWeight: FontWeight.bold,
                    fontFamily: 'NotoSansJP',
                  ),
                ),
              ),
            )),
          ],
        ),
      ),
      
      const Divider(),
      
      // Staff schedule rows
      Expanded(
        child: ListView.builder(
          itemCount: 4,
          itemBuilder: (context, staffIndex) {
            return Container(
              height: 80,
              child: Row(
                children: [
                  // Staff name
                  SizedBox(
                    width: 100,
                    child: Padding(
                      padding: const EdgeInsets.all(8),
                      child: Text(
                        'スタッフ${staffIndex + 1}',
                        style: const TextStyle(
                          fontWeight: FontWeight.bold,
                          fontFamily: 'NotoSansJP',
                        ),
                      ),
                    ),
                  ),
                  
                  // Time slots
                  ...List.generate(12, (timeIndex) => Expanded(
                    child: Container(
                      margin: const EdgeInsets.all(2),
                      decoration: BoxDecoration(
                        color: (staffIndex + timeIndex) % 3 == 0 
                            ? Colors.orange.shade100 
                            : Colors.grey.shade50,
                        borderRadius: BorderRadius.circular(4),
                        border: Border.all(color: Colors.grey.shade300),
                      ),
                      child: (staffIndex + timeIndex) % 3 == 0 
                          ? const Center(
                              child: Text(
                                'お客様',
                                style: TextStyle(
                                  fontSize: 10,
                                  fontFamily: 'NotoSansJP',
                                ),
                              ),
                            )
                          : null,
                    ),
                  )),
                ],
              ),
            );
          },
        ),
      ),
    ],
  );
}

Widget _buildCompactNavigation() {
  return Container(
    height: 60,
    color: Colors.grey.shade100,
    child: const Row(
      mainAxisAlignment: MainAxisAlignment.spaceAround,
      children: [
        Icon(Icons.dashboard),
        Icon(Icons.people),
        Icon(Icons.event),
        Icon(Icons.point_of_sale),
        Icon(Icons.settings),
      ],
    ),
  );
}

Widget _buildCompactContent() {
  return SingleChildScrollView(
    child: Column(
      children: [
        // Compact metrics
        Row(
          children: [
            Expanded(child: _buildMetricCard('来店', '15人')),
            const SizedBox(width: 8),
            Expanded(child: _buildMetricCard('売上', '¥125K')),
          ],
        ),
        const SizedBox(height: 16),
        
        // Compact appointment list
        ...List.generate(3, (index) => Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: JapaneseAppointmentCard(
            clientName: 'お客様 ${index + 1} 様',
            staffName: 'スタッフ${index + 1}',
            scheduledAt: DateTime.now().add(Duration(hours: index + 1)),
            serviceName: 'カット',
            duration: const Duration(minutes: 60),
            price: 3000,
            status: 'confirmed',
          ),
        )),
      ],
    ),
  );
}

Widget _buildLoadingLayout() {
  return const Column(
    mainAxisAlignment: MainAxisAlignment.center,
    children: [
      CircularProgressIndicator(),
      SizedBox(height: 24),
      Text(
        '読み込み中...',
        style: TextStyle(
          fontSize: 16,
          fontFamily: 'NotoSansJP',
        ),
      ),
    ],
  );
}

Widget _buildErrorLayout() {
  return Column(
    mainAxisAlignment: MainAxisAlignment.center,
    children: [
      const Icon(
        Icons.error_outline,
        size: 64,
        color: Colors.red,
      ),
      const SizedBox(height: 24),
      const Text(
        '申し訳ございません、エラーが発生しました',
        style: TextStyle(
          fontSize: 18,
          fontFamily: 'NotoSansJP',
        ),
      ),
      const SizedBox(height: 16),
      HybridButton(
        text: '再試行',
        type: HybridButtonType.primary,
        icon: Icons.refresh,
        onPressed: () {},
      ),
    ],
  );
}