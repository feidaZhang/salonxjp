// SalonX POS - Staff Filter Dialog
// Dialog for filtering calendar appointments by staff members

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_spacing.dart';
import '../../../core/constants/app_text_styles.dart';
import '../providers/staff_filter_provider.dart';

class StaffFilterDialog extends ConsumerStatefulWidget {
  final Set<String> selectedStaff;
  final Function(Set<String>) onFilterChanged;

  const StaffFilterDialog({
    Key? key,
    required this.selectedStaff,
    required this.onFilterChanged,
  }) : super(key: key);

  @override
  ConsumerState<StaffFilterDialog> createState() => _StaffFilterDialogState();
}

class _StaffFilterDialogState extends ConsumerState<StaffFilterDialog> {
  late Set<String> _tempSelectedStaff;

  @override
  void initState() {
    super.initState();
    _tempSelectedStaff = Set.from(widget.selectedStaff);
  }

  @override
  Widget build(BuildContext context) {
    final availableStaffAsync = ref.watch(availableStaffProvider);

    return Dialog(
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
      ),
      child: Container(
        width: 400,
        constraints: const BoxConstraints(maxHeight: 600),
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
                    Icons.people,
                    color: AppColors.primary,
                    size: 24,
                  ),
                  const SizedBox(width: AppSpacing.medium),
                  Text(
                    'スタッフで絞り込み',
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

            // Content
            Flexible(
              child: availableStaffAsync.when(
                data: (staffList) => Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    // Select all / Clear all buttons
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: AppSpacing.large,
                        vertical: AppSpacing.small,
                      ),
                      child: Row(
                        children: [
                          TextButton.icon(
                            onPressed: () {
                              setState(() {
                                _tempSelectedStaff = staffList
                                    .map((staff) => staff.id)
                                    .toSet();
                              });
                            },
                            icon: const Icon(Icons.check_box, size: 18),
                            label: const Text('全て選択'),
                          ),
                          const SizedBox(width: AppSpacing.medium),
                          TextButton.icon(
                            onPressed: () {
                              setState(() {
                                _tempSelectedStaff.clear();
                              });
                            },
                            icon: const Icon(Icons.check_box_outline_blank, size: 18),
                            label: const Text('全て解除'),
                          ),
                          const Spacer(),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 12,
                              vertical: 6,
                            ),
                            decoration: BoxDecoration(
                              color: AppColors.info.withOpacity(0.1),
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: Text(
                              '${_tempSelectedStaff.isEmpty ? staffList.length : _tempSelectedStaff.length}'
                              ' / ${staffList.length} 選択中',
                              style: AppTextStyles.caption.copyWith(
                                color: AppColors.info,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),

                    const Divider(height: 1),

                    // Staff list
                    Flexible(
                      child: ListView.separated(
                        shrinkWrap: true,
                        padding: const EdgeInsets.symmetric(
                          vertical: AppSpacing.small,
                        ),
                        itemCount: staffList.length,
                        separatorBuilder: (context, index) => const SizedBox(),
                        itemBuilder: (context, index) {
                          final staff = staffList[index];
                          final isSelected = _tempSelectedStaff.isEmpty ||
                              _tempSelectedStaff.contains(staff.id);

                          return _buildStaffTile(staff, isSelected);
                        },
                      ),
                    ),
                  ],
                ),
                loading: () => const Center(
                  child: Padding(
                    padding: EdgeInsets.all(AppSpacing.extraLarge),
                    child: CircularProgressIndicator(),
                  ),
                ),
                error: (error, stack) => Center(
                  child: Padding(
                    padding: const EdgeInsets.all(AppSpacing.large),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          Icons.error_outline,
                          color: AppColors.error,
                          size: 48,
                        ),
                        const SizedBox(height: AppSpacing.medium),
                        Text(
                          'スタッフの読み込みに失敗しました',
                          style: AppTextStyles.bodyMedium.copyWith(
                            color: AppColors.error,
                          ),
                        ),
                      ],
                    ),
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
                    onPressed: () {
                      widget.onFilterChanged(_tempSelectedStaff);
                      Navigator.pop(context);
                    },
                    style: FilledButton.styleFrom(
                      backgroundColor: AppColors.primary,
                      padding: const EdgeInsets.symmetric(
                        horizontal: 24,
                        vertical: 12,
                      ),
                    ),
                    child: const Text('適用'),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStaffTile(StaffMember staff, bool isSelected) {
    final colorHex = staff.color.replaceAll('#', '');
    final staffColor = Color(int.parse('0xFF$colorHex'));

    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: () {
          setState(() {
            if (_tempSelectedStaff.contains(staff.id)) {
              _tempSelectedStaff.remove(staff.id);
            } else {
              _tempSelectedStaff.add(staff.id);
            }
          });
        },
        child: Container(
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.large,
            vertical: AppSpacing.medium,
          ),
          child: Row(
            children: [
              // Checkbox
              Container(
                width: 24,
                height: 24,
                decoration: BoxDecoration(
                  color: isSelected ? AppColors.primary : Colors.transparent,
                  border: Border.all(
                    color: isSelected ? AppColors.primary : AppColors.outline,
                    width: 2,
                  ),
                  borderRadius: BorderRadius.circular(4),
                ),
                child: isSelected
                    ? const Icon(
                        Icons.check,
                        size: 16,
                        color: Colors.white,
                      )
                    : null,
              ),

              const SizedBox(width: AppSpacing.medium),

              // Color indicator
              Container(
                width: 12,
                height: 40,
                decoration: BoxDecoration(
                  color: staffColor,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),

              const SizedBox(width: AppSpacing.medium),

              // Staff avatar
              Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  color: staffColor.withOpacity(0.1),
                  shape: BoxShape.circle,
                  border: Border.all(
                    color: staffColor.withOpacity(0.3),
                    width: 2,
                  ),
                ),
                child: Center(
                  child: Text(
                    staff.familyName.substring(0, 1),
                    style: AppTextStyles.titleMedium.copyWith(
                      color: staffColor,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
              ),

              const SizedBox(width: AppSpacing.medium),

              // Staff name and role
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      staff.fullName,
                      style: AppTextStyles.bodyLarge.copyWith(
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Row(
                      children: [
                        _buildRoleBadge(staff.role),
                        const SizedBox(width: AppSpacing.small),
                        Text(
                          staff.fullNameKana,
                          style: AppTextStyles.caption.copyWith(
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),

              // Active status
              if (staff.isActive)
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 8,
                    vertical: 4,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.success.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        width: 6,
                        height: 6,
                        decoration: BoxDecoration(
                          color: AppColors.success,
                          shape: BoxShape.circle,
                        ),
                      ),
                      const SizedBox(width: 4),
                      Text(
                        '出勤中',
                        style: AppTextStyles.caption.copyWith(
                          color: AppColors.success,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildRoleBadge(StaffRole role) {
    String roleText;
    Color roleColor;

    switch (role) {
      case StaffRole.manager:
        roleText = '店長';
        roleColor = AppColors.error;
        break;
      case StaffRole.stylist:
        roleText = 'スタイリスト';
        roleColor = AppColors.primary;
        break;
      case StaffRole.assistant:
        roleText = 'アシスタント';
        roleColor = AppColors.info;
        break;
      case StaffRole.trainee:
        roleText = '研修生';
        roleColor = AppColors.warning;
        break;
    }

    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: 6,
        vertical: 2,
      ),
      decoration: BoxDecoration(
        color: roleColor.withOpacity(0.1),
        borderRadius: BorderRadius.circular(4),
      ),
      child: Text(
        roleText,
        style: AppTextStyles.caption.copyWith(
          color: roleColor,
          fontWeight: FontWeight.w600,
          fontSize: 10,
        ),
      ),
    );
  }
}