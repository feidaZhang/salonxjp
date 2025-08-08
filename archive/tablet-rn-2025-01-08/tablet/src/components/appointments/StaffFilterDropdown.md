# StaffFilterDropdown Component

A tablet-optimized dropdown component for filtering staff members in the appointment calendar view. Based on the design specification from `epic2-irms-staff-filter.png`.

## Features

- **Dropdown Button**: Shows "全てのスタッフ" when all selected, or count when partially selected
- **Modal Interface**: Clean modal with staff selection options
- **Select All**: "全て選択" option with checkbox at the top
- **Individual Selection**: Staff checkboxes with names and roles
- **Capacity Display**: Optional staff capacity indicators (available/total)
- **Multi-select Support**: Visual feedback for selected staff members
- **Japanese Compliance**: All text in proper Japanese with cultural compliance
- **iPad Optimization**: Touch targets sized for tablet interaction
- **Smooth Animations**: 60fps animations with haptic feedback
- **Integration Ready**: Designed to work with CalendarDayView filtering

## Usage

### Basic Implementation

```tsx
import { StaffFilterDropdown, type StaffFilterItem } from './StaffFilterDropdown'

const staffList: StaffFilterItem[] = [
  {
    staffId: '1',
    staffName: '田中 美容',
    role: 'スタイリスト',
    isAvailable: true,
    capacity: { available: 3, total: 8 }
  },
  // ... more staff
]

const [selectedStaffIds, setSelectedStaffIds] = useState<string[]>([])

<StaffFilterDropdown
  staffList={staffList}
  selectedStaffIds={selectedStaffIds}
  onSelectionChange={setSelectedStaffIds}
  showCapacity={true}
/>
```

### Integration with Calendar

```tsx
import { StaffFilterDropdown, CalendarDayView } from './index'

// Filter schedules based on selected staff
const filteredSchedules = useMemo(() => {
  if (selectedStaffIds.length === 0) {
    return allSchedules // Show all when none selected
  }
  return allSchedules.filter(schedule => 
    selectedStaffIds.includes(schedule.staffId)
  )
}, [selectedStaffIds, allSchedules])

<View>
  <StaffFilterDropdown
    staffList={staffList}
    selectedStaffIds={selectedStaffIds}
    onSelectionChange={setSelectedStaffIds}
  />
  
  <CalendarDayView
    staffSchedules={filteredSchedules}
    // ... other props
  />
</View>
```

## Props

### StaffFilterDropdownProps

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `staffList` | `StaffFilterItem[]` | ✓ | - | List of staff members available for filtering |
| `selectedStaffIds` | `string[]` | ✓ | - | Currently selected staff IDs (empty = all selected) |
| `onSelectionChange` | `(ids: string[]) => void` | ✓ | - | Callback when staff selection changes |
| `loading` | `boolean` | ✗ | `false` | Loading state |
| `disabled` | `boolean` | ✗ | `false` | Disabled state |
| `showCapacity` | `boolean` | ✗ | `true` | Show capacity numbers next to staff names |
| `buttonStyle` | `ViewStyle` | ✗ | - | Custom button style |
| `testID` | `string` | ✗ | `'staff-filter-dropdown'` | Test ID for automation |

### StaffFilterItem

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `staffId` | `string` | ✓ | Unique staff identifier |
| `staffName` | `string` | ✓ | Staff display name (Japanese format) |
| `role` | `string` | ✓ | Staff role (スタイリスト, アシスタント, etc.) |
| `isAvailable` | `boolean` | ✓ | Whether staff is available today |
| `capacity` | `{ available: number; total: number }` | ✗ | Current capacity information |

## Design Specifications

### Visual Design
- **Button**: White background, rounded corners, drop shadow
- **Icon**: Gear/filter icon on the left
- **Text**: "全てのスタッフ" or count display
- **Arrow**: Down arrow indicator
- **Modal**: Centered modal with rounded corners
- **Header**: "スタッフで絞り込み" title with close button
- **Checkboxes**: Green checkboxes with Japanese text
- **Capacity**: Color-coded badges (green=available, red=unavailable)

### Interaction Design
- **Touch Targets**: Minimum 48px height for all interactive elements
- **Haptic Feedback**: Light feedback on checkbox toggle, medium on open/close
- **Animations**: Fade in/out for modal, scale animation for button press
- **Scrolling**: Virtualized list for performance with many staff members
- **Accessibility**: Proper test IDs and touch accessibility

### Japanese Cultural Requirements
- **Customer Reference**: Always use お客様, never 顧客/customer/client
- **Professional Naming**: No Marvel references or fictional character names
- **Terminology**: Use proper salon terminology (スタイリスト, アシスタント, etc.)
- **Text Display**: Japanese text formatting and proper honorifics

## Performance Considerations

### Optimization Features
- **Virtualized List**: Uses FlatList with optimized rendering
- **Memoization**: Callbacks and computed values are memoized
- **Touch Optimization**: Proper touch targets and debounced interactions
- **Memory Management**: Removes clipped subviews for long lists
- **Animation Performance**: Uses native driver for smooth animations

### Performance Targets
- **Modal Open**: <100ms animation duration
- **List Scrolling**: 60fps scrolling with 100+ staff members
- **Touch Response**: <50ms touch feedback
- **Memory Usage**: <5MB additional memory for component

## Testing

### Unit Tests
```bash
# Run component tests
npm test StaffFilterDropdown.test.tsx

# Test scenarios covered:
# - Dropdown button display text
# - Modal open/close functionality
# - Staff selection/deselection
# - Select all functionality
# - Capacity display
# - Japanese text compliance
```

### Integration Tests
```bash
# Test with calendar integration
npm test examples/appointments/StaffFilterDropdownExample.test.tsx

# Integration scenarios:
# - Filter effect on calendar data
# - State synchronization
# - Performance with large datasets
```

### Cultural Compliance Tests
All Japanese text is validated for:
- Proper customer terminology (お客様)
- Professional naming conventions
- Cultural appropriateness
- Text formatting standards

## Accessibility

### Features
- **Screen Reader**: Proper labeling for all interactive elements
- **Touch Targets**: 48px minimum touch targets
- **Color Contrast**: WCAG AA compliant color ratios
- **Focus Management**: Proper focus handling in modal
- **Test IDs**: Comprehensive test ID coverage for automation

### Test IDs
- `staff-filter-dropdown`: Main dropdown button
- `staff-filter-select-all`: Select all checkbox
- `staff-filter-item-{staffId}`: Individual staff items

## Examples

See `examples/appointments/StaffFilterDropdownExample.tsx` for a complete implementation example showing:
- Integration with CalendarDayView
- Staff filtering logic
- State management
- UI layout and styling
- Performance optimization

## Browser Support

- **iOS Safari**: 14+
- **React Native**: 0.70+
- **Expo**: SDK 48+
- **iPad**: iPadOS 14+

## Dependencies

- `react-native-paper`: UI components and theming
- `react-native-size-matters`: Responsive scaling
- `expo-haptics`: Haptic feedback
- `@salonx/shared-types`: Type definitions