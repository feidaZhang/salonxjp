// SalonX POS - New Appointment Dialog
// Dialog for creating new appointments with Japanese cultural compliance

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_spacing.dart';
import '../../../core/constants/app_text_styles.dart';

class NewAppointmentDialog extends ConsumerStatefulWidget {
  final DateTime preselectedDate;
  final VoidCallback onAppointmentCreated;

  const NewAppointmentDialog({
    Key? key,
    required this.preselectedDate,
    required this.onAppointmentCreated,
  }) : super(key: key);

  @override
  ConsumerState<NewAppointmentDialog> createState() => _NewAppointmentDialogState();
}

class _NewAppointmentDialogState extends ConsumerState<NewAppointmentDialog> {
  final _formKey = GlobalKey<FormState>();
  late DateTime _selectedDate;
  TimeOfDay _selectedTime = const TimeOfDay(hour: 10, minute: 0);
  String? _selectedClientId;
  String? _selectedStaffId;
  final List<String> _selectedServices = [];
  final _notesController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _selectedDate = widget.preselectedDate;
  }

  @override
  void dispose() {
    _notesController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Dialog(
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
      ),
      child: Container(
        width: 600,
        constraints: const BoxConstraints(maxHeight: 700),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // Header
            Container(
              padding: const EdgeInsets.all(AppSpacing.large),
              decoration: BoxDecoration(
                color: AppColors.primary.withOpacity(0.05),
                borderRadius: const BorderRadius.vertical(
                  top: Radius.circular(16),
                ),
              ),
              child: Row(
                children: [
                  Icon(
                    Icons.event_available,
                    color: AppColors.primary,
                    size: 24,
                  ),
                  const SizedBox(width: AppSpacing.medium),
                  Text(
                    '新規予約',
                    style: AppTextStyles.titleLarge.copyWith(
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  const Spacer(),
                  IconButton(
                    onPressed: () => Navigator.pop(context),
                    icon: const Icon(Icons.close),
                    style: IconButton.styleFrom(
                      backgroundColor: AppColors.white,
                      foregroundColor: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),

            // Form content
            Flexible(
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(AppSpacing.large),
                child: Form(
                  key: _formKey,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Customer selection
                      _buildSectionTitle('お客様', required: true),
                      const SizedBox(height: AppSpacing.small),
                      _buildCustomerSelector(),

                      const SizedBox(height: AppSpacing.large),

                      // Date and time selection
                      _buildSectionTitle('日時', required: true),
                      const SizedBox(height: AppSpacing.small),
                      Row(
                        children: [
                          Expanded(child: _buildDateSelector()),
                          const SizedBox(width: AppSpacing.medium),
                          Expanded(child: _buildTimeSelector()),
                        ],
                      ),

                      const SizedBox(height: AppSpacing.large),

                      // Staff selection
                      _buildSectionTitle('担当スタッフ', required: true),
                      const SizedBox(height: AppSpacing.small),
                      _buildStaffSelector(),

                      const SizedBox(height: AppSpacing.large),

                      // Service selection
                      _buildSectionTitle('サービス', required: true),
                      const SizedBox(height: AppSpacing.small),
                      _buildServiceSelector(),

                      const SizedBox(height: AppSpacing.large),

                      // Notes
                      _buildSectionTitle('メモ'),
                      const SizedBox(height: AppSpacing.small),
                      TextFormField(
                        controller: _notesController,
                        maxLines: 3,
                        decoration: InputDecoration(
                          hintText: '特記事項を入力してください',
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(8),
                          ),
                        ),
                      ),

                      const SizedBox(height: AppSpacing.large),

                      // Summary
                      _buildSummaryCard(),
                    ],
                  ),
                ),
              ),
            ),

            // Actions
            Container(
              padding: const EdgeInsets.all(AppSpacing.large),
              decoration: BoxDecoration(
                color: AppColors.surface,
                borderRadius: const BorderRadius.vertical(
                  bottom: Radius.circular(16),
                ),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  TextButton(
                    onPressed: () => Navigator.pop(context),
                    style: TextButton.styleFrom(
                      foregroundColor: AppColors.textSecondary,
                      padding: const EdgeInsets.symmetric(
                        horizontal: 20,
                        vertical: 12,
                      ),
                    ),
                    child: const Text('キャンセル'),
                  ),
                  const SizedBox(width: AppSpacing.small),
                  FilledButton(
                    onPressed: _handleSubmit,
                    style: FilledButton.styleFrom(
                      backgroundColor: AppColors.primary,
                      padding: const EdgeInsets.symmetric(
                        horizontal: 24,
                        vertical: 12,
                      ),
                    ),
                    child: const Text('予約を作成'),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSectionTitle(String title, {bool required = false}) {
    return Row(
      children: [
        Text(
          title,
          style: AppTextStyles.titleMedium.copyWith(
            fontWeight: FontWeight.w600,
          ),
        ),
        if (required) ...[
          const SizedBox(width: 4),
          Text(
            '*',
            style: TextStyle(color: AppColors.error),
          ),
        ],
      ],
    );
  }

  Widget _buildCustomerSelector() {
    return InkWell(
      onTap: _selectCustomer,
      borderRadius: BorderRadius.circular(8),
      child: Container(
        padding: const EdgeInsets.all(AppSpacing.medium),
        decoration: BoxDecoration(
          border: Border.all(color: AppColors.outline),
          borderRadius: BorderRadius.circular(8),
        ),
        child: Row(
          children: [
            Icon(Icons.person, color: AppColors.textSecondary),
            const SizedBox(width: AppSpacing.medium),
            Expanded(
              child: Text(
                _selectedClientId != null 
                    ? '田中 花子 様' // Mock customer name
                    : 'お客様を選択してください',
                style: AppTextStyles.bodyLarge.copyWith(
                  color: _selectedClientId != null 
                      ? AppColors.textPrimary 
                      : AppColors.textSecondary,
                ),
              ),
            ),
            Icon(Icons.chevron_right, color: AppColors.textSecondary),
          ],
        ),
      ),
    );
  }

  Widget _buildDateSelector() {
    return InkWell(
      onTap: _selectDate,
      borderRadius: BorderRadius.circular(8),
      child: Container(
        padding: const EdgeInsets.all(AppSpacing.medium),
        decoration: BoxDecoration(
          border: Border.all(color: AppColors.outline),
          borderRadius: BorderRadius.circular(8),
        ),
        child: Row(
          children: [
            Icon(Icons.calendar_today, color: AppColors.textSecondary),
            const SizedBox(width: AppSpacing.medium),
            Expanded(
              child: Text(
                '${_selectedDate.year}年${_selectedDate.month}月${_selectedDate.day}日',
                style: AppTextStyles.bodyLarge,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildTimeSelector() {
    return InkWell(
      onTap: _selectTime,
      borderRadius: BorderRadius.circular(8),
      child: Container(
        padding: const EdgeInsets.all(AppSpacing.medium),
        decoration: BoxDecoration(
          border: Border.all(color: AppColors.outline),
          borderRadius: BorderRadius.circular(8),
        ),
        child: Row(
          children: [
            Icon(Icons.access_time, color: AppColors.textSecondary),
            const SizedBox(width: AppSpacing.medium),
            Expanded(
              child: Text(
                '${_selectedTime.hour.toString().padLeft(2, '0')}:'
                '${_selectedTime.minute.toString().padLeft(2, '0')}',
                style: AppTextStyles.bodyLarge,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStaffSelector() {
    return InkWell(
      onTap: _selectStaff,
      borderRadius: BorderRadius.circular(8),
      child: Container(
        padding: const EdgeInsets.all(AppSpacing.medium),
        decoration: BoxDecoration(
          border: Border.all(color: AppColors.outline),
          borderRadius: BorderRadius.circular(8),
        ),
        child: Row(
          children: [
            Icon(Icons.badge, color: AppColors.textSecondary),
            const SizedBox(width: AppSpacing.medium),
            Expanded(
              child: Text(
                _selectedStaffId != null 
                    ? '田中 美咲' // Mock staff name
                    : 'スタッフを選択してください',
                style: AppTextStyles.bodyLarge.copyWith(
                  color: _selectedStaffId != null 
                      ? AppColors.textPrimary 
                      : AppColors.textSecondary,
                ),
              ),
            ),
            Icon(Icons.chevron_right, color: AppColors.textSecondary),
          ],
        ),
      ),
    );
  }

  Widget _buildServiceSelector() {
    return InkWell(
      onTap: _selectServices,
      borderRadius: BorderRadius.circular(8),
      child: Container(
        padding: const EdgeInsets.all(AppSpacing.medium),
        decoration: BoxDecoration(
          border: Border.all(color: AppColors.outline),
          borderRadius: BorderRadius.circular(8),
        ),
        child: Row(
          children: [
            Icon(Icons.spa, color: AppColors.textSecondary),
            const SizedBox(width: AppSpacing.medium),
            Expanded(
              child: Text(
                _selectedServices.isNotEmpty 
                    ? _selectedServices.join(', ')
                    : 'サービスを選択してください',
                style: AppTextStyles.bodyLarge.copyWith(
                  color: _selectedServices.isNotEmpty 
                      ? AppColors.textPrimary 
                      : AppColors.textSecondary,
                ),
              ),
            ),
            if (_selectedServices.isNotEmpty)
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 8,
                  vertical: 4,
                ),
                decoration: BoxDecoration(
                  color: AppColors.primary,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  _selectedServices.length.toString(),
                  style: AppTextStyles.caption.copyWith(
                    color: AppColors.white,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            const SizedBox(width: 8),
            Icon(Icons.chevron_right, color: AppColors.textSecondary),
          ],
        ),
      ),
    );
  }

  Widget _buildSummaryCard() {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.medium),
      decoration: BoxDecoration(
        color: AppColors.info.withOpacity(0.05),
        border: Border.all(color: AppColors.info.withOpacity(0.3)),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(Icons.info_outline, color: AppColors.info, size: 20),
              const SizedBox(width: AppSpacing.small),
              Text(
                '予約内容の確認',
                style: AppTextStyles.titleSmall.copyWith(
                  color: AppColors.info,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.small),
          if (_selectedServices.isNotEmpty) ...[
            Text(
              '合計時間: 90分',
              style: AppTextStyles.bodyMedium,
            ),
            Text(
              '合計料金: ¥8,800',
              style: AppTextStyles.bodyMedium.copyWith(
                fontWeight: FontWeight.w600,
              ),
            ),
          ] else
            Text(
              'サービスを選択すると、合計時間と料金が表示されます',
              style: AppTextStyles.bodyMedium.copyWith(
                color: AppColors.textSecondary,
              ),
            ),
        ],
      ),
    );
  }

  void _selectCustomer() {
    // TODO: Implement customer selection
  }

  void _selectDate() async {
    final picked = await showDatePicker(
      context: context,
      initialDate: _selectedDate,
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 365)),
      locale: const Locale('ja', 'JP'),
    );
    if (picked != null) {
      setState(() {
        _selectedDate = picked;
      });
    }
  }

  void _selectTime() async {
    final picked = await showTimePicker(
      context: context,
      initialTime: _selectedTime,
      builder: (context, child) {
        return MediaQuery(
          data: MediaQuery.of(context).copyWith(alwaysUse24HourFormat: true),
          child: child!,
        );
      },
    );
    if (picked != null) {
      setState(() {
        _selectedTime = picked;
      });
    }
  }

  void _selectStaff() {
    // TODO: Implement staff selection
  }

  void _selectServices() {
    // TODO: Implement service selection
  }

  void _handleSubmit() {
    if (_formKey.currentState!.validate()) {
      // TODO: Create appointment
      widget.onAppointmentCreated();
      Navigator.pop(context);
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('予約を作成しました')),
      );
    }
  }
}